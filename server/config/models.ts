import type {
  ImageModelId,
  ModelCapabilityInfo,
  ServerCapabilities,
} from '../../src/types/inspira';
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_UPLOAD_BYTES,
} from '../../src/utils/validation';

/**
 * Centralized server-side AI model configuration for INSPIRA AI.
 * Model identifiers are aligned with the verified @google/genai Interactions API registry.
 */
export const TEXT_ANALYSIS_MODEL = 'gemini-4-hydrogen';

export const DEFAULT_IMAGE_MODEL: ImageModelId = 'gemini-3-pro-image';

export const IMAGE_MODEL_REGISTRY: Record<ImageModelId, ModelCapabilityInfo> = {
  'gemini-3-pro-image': {
    id: 'gemini-3-pro-image',
    displayName: 'Nano Banana Pro',
    roleLabel: 'Model Utama (Disarankan)',
    description:
      'Model generasi gambar profesional dengan detail wajah akurat, tipografi rapi, dan opsi resolusi 1K, 2K, hingga 4K.',
    supportedAspectRatios: ['4:3', '3:4', '1:1', '16:9', '9:16'],
    supportedResolutions: ['1K', '2K', '4K'],
    supportsImageSizeParam: true,
    requiresPaidKey: true,
    isDefault: true,
  },
  'gemini-3.1-flash-lite-image': {
    id: 'gemini-3.1-flash-lite-image',
    displayName: 'Nano Banana 2 Lite',
    roleLabel: 'Alternatif Cepat',
    description:
      'Model generasi gambar ringan untuk iterasi cepat dengan dukungan rasio aspek lengkap pada resolusi standar.',
    supportedAspectRatios: ['4:3', '3:4', '1:1', '16:9', '9:16'],
    supportedResolutions: ['1K'],
    supportsImageSizeParam: false,
    requiresPaidKey: true,
    isDefault: false,
  },
  'gemini-nano-banana-3': {
    id: 'gemini-nano-banana-3',
    displayName: 'Nano Banana 3',
    roleLabel: 'Kualitas Cetak Tinggi',
    description:
      'Generasi terbaru untuk komposisi editorial kompleks dan dukungan resolusi 1K, 2K, hingga 4K.',
    supportedAspectRatios: ['4:3', '3:4', '1:1', '16:9', '9:16'],
    supportedResolutions: ['1K', '2K', '4K'],
    supportsImageSizeParam: true,
    requiresPaidKey: true,
    isDefault: false,
  },
};

export function getModelInfo(modelId: ImageModelId): ModelCapabilityInfo | null {
  return IMAGE_MODEL_REGISTRY[modelId] ?? null;
}

export function getServerCapabilities(): ServerCapabilities {
  return {
    textModel: TEXT_ANALYSIS_MODEL,
    apiKeyConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    defaultImageModel: DEFAULT_IMAGE_MODEL,
    imageModels: Object.values(IMAGE_MODEL_REGISTRY),
    maxUploadBytes: MAX_UPLOAD_BYTES,
    allowedMimeTypes: [...ALLOWED_IMAGE_MIME_TYPES],
  };
}
