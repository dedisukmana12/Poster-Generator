import {
  MAX_UPLOAD_BYTES,
  parseDataUrlImage,
} from '../../src/utils/validation';

export interface ValidatedBinaryImage {
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  base64: string;
  sizeBytes: number;
}

/**
 * Verifies actual image file magic bytes so renamed/corrupted files
 * cannot be forwarded to the image-generation API.
 */
function matchesImageSignature(
  buffer: Buffer,
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp',
): boolean {
  if (buffer.length < 12) return false;
  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }
  if (mimeType === 'image/webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

export function validateUploadedPhotoDataUrl(
  dataUrl: unknown,
): ValidatedBinaryImage {
  if (typeof dataUrl !== 'string' || !dataUrl.trim()) {
    throw new ImageValidationError(
      'Foto pribadi wajib diunggah sebelum menghasilkan poster.',
    );
  }

  const parsed = parseDataUrlImage(dataUrl);
  if (!parsed) {
    throw new ImageValidationError(
      'Format foto tidak valid. Gunakan gambar JPG, JPEG, PNG, atau WebP.',
    );
  }

  const buffer = Buffer.from(parsed.base64, 'base64');
  if (buffer.length === 0) {
    throw new ImageValidationError('Data gambar kosong atau tidak terbaca.');
  }

  if (buffer.length > MAX_UPLOAD_BYTES) {
    throw new ImageValidationError(
      'Ukuran foto melebihi batas maksimum 8 MB.',
    );
  }

  if (!matchesImageSignature(buffer, parsed.mimeType)) {
    throw new ImageValidationError(
      'Isi file gambar tidak cocok dengan format JPG, PNG, atau WebP yang sah.',
    );
  }

  return {
    mimeType: parsed.mimeType,
    base64: parsed.base64,
    sizeBytes: buffer.length,
  };
}

export class ImageValidationError extends Error {
  public readonly statusCode = 400;
  public readonly errorCode = 'INVALID_IMAGE_INPUT';
  constructor(message: string) {
    super(message);
    this.name = 'ImageValidationError';
  }
}
