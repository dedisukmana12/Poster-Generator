import type {
  AspectRatioOption,
  CreativeDirection,
  ImageModelId,
  ImageResolutionOption,
  PosterContent,
  PosterPrinciple,
  ThemeAnalysis,
  VisualStyleId,
} from '../types/inspira';

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB

export const VALID_ASPECT_RATIOS: AspectRatioOption[] = [
  '4:3',
  '3:4',
  '1:1',
  '16:9',
  '9:16',
];

export const VALID_IMAGE_MODELS: ImageModelId[] = [
  'gemini-3-pro-image',
  'gemini-3.1-flash-lite-image',
  'gemini-nano-banana-3',
];

export const VALID_RESOLUTIONS: ImageResolutionOption[] = ['1K', '2K', '4K'];

export const VALID_VISUAL_STYLES: VisualStyleId[] = [
  'Premium Cinematic',
  'Luxury Executive',
  'Inspirational Photography',
  'Modern Corporate',
  'Elegant Minimalist',
  'Dramatic Leadership',
  'Golden Sunrise',
  'Dark Premium',
  'Natural and Spiritual',
  'Bold Typography',
];

function isNonEmptyString(val: unknown): val is string {
  return typeof val === 'string' && val.trim().length > 0;
}

function cleanString(val: unknown, maxLen = 1000): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

export function isValidImageMimeType(
  mime: string,
): mime is 'image/jpeg' | 'image/png' | 'image/webp' {
  return (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(mime);
}

export function validatePhotoFileMeta(file: {
  type: string;
  size: number;
  name?: string;
}): { valid: boolean; error?: string } {
  if (!isValidImageMimeType(file.type)) {
    return {
      valid: false,
      error:
        'Format file tidak didukung. Gunakan foto berformat JPG, JPEG, PNG, atau WebP.',
    };
  }
  if (file.size <= 0) {
    return { valid: false, error: 'File foto kosong atau rusak.' };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return {
      valid: false,
      error: 'Ukuran foto melebihi batas maksimum 8 MB. Silakan pilih foto yang lebih ringkas.',
    };
  }
  return { valid: true };
}

export function parseDataUrlImage(dataUrl: string): {
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  base64: string;
} | null {
  if (typeof dataUrl !== 'string') return null;
  const match = dataUrl.match(
    /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=\r\n]+)$/,
  );
  if (!match) return null;
  const mimeType = match[1] as 'image/jpeg' | 'image/png' | 'image/webp';
  const base64 = match[2].replace(/\s+/g, '');
  if (!base64 || base64.length < 32) return null;
  return { mimeType, base64 };
}

export function validateThemeAnalysis(raw: unknown): ThemeAnalysis {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Hasil analisis tema dari AI tidak valid.');
  }
  const obj = raw as Record<string, unknown>;
  const interpretedTheme = cleanString(obj.interpretedTheme, 300);
  const motivationalObjective = cleanString(obj.motivationalObjective, 500);
  const emotionalDirection = cleanString(obj.emotionalDirection, 300);
  const visualConcept = cleanString(obj.visualConcept, 800);
  const suggestedComposition = cleanString(obj.suggestedComposition, 500);

  const keyPrinciples = Array.isArray(obj.keyPrinciples)
    ? obj.keyPrinciples
        .map((item) => cleanString(item, 200))
        .filter((s) => s.length > 0)
        .slice(0, 7)
    : [];

  const suggestedColorPalette = Array.isArray(obj.suggestedColorPalette)
    ? obj.suggestedColorPalette
        .map((item) => cleanString(item, 80))
        .filter((s) => s.length > 0)
        .slice(0, 6)
    : [];

  if (
    !interpretedTheme ||
    !motivationalObjective ||
    !emotionalDirection ||
    !visualConcept ||
    keyPrinciples.length === 0
  ) {
    throw new Error(
      'Struktur analisis tema dari AI tidak lengkap. Silakan coba hasilkan ulang.',
    );
  }

  return {
    interpretedTheme,
    motivationalObjective,
    emotionalDirection,
    keyPrinciples,
    visualConcept,
    suggestedColorPalette:
      suggestedColorPalette.length > 0
        ? suggestedColorPalette
        : ['Deep Navy', 'Brushed Gold', 'Warm Ivory'],
    suggestedComposition:
      suggestedComposition ||
      'Potret subjek seimbang dengan ruang negatif lega untuk tipografi.',
  };
}

export function validatePosterContent(raw: unknown): PosterContent {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Konten poster tidak valid.');
  }
  const obj = raw as Record<string, unknown>;
  const headline = cleanString(obj.headline, 180);
  const mainStatement = cleanString(obj.mainStatement, 360);
  const supportingMessage = cleanString(obj.supportingMessage, 600);
  const closingAffirmation = cleanString(obj.closingAffirmation, 260);
  const personalQuote = cleanString(obj.personalQuote, 260) || undefined;

  const rawPrinciples = Array.isArray(obj.principles) ? obj.principles : [];
  const principles: PosterPrinciple[] = rawPrinciples
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const p = item as Record<string, unknown>;
      const title = cleanString(p.title, 120);
      const description = cleanString(p.description, 280);
      if (!title && !description) return null;
      return {
        title: title || 'Prinsip Utama',
        description: description || title,
      };
    })
    .filter((p): p is PosterPrinciple => p !== null)
    .slice(0, 7);

  if (!headline) {
    throw new Error('Judul utama (headline) poster tidak boleh kosong.');
  }
  if (!mainStatement) {
    throw new Error('Pernyataan motivasi utama tidak boleh kosong.');
  }

  return {
    headline,
    mainStatement,
    supportingMessage,
    principles,
    closingAffirmation,
    personalQuote,
  };
}

export function validateCreativeDirection(raw: unknown): CreativeDirection {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Arahan kreatif dari AI tidak valid.');
  }
  const obj = raw as Record<string, unknown>;
  const fields: (keyof CreativeDirection)[] = [
    'subjectDescription',
    'subjectPosition',
    'pose',
    'clothing',
    'environment',
    'lighting',
    'cameraPerspective',
    'colorPalette',
    'composition',
    'typographyDirection',
    'supportingElements',
    'textPlacement',
    'emotionalAtmosphere',
  ];

  const result = {} as CreativeDirection;
  for (const field of fields) {
    const val = cleanString(obj[field], 500);
    if (!val && (field === 'environment' || field === 'lighting' || field === 'composition')) {
      throw new Error(`Arahan kreatif tidak lengkap pada bagian ${field}.`);
    }
    result[field] = val || 'Disesuaikan secara harmonis dengan tema dan gaya visual.';
  }

  return result;
}

export function isValidAspectRatio(val: unknown): val is AspectRatioOption {
  return isNonEmptyString(val) && (VALID_ASPECT_RATIOS as string[]).includes(val);
}

export function isValidImageModel(val: unknown): val is ImageModelId {
  return isNonEmptyString(val) && (VALID_IMAGE_MODELS as string[]).includes(val);
}

export function isValidVisualStyle(val: unknown): val is VisualStyleId {
  return isNonEmptyString(val) && (VALID_VISUAL_STYLES as string[]).includes(val);
}

export function isValidResolution(val: unknown): val is ImageResolutionOption {
  return isNonEmptyString(val) && (VALID_RESOLUTIONS as string[]).includes(val);
}
