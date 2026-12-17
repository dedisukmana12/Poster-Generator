import { GoogleGenAI } from '@google/genai';

export class GeminiServiceError extends Error {
  public readonly statusCode: number;
  public readonly errorCode: string;
  public readonly retryable: boolean;

  constructor(
    message: string,
    options: { statusCode: number; errorCode: string; retryable?: boolean },
  ) {
    super(message);
    this.name = 'GeminiServiceError';
    this.statusCode = options.statusCode;
    this.errorCode = options.errorCode;
    this.retryable = Boolean(options.retryable);
  }
}

export function createGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new GeminiServiceError(
      'Konfigurasi kunci API Gemini belum tersedia di server. Silakan atur kunci API pada panel Settings > Secrets.',
      {
        statusCode: 503,
        errorCode: 'API_KEY_NOT_CONFIGURED',
        retryable: false,
      },
    );
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: 180_000,
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export function classifyGeminiError(
  err: unknown,
  contextLabel: string,
): GeminiServiceError {
  if (err instanceof GeminiServiceError) return err;

  const rawMsg =
    err instanceof Error ? err.message : typeof err === 'string' ? err : '';
  const statusFromErr =
    typeof err === 'object' &&
    err !== null &&
    'status' in err &&
    typeof (err as { status?: unknown }).status === 'number'
      ? (err as { status: number }).status
      : undefined;

  const lower = rawMsg.toLowerCase();

  if (
    statusFromErr === 403 ||
    lower.includes('permission_denied') ||
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('unauthenticated')
  ) {
    return new GeminiServiceError(
      `Akses API Gemini ditolak saat ${contextLabel}. Pastikan kunci API yang aktif valid dan memiliki izin model yang sesuai di panel Settings > Secrets.`,
      { statusCode: 403, errorCode: 'PERMISSION_DENIED', retryable: false },
    );
  }

  if (
    statusFromErr === 429 ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('rate limit')
  ) {
    return new GeminiServiceError(
      `Batas kuota atau akses model berbayar tercapai saat ${contextLabel}. Model Nano Banana memerlukan kunci API dengan penagihan aktif—Anda dapat memilihnya di panel Settings > Secrets atau mencoba lagi nanti.`,
      { statusCode: 429, errorCode: 'RESOURCE_EXHAUSTED', retryable: true },
    );
  }

  if (
    statusFromErr === 404 ||
    lower.includes('not_found') ||
    lower.includes('model is not found') ||
    lower.includes('unsupported model')
  ) {
    return new GeminiServiceError(
      `Model yang dipilih tidak tersedia pada lingkungan API saat ini (${contextLabel}). Pilih alternatif model di Pengaturan tanpa mengubahnya secara otomatis.`,
      { statusCode: 404, errorCode: 'MODEL_UNAVAILABLE', retryable: false },
    );
  }

  if (
    lower.includes('safety') ||
    lower.includes('blocked') ||
    lower.includes('prohibited')
  ) {
    return new GeminiServiceError(
      `Permintaan ${contextLabel} tidak dapat diproses karena kebijakan keamanan konten. Silakan sesuaikan deskripsi tema atau foto Anda.`,
      { statusCode: 422, errorCode: 'CONTENT_SAFETY_BLOCKED', retryable: false },
    );
  }

  if (
    lower.includes('timeout') ||
    lower.includes('aborted') ||
    lower.includes('econnreset') ||
    lower.includes('fetch failed') ||
    lower.includes('network')
  ) {
    return new GeminiServiceError(
      `Koneksi ke layanan AI terputus atau melebihi batas waktu saat ${contextLabel}. Silakan coba lagi.`,
      { statusCode: 504, errorCode: 'NETWORK_TIMEOUT', retryable: true },
    );
  }

  return new GeminiServiceError(
    `Terjadi kendala pada layanan AI saat ${contextLabel}. Silakan coba beberapa saat lagi.`,
    {
      statusCode: statusFromErr && statusFromErr >= 400 ? statusFromErr : 502,
      errorCode: 'AI_GENERATION_FAILED',
      retryable: true,
    },
  );
}

export async function withTransientRetry<T>(
  operation: () => Promise<T>,
  maxAttempts = 2,
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message.toLowerCase() : '';
      const status =
        typeof err === 'object' &&
        err !== null &&
        'status' in err &&
        typeof (err as { status?: unknown }).status === 'number'
          ? (err as { status: number }).status
          : undefined;

      const isTransient =
        (status !== undefined && status >= 500) ||
        msg.includes('econnreset') ||
        msg.includes('socket hang up') ||
        msg.includes('temporarily unavailable');

      if (!isTransient || attempt >= maxAttempts) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
    }
  }
  throw lastError;
}
