export type NavSection =
  | 'dashboard'
  | 'create'
  | 'collection'
  | 'favorites'
  | 'history'
  | 'settings';

export type AspectRatioOption = '4:3' | '3:4' | '1:1' | '16:9' | '9:16';

export type ImageModelId =
  | 'gemini-3-pro-image'
  | 'gemini-3.1-flash-lite-image'
  | 'gemini-nano-banana-3';

export type ImageResolutionOption = '1K' | '2K' | '4K';

export type VisualStyleId =
  | 'Premium Cinematic'
  | 'Luxury Executive'
  | 'Inspirational Photography'
  | 'Modern Corporate'
  | 'Elegant Minimalist'
  | 'Dramatic Leadership'
  | 'Golden Sunrise'
  | 'Dark Premium'
  | 'Natural and Spiritual'
  | 'Bold Typography';

export type RegenerationMode =
  | 'default'
  | 'different-composition'
  | 'different-style'
  | 'different-background'
  | 'different-interpretation';

export interface UploadedPhoto {
  id: string;
  fileName: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  sizeBytes: number;
  originalDataUrl: string;
  croppedDataUrl: string;
  width: number;
  height: number;
  crop: {
    zoom: number;
    offsetX: number;
    offsetY: number;
  };
}

export interface PosterPrinciple {
  title: string;
  description: string;
}

export interface PosterContent {
  headline: string;
  mainStatement: string;
  supportingMessage: string;
  principles: PosterPrinciple[];
  closingAffirmation: string;
  personalQuote?: string;
}

export interface ThemeAnalysis {
  interpretedTheme: string;
  motivationalObjective: string;
  emotionalDirection: string;
  keyPrinciples: string[];
  visualConcept: string;
  suggestedColorPalette: string[];
  suggestedComposition: string;
}

export interface CreativeDirection {
  subjectDescription: string;
  subjectPosition: string;
  pose: string;
  clothing: string;
  environment: string;
  lighting: string;
  cameraPerspective: string;
  colorPalette: string;
  composition: string;
  typographyDirection: string;
  supportingElements: string;
  textPlacement: string;
  emotionalAtmosphere: string;
}

export interface ThemeInputPayload {
  theme: string;
  themeDescription?: string;
  personalObjective?: string;
  targetAudience?: string;
  customMessage?: string;
  visualMoodPreference?: string;
}

export interface PosterRequest {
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
  creativeDirection: CreativeDirection;
  themeAnalysis?: ThemeAnalysis;
  visualStyle: VisualStyleId;
  customVisualDescription?: string;
  aspectRatio: AspectRatioOption;
  imageModel: ImageModelId;
  resolution?: ImageResolutionOption;
  customPromptOverride?: string;
  regenerationMode?: RegenerationMode;
}

export interface GeneratedPoster {
  id: string;
  imageDataUrl: string;
  mimeType: string;
  naturalWidth?: number;
  naturalHeight?: number;
  theme: string;
  themeDescription?: string;
  personalObjective?: string;
  targetAudience?: string;
  customMessage?: string;
  visualMoodPreference?: string;
  approvedContent: PosterContent;
  themeAnalysis?: ThemeAnalysis;
  creativeDirection?: CreativeDirection;
  visualStyle: VisualStyleId;
  customVisualDescription?: string;
  aspectRatio: AspectRatioOption;
  imageModel: ImageModelId;
  resolution?: ImageResolutionOption;
  finalPrompt: string;
  isFavorite: boolean;
  createdAt: string;
}

export interface GenerationHistoryItem {
  id: string;
  posterId?: string;
  theme: string;
  headline: string;
  visualStyle: VisualStyleId;
  aspectRatio: AspectRatioOption;
  imageModel: ImageModelId;
  resolution?: ImageResolutionOption;
  status: 'success' | 'error';
  errorMessage?: string;
  durationMs: number;
  createdAt: string;
  settingsSnapshot: {
    theme: string;
    themeDescription?: string;
    personalObjective?: string;
    targetAudience?: string;
    customMessage?: string;
    visualMoodPreference?: string;
    approvedContent: PosterContent;
    visualStyle: VisualStyleId;
    customVisualDescription?: string;
    aspectRatio: AspectRatioOption;
    imageModel: ImageModelId;
    resolution?: ImageResolutionOption;
  };
}

export interface ModelCapabilityInfo {
  id: ImageModelId;
  displayName: string;
  roleLabel: string;
  description: string;
  supportedAspectRatios: AspectRatioOption[];
  supportedResolutions: ImageResolutionOption[];
  supportsImageSizeParam: boolean;
  requiresPaidKey: boolean;
  isDefault: boolean;
}

export interface ServerCapabilities {
  textModel: string;
  apiKeyConfigured: boolean;
  defaultImageModel: ImageModelId;
  imageModels: ModelCapabilityInfo[];
  maxUploadBytes: number;
  allowedMimeTypes: string[];
}

export interface UserSettings {
  defaultImageModel: ImageModelId;
  defaultAspectRatio: AspectRatioOption;
  defaultResolution: ImageResolutionOption;
  enableAdvancedPromptMode: boolean;
  autoSaveToCollection: boolean;
}

export interface SampleReferencePoster {
  id: string;
  title: string;
  themeExample: string;
  visualStyle: VisualStyleId;
  aspectRatio: AspectRatioOption;
  imageUrl: string;
  headlineSample: string;
  affirmationSample: string;
  isSample: true;
}

export const VISUAL_STYLE_OPTIONS: Array<{
  id: VisualStyleId;
  label: string;
  summary: string;
  paletteSwatches: [string, string, string];
}> = [
  {
    id: 'Premium Cinematic',
    label: 'Premium Cinematic',
    summary: 'Pencahayaan film berdimensi dalam dengan komposisi dramatis elegan.',
    paletteSwatches: ['#0B162C', '#243B67', '#C59B43'],
  },
  {
    id: 'Luxury Executive',
    label: 'Luxury Executive',
    summary: 'Nuansa eksekutif berkelas dengan aksen emas halus dan arsitektur modern.',
    paletteSwatches: ['#0D1829', '#1E293B', '#D4AF37'],
  },
  {
    id: 'Inspirational Photography',
    label: 'Inspirational Photography',
    summary: 'Fotografi editorial hangat dan autentik yang menonjolkan ekspresi manusiawi.',
    paletteSwatches: ['#1F2937', '#6B7280', '#D97706'],
  },
  {
    id: 'Modern Corporate',
    label: 'Modern Corporate',
    summary: 'Bersih, terstruktur, profesional, cocok untuk ruang kerja dan kantor.',
    paletteSwatches: ['#0F172A', '#334155', '#94A3B8'],
  },
  {
    id: 'Elegant Minimalist',
    label: 'Elegant Minimalist',
    summary: 'Ruang kosong lega, tipografi editorial halus, tenang dan berwibawa.',
    paletteSwatches: ['#F8FAFC', '#1E293B', '#B89146'],
  },
  {
    id: 'Dramatic Leadership',
    label: 'Dramatic Leadership',
    summary: 'Kontras tegas, pencahayaan rim-light kuat, memancarkan ketegasan pemimpin.',
    paletteSwatches: ['#070D19', '#1E3A5F', '#E0B860'],
  },
  {
    id: 'Golden Sunrise',
    label: 'Golden Sunrise',
    summary: 'Cahaya fajar keemasan yang hangat, melambangkan harapan dan awal baru.',
    paletteSwatches: ['#1A243B', '#B46927', '#F2C97D'],
  },
  {
    id: 'Dark Premium',
    label: 'Dark Premium',
    summary: 'Latar gelap mendalam dengan aksen metalik tipis yang fokus dan eksklusif.',
    paletteSwatches: ['#050811', '#141B2D', '#C59B43'],
  },
  {
    id: 'Natural and Spiritual',
    label: 'Natural and Spiritual',
    summary: 'Cahaya alami lembut, tekstur organik yang damai, reflektif, dan penuh syukur.',
    paletteSwatches: ['#2D3A34', '#7C6E58', '#E9E2D4'],
  },
  {
    id: 'Bold Typography',
    label: 'Bold Typography',
    summary: 'Tipografi pernyataan utama berukuran besar yang menyatu dengan potret subjek.',
    paletteSwatches: ['#0B162C', '#FFFFFF', '#C59B43'],
  },
];

export const ASPECT_RATIO_OPTIONS: Array<{
  id: AspectRatioOption;
  label: string;
  orientation: string;
  usageRecommendation: string;
}> = [
  {
    id: '4:3',
    label: 'Landscape 4:3',
    orientation: 'Lanskap Klasik (Default)',
    usageRecommendation: 'Ideal untuk cetak bingkai A4/A3 lanskap & dinding ruang kerja.',
  },
  {
    id: '3:4',
    label: 'Portrait 3:4',
    orientation: 'Potret Vertikal',
    usageRecommendation: 'Ideal untuk cetak poster dinding A4/A3 vertikal & bingkai meja.',
  },
  {
    id: '1:1',
    label: 'Square 1:1',
    orientation: 'Persegi',
    usageRecommendation: 'Ideal untuk unggahan media sosial & bingkai persegi minimalis.',
  },
  {
    id: '16:9',
    label: 'Landscape 16:9',
    orientation: 'Layar Lebar',
    usageRecommendation: 'Ideal untuk wallpaper desktop, layar presentasi & monitor kerja.',
  },
  {
    id: '9:16',
    label: 'Portrait 9:16',
    orientation: 'Vertikal Penuh',
    usageRecommendation: 'Ideal untuk wallpaper ponsel & Story/Reels media sosial.',
  },
];

export const ILLUSTRATIVE_THEME_PLACEHOLDERS: string[] = [
  'Wibawa dan Kharisma',
  'Mental Juara',
  'Kesuksesan Finansial',
  'Kepemimpinan',
  'Pengendalian Emosi',
  'Spiritualitas dan Syukur',
];
