import { useRef, useState, useEffect, useCallback } from 'react';
import {
  Upload,
  RefreshCw,
  Trash2,
  ZoomIn,
  ZoomOut,
  Move,
  RotateCcw,
  ShieldCheck,
  Check,
  AlertCircle,
} from 'lucide-react';
import type { UploadedPhoto } from '../../types/inspira';
import { validatePhotoFileMeta } from '../../utils/validation';

interface PhotoUploadStepProps {
  photo: UploadedPhoto | null;
  onChangePhoto: (photo: UploadedPhoto | null) => void;
}

const CROP_OUTPUT_SIZE = 1024;

function renderCroppedCanvasDataUrl(
  img: HTMLImageElement,
  crop: { zoom: number; offsetX: number; offsetY: number },
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp',
): string {
  const canvas = document.createElement('canvas');
  canvas.width = CROP_OUTPUT_SIZE;
  canvas.height = CROP_OUTPUT_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return img.src;

  ctx.fillStyle = '#0B162C';
  ctx.fillRect(0, 0, CROP_OUTPUT_SIZE, CROP_OUTPUT_SIZE);

  // Compute cover scale so the full square is cleanly filled
  const baseScale = Math.max(
    CROP_OUTPUT_SIZE / img.naturalWidth,
    CROP_OUTPUT_SIZE / img.naturalHeight,
  );
  const scale = baseScale * crop.zoom;
  const drawW = img.naturalWidth * scale;
  const drawH = img.naturalHeight * scale;

  const maxPanX = Math.max(0, (drawW - CROP_OUTPUT_SIZE) / 2);
  const maxPanY = Math.max(0, (drawH - CROP_OUTPUT_SIZE) / 2);

  const dx = (CROP_OUTPUT_SIZE - drawW) / 2 + crop.offsetX * maxPanX;
  const dy = (CROP_OUTPUT_SIZE - drawH) / 2 + crop.offsetY * maxPanY;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, dx, dy, drawW, drawH);

  const exportMime = mimeType === 'image/png' ? 'image/png' : 'image/jpeg';
  return canvas.toDataURL(exportMime, 0.92);
}

export function PhotoUploadStep({
  photo,
  onChangePhoto,
}: PhotoUploadStepProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const loadedImageRef = useRef<HTMLImageElement | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isCropEditorOpen, setIsCropEditorOpen] = useState(false);

  // Local crop state synchronized with photo.crop
  const [zoom, setZoom] = useState(photo?.crop.zoom ?? 1);
  const [offsetX, setOffsetX] = useState(photo?.crop.offsetX ?? 0);
  const [offsetY, setOffsetY] = useState(photo?.crop.offsetY ?? 0);

  useEffect(() => {
    if (!photo) {
      loadedImageRef.current = null;
      return;
    }
    setZoom(photo.crop.zoom);
    setOffsetX(photo.crop.offsetX);
    setOffsetY(photo.crop.offsetY);
    const img = new Image();
    img.onload = () => {
      loadedImageRef.current = img;
    };
    img.src = photo.originalDataUrl;
  }, [photo?.id]);

  const applyCropUpdate = useCallback(
    (nextZoom: number, nextX: number, nextY: number) => {
      setZoom(nextZoom);
      setOffsetX(nextX);
      setOffsetY(nextY);
      if (!photo || !loadedImageRef.current) return;
      const croppedDataUrl = renderCroppedCanvasDataUrl(
        loadedImageRef.current,
        { zoom: nextZoom, offsetX: nextX, offsetY: nextY },
        photo.mimeType,
      );
      onChangePhoto({
        ...photo,
        croppedDataUrl,
        crop: { zoom: nextZoom, offsetX: nextX, offsetY: nextY },
      });
    },
    [photo, onChangePhoto],
  );

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    setUploadError(null);
    const validation = validatePhotoFileMeta({
      type: file.type,
      size: file.size,
      name: file.name,
    });
    if (!validation.valid) {
      setUploadError(validation.error || 'File foto tidak valid.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) {
        setUploadError('Gagal membaca file gambar. Silakan coba lagi.');
        return;
      }

      const img = new Image();
      img.onload = () => {
        loadedImageRef.current = img;
        const mimeType = file.type as 'image/jpeg' | 'image/png' | 'image/webp';
        const initialCrop = { zoom: 1, offsetX: 0, offsetY: 0 };
        const croppedDataUrl = renderCroppedCanvasDataUrl(
          img,
          initialCrop,
          mimeType,
        );
        onChangePhoto({
          id: `photo-${Date.now()}`,
          fileName: file.name,
          mimeType,
          sizeBytes: file.size,
          originalDataUrl: dataUrl,
          croppedDataUrl,
          width: img.naturalWidth,
          height: img.naturalHeight,
          crop: initialCrop,
        });
        setZoom(1);
        setOffsetX(0);
        setOffsetY(0);
      };
      img.onerror = () => {
        setUploadError(
          'File tidak dapat dimuat sebagai gambar yang valid. Pilih foto JPG, PNG, atau WebP.',
        );
      };
      img.src = dataUrl;
    };
    reader.onerror = () => {
      setUploadError('Terjadi kesalahan saat membaca file foto.');
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingOver(false);
    const file = e.dataTransfer.files?.[0];
    handleFile(file);
  };

  return (
    <section
      aria-labelledby="photo-upload-heading"
      className="bg-white rounded-xl border border-slate-200/80 p-6 sm:p-7 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#9A7424]">Langkah 1</p>
          <h2
            id="photo-upload-heading"
            className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0B162C] mt-0.5"
          >
            Unggah Foto Pribadi Anda
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Foto ini digunakan langsung sebagai referensi identitas wajah asli Anda di dalam poster.
          </p>
        </div>

        {photo && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 hover:border-[#0B162C] text-xs font-medium text-[#0B162C] transition-colors whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ganti Foto</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onChangePhoto(null);
                setIsCropEditorOpen(false);
                setUploadError(null);
              }}
              aria-label="Hapus foto pribadi"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-red-200 hover:bg-red-50 text-xs font-medium text-red-700 transition-colors whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Hapus</span>
            </button>
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        id="inspira-photo-input"
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        className="sr-only"
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {uploadError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{uploadError}</span>
        </div>
      )}

      {!photo ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Drag & Drop Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingOver(true);
            }}
            onDragLeave={() => setIsDraggingOver(false)}
            onDrop={handleDrop}
            className={`lg:col-span-7 rounded-xl border-2 border-dashed p-8 sm:p-10 text-center transition-colors ${
              isDraggingOver
                ? 'border-[#C59B43] bg-[#F7F0DF]/40'
                : 'border-slate-300 bg-[#F8F9FC] hover:border-[#0B162C]/40'
            }`}
          >
            <div className="w-12 h-12 rounded-full bg-[#0B162C] text-[#D8B464] mx-auto flex items-center justify-center mb-4">
              <Upload className="w-5 h-5" aria-hidden="true" />
            </div>
            <p className="text-base font-semibold text-[#0B162C]">
              Seret & lepaskan foto Anda di sini
            </p>
            <p className="text-xs text-slate-500 mt-1.5">
              Format didukung: JPG, JPEG, PNG, WebP · Maksimal 8 MB
            </p>
            <div className="mt-5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0B162C] hover:bg-[#15284B] text-white text-sm font-medium transition-colors"
              >
                <Upload className="w-4 h-4 text-[#D8B464]" aria-hidden="true" />
                <span>Pilih Foto dari Perangkat</span>
              </button>
            </div>
          </div>

          {/* Photo Guidance & Privacy */}
          <div className="lg:col-span-5 space-y-5">
            <div className="space-y-2.5">
              <h3 className="text-sm font-semibold text-[#0B162C]">
                Panduan Foto Terbaik
              </h3>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-start gap-2">
                  <Check
                    className="w-4 h-4 text-[#9A7424] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>Wajah terlihat jelas, menghadap depan atau serong ringan.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check
                    className="w-4 h-4 text-[#9A7424] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>Pencahayaan merata dan tidak terlalu gelap.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check
                    className="w-4 h-4 text-[#9A7424] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>Disarankan foto potret (close-up) atau setengah badan.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check
                    className="w-4 h-4 text-[#9A7424] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>Hindari filter berlebihan agar kemiripan wajah terjaga.</span>
                </li>
              </ul>
            </div>

            <div className="pt-4 border-t border-slate-200 flex items-start gap-2.5 text-xs text-slate-600 leading-relaxed">
              <ShieldCheck
                className="w-4 h-4 text-[#0B162C] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <p>
                <strong className="text-[#0B162C]">Privasi Terjaga:</strong> Foto
                pribadi Anda tidak disimpan di penyimpanan publik dan hanya
                dikirimkan sebagai referensi identitas saat Anda meminta pembuatan
                poster.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Preview Frame */}
          <div className="lg:col-span-5 space-y-3">
            <div className="relative aspect-square w-full max-w-[320px] rounded-xl overflow-hidden border border-slate-200 bg-[#0B162C]">
              <img
                src={photo.croppedDataUrl}
                alt={`Pratinjau foto pribadi ${photo.fileName}`}
                className="w-full h-full object-cover"
              />
            </div>
            <p className="text-xs text-slate-500">
              {photo.fileName} ·{' '}
              <span className="font-mono tabular-nums">
                {photo.width}×{photo.height} px ·{' '}
                {(photo.sizeBytes / (1024 * 1024)).toFixed(2)} MB
              </span>
            </p>
          </div>

          {/* Positioning & Crop Controls */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-[#0B162C]">
                  Bingkai & Posisi Referensi Wajah
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pastikan wajah berada jelas di tengah bingkai agar AI mengenali fitur wajah Anda dengan akurat.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCropEditorOpen((prev) => !prev)}
                aria-expanded={isCropEditorOpen}
                className="px-3.5 py-2 rounded-lg border border-slate-200 hover:border-[#0B162C] text-xs font-medium text-[#0B162C] whitespace-nowrap"
              >
                {isCropEditorOpen ? 'Selesai Atur Crop' : 'Potong & Atur Posisi'}
              </button>
            </div>

            {isCropEditorOpen && (
              <div className="space-y-4 p-4 rounded-xl bg-[#F8F9FC] border border-slate-200/80">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label
                      htmlFor="crop-zoom-slider"
                      className="font-medium text-slate-700 flex items-center gap-1.5"
                    >
                      <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Perbesaran (Zoom)</span>
                    </label>
                    <span className="font-mono tabular-nums text-slate-600">
                      {Math.round(zoom * 100)}%
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ZoomOut className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                    <input
                      id="crop-zoom-slider"
                      type="range"
                      min={1}
                      max={2.4}
                      step={0.05}
                      value={zoom}
                      onChange={(e) =>
                        applyCropUpdate(Number(e.target.value), offsetX, offsetY)
                      }
                      className="w-full accent-[#0B162C]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <label
                        htmlFor="crop-x-slider"
                        className="font-medium text-slate-700 flex items-center gap-1.5"
                      >
                        <Move className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Geser Horizontal</span>
                      </label>
                      <span className="font-mono tabular-nums text-slate-600">
                        {Math.round(offsetX * 100)}%
                      </span>
                    </div>
                    <input
                      id="crop-x-slider"
                      type="range"
                      min={-1}
                      max={1}
                      step={0.05}
                      value={offsetX}
                      onChange={(e) =>
                        applyCropUpdate(zoom, Number(e.target.value), offsetY)
                      }
                      className="w-full accent-[#0B162C]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <label
                        htmlFor="crop-y-slider"
                        className="font-medium text-slate-700 flex items-center gap-1.5"
                      >
                        <Move className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Geser Vertikal</span>
                      </label>
                      <span className="font-mono tabular-nums text-slate-600">
                        {Math.round(offsetY * 100)}%
                      </span>
                    </div>
                    <input
                      id="crop-y-slider"
                      type="range"
                      min={-1}
                      max={1}
                      step={0.05}
                      value={offsetY}
                      onChange={(e) =>
                        applyCropUpdate(zoom, offsetX, Number(e.target.value))
                      }
                      className="w-full accent-[#0B162C]"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => applyCropUpdate(1, 0, 0)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#0B162C]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reset Posisi</span>
                  </button>
                </div>
              </div>
            )}

            <div className="pt-3 border-t border-slate-100 space-y-2 text-xs text-slate-600">
              <p className="font-medium text-[#0B162C]">
                Identitas wajah siap digunakan untuk berbagai tema poster
              </p>
              <p className="leading-relaxed">
                AI diinstruksikan menjaga struktur wajah, mata, hidung, bibir, warna kulit, dan proporsi alami Anda sembari menyesuaikan busana, pose, pencahayaan, dan latar sesuai tema yang Anda tulis.
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
