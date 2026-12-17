import type {
  AspectRatioOption,
  CreativeDirection,
  ImageModelId,
  ImageResolutionOption,
  PosterContent,
  RegenerationMode,
  ServerCapabilities,
  ThemeAnalysis,
  ThemeInputPayload,
  VisualStyleId,
} from '../../types/inspira';

export class InspiraApiError extends Error {
  public readonly statusCode: number;
  public readonly errorCode: string;
  public readonly retryable: boolean;

  constructor(
    message: string,
    options: { statusCode: number; errorCode: string; retryable: boolean },
  ) {
    super(message);
    this.name = 'InspiraApiError';
    this.statusCode = options.statusCode;
    this.errorCode = options.errorCode;
    this.retryable = options.retryable;
  }
}

async function parseApiResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get('content-type') || '';
  let data: Record<string, unknown> | null = null;
  if (contentType.includes('application/json')) {
    try {
      data = (await response.json()) as Record<string, unknown>;
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const message =
      (data && typeof data.message === 'string' && data.message) ||
      `Permintaan gagal dengan kode status ${response.status}.`;
    const errorCode =
      (data && typeof data.errorCode === 'string' && data.errorCode) ||
      'HTTP_ERROR';
    const retryable = Boolean(
      data && typeof data.retryable === 'boolean'
        ? data.retryable
        : response.status >= 500 || response.status === 429,
    );
    throw new InspiraApiError(message, {
      statusCode: response.status,
      errorCode,
      retryable,
    });
  }

  if (!data) {
    throw new InspiraApiError('Respons server kosong atau tidak valid.', {
      statusCode: 502,
      errorCode: 'INVALID_RESPONSE',
      retryable: true,
    });
  }

  return data as unknown as T;
}

export async function fetchServerCapabilities(): Promise<ServerCapabilities> {
  try {
    const res = await fetch('/api/inspira/capabilities');
    return await parseApiResponse<ServerCapabilities>(res);
  } catch (err) {
    if (err instanceof InspiraApiError) throw err;
    throw new InspiraApiError(
      'Tidak dapat terhubung ke server INSPIRA AI. Periksa koneksi Anda.',
      { statusCode: 0, errorCode: 'NETWORK_ERROR', retryable: true },
    );
  }
}

export interface AnalyzeGenerateResponse {
  themeAnalysis: ThemeAnalysis;
  posterContent: PosterContent;
  creativeDirection: CreativeDirection;
}

export async function requestThemeAnalysisAndContent(payload: {
  themeInput: ThemeInputPayload;
  visualStyle: VisualStyleId;
  customVisualDescription?: string;
  aspectRatio: AspectRatioOption;
}): Promise<AnalyzeGenerateResponse> {
  try {
    const res = await fetch('/api/inspira/analyze-and-generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...payload.themeInput,
        visualStyle: payload.visualStyle,
        customVisualDescription: payload.customVisualDescription,
        aspectRatio: payload.aspectRatio,
      }),
    });
    return await parseApiResponse<AnalyzeGenerateResponse>(res);
  } catch (err) {
    if (err instanceof InspiraApiError) throw err;
    throw new InspiraApiError(
      'Koneksi terputus saat menganalisis tema. Silakan coba lagi.',
      { statusCode: 0, errorCode: 'NETWORK_ERROR', retryable: true },
    );
  }
}

export interface GeneratePosterApiResponse {
  imageDataUrl: string;
  mimeType: string;
  imageModel: ImageModelId;
  aspectRatio: AspectRatioOption;
  resolution?: ImageResolutionOption;
  creativeDirection: CreativeDirection;
  finalPrompt: string;
  durationMs: number;
}

export async function requestGeneratePoster(payload: {
  userPhoto: {
    dataUrl: string;
    mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  };
  theme: string;
  themeDescription?: string;
  personalObjective?: string;
  targetAudience?: string;
  customMessage?: string;
  visualMoodPreference?: string;
  approvedContent: PosterContent;
  creativeDirection?: CreativeDirection | null;
  visualStyle: VisualStyleId;
  customVisualDescription?: string;
  aspectRatio: AspectRatioOption;
  imageModel: ImageModelId;
  resolution?: ImageResolutionOption;
  customPromptOverride?: string;
  regenerationMode?: RegenerationMode;
}): Promise<GeneratePosterApiResponse> {
  try {
    const res = await fetch('/api/inspira/generate-poster', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return await parseApiResponse<GeneratePosterApiResponse>(res);
  } catch (err) {
    if (err instanceof InspiraApiError) throw err;
    throw new InspiraApiError(
      'Koneksi terputus saat menghasilkan poster. Pastikan koneksi stabil lalu coba lagi.',
      { statusCode: 0, errorCode: 'NETWORK_ERROR', retryable: true },
    );
  }
}
