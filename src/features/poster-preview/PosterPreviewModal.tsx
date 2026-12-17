import { useState, useEffect } from 'react';
import {
  X,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Download,
  Heart,
  BookmarkCheck,
  RefreshCw,
  Edit3,
  PlusCircle,
} from 'lucide-react';
import {
  ASPECT_RATIO_OPTIONS,
  VISUAL_STYLE_OPTIONS,
  type AspectRatioOption,
  type GeneratedPoster,
  type ModelCapabilityInfo,
  type RegenerationMode,
  type VisualStyleId,
} from '../../types/inspira';
import {
  buildPosterFilename,
  formatIndonesianDate,
  getModelShortName,
  getPrintRecommendations,
} from '../../utils/posterLogic';
import { SafeImage } from '../../components/SafeImage';

interface PosterPreviewModalProps {
  poster: GeneratedPoster | null;
  isSaved: boolean;
  isRegenerating: boolean;
  availableModels: ModelCapabilityInfo[];
  onClose: () => void;
  onToggleFavorite: (poster: GeneratedPoster) => void;
  onSaveToCollection: (poster: GeneratedPoster) => void;
  onRegenerate?: (options: {
    mode: RegenerationMode;
    visualStyle?: VisualStyleId;
    aspectRatio?: AspectRatioOption;
  }) => void;
  onEditContent?: () => void;
  onCreateAnotherWithSamePhoto?: () => void;
}

async function downloadPosterImage(
  poster: GeneratedPoster,
  format: 'png' | 'jpeg',
): Promise<void> {
  const filename = buildPosterFilename(poster.theme, format);

  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Gagal memproses gambar untuk unduhan.'));
    img.src = poster.imageDataUrl;
  });

  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  if (format === 'jpeg') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  const mime = format === 'jpeg' ? 'image/jpeg' : 'image/png';
  const quality = format === 'jpeg' ? 0.94 : undefined;
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, mime, quality),
  );
  if (!blob) return;

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function PosterPreviewModal({
  poster,
  isSaved,
  isRegenerating,
  availableModels,
  onClose,
  onToggleFavorite,
  onSaveToCollection,
  onRegenerate,
  onEditContent,
  onCreateAnotherWithSamePhoto,
}: PosterPreviewModalProps) {
  const [zoomPercent, setZoomPercent] = useState(100);
  const [fitMode, setFitMode] = useState<'fit' | 'zoom'>('fit');
  const [naturalDims, setNaturalDims] = useState<{
    w: number;
    h: number;
  } | null>(null);
  const [quickStyle, setQuickStyle] = useState<VisualStyleId>(
    poster?.visualStyle ?? 'Luxury Executive',
  );
  const [quickRatio, setQuickRatio] = useState<AspectRatioOption>(
    poster?.aspectRatio ?? '4:3',
  );
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    if (!poster) return;
    setQuickStyle(poster.visualStyle);
    setQuickRatio(poster.aspectRatio);
    setFitMode('fit');
    setZoomPercent(100);

    const img = new Image();
    img.onload = () => {
      setNaturalDims({ w: img.naturalWidth, h: img.naturalHeight });
    };
    img.src = poster.imageDataUrl;
  }, [poster?.id, poster?.imageDataUrl]);

  useEffect(() => {
    if (!poster) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [poster, onClose]);

  if (!poster) return null;

  const printRecs = getPrintRecommendations({
    width: naturalDims?.w ?? poster.naturalWidth,
    height: naturalDims?.h ?? poster.naturalHeight,
    aspectRatio: poster.aspectRatio,
    resolution: poster.resolution,
    supportsImageSize: true,
  });

  const handleDownload = async (format: 'png' | 'jpeg') => {
    setIsExporting(true);
    try {
      await downloadPosterImage(poster, format);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Pratinjau poster ${poster.approvedContent.headline}`}
      className="fixed inset-0 z-50 bg-[#070F20]/90 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
    >
      <div className="bg-white rounded-2xl w-full max-w-6xl max-h-[94vh] overflow-hidden flex flex-col lg:flex-row shadow-2xl border border-white/15">
        {/* Left/Top Full Poster Viewer */}
        <div className="lg:w-7/12 xl:w-8/12 bg-[#091326] flex flex-col min-h-[340px] max-h-[55vh] lg:max-h-none">
          {/* Viewer Toolbar */}
          <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-3 text-white">
            <div className="text-xs text-slate-300 truncate">
              <span className="font-mono tabular-nums">
                {naturalDims
                  ? `${naturalDims.w}×${naturalDims.h} px`
                  : poster.aspectRatio}
              </span>
              <span className="mx-2 text-slate-500">·</span>
              <span>{getModelShortName(poster.imageModel, availableModels)}</span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setFitMode('zoom');
                  setZoomPercent((z) => Math.max(50, z - 25));
                }}
                aria-label="Perkecil pratinjau"
                className="p-2 rounded-lg text-slate-200 hover:bg-white/10"
              >
                <ZoomOut className="w-4 h-4" aria-hidden="true" />
              </button>
              <span className="font-mono text-xs tabular-nums w-12 text-center text-slate-200">
                {fitMode === 'fit' ? 'Fit' : `${zoomPercent}%`}
              </span>
              <button
                type="button"
                onClick={() => {
                  setFitMode('zoom');
                  setZoomPercent((z) => Math.min(250, z + 25));
                }}
                aria-label="Perbesar pratinjau"
                className="p-2 rounded-lg text-slate-200 hover:bg-white/10"
              >
                <ZoomIn className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setFitMode('fit');
                  setZoomPercent(100);
                }}
                aria-label="Sesuaikan layar"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-slate-200 hover:bg-white/10 whitespace-nowrap"
              >
                <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Fit Layar</span>
              </button>
            </div>
          </div>

          {/* Scrollable Image Canvas */}
          <div className="flex-1 overflow-auto flex items-center justify-center p-4 sm:p-6">
            <div
              style={
                fitMode === 'zoom'
                  ? { width: `${zoomPercent}%`, maxWidth: 'none' }
                  : undefined
              }
              className={
                fitMode === 'fit'
                  ? 'max-h-full max-w-full flex items-center justify-center'
                  : 'transition-all duration-150'
              }
            >
              <SafeImage
                src={poster.imageDataUrl}
                alt={poster.approvedContent.headline}
                fallbackTitle={poster.theme}
                className={
                  fitMode === 'fit'
                    ? 'max-h-[44vh] lg:max-h-[78vh] w-auto h-auto rounded-lg shadow-2xl object-contain'
                    : 'w-full h-auto rounded-lg shadow-2xl'
                }
              />
            </div>
          </div>
        </div>

        {/* Right Controls & Metadata Drawer */}
        <div className="lg:w-5/12 xl:w-4/12 flex flex-col max-h-[42vh] lg:max-h-[94vh] overflow-y-auto bg-white">
          <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-3 sticky top-0 bg-white z-10">
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#9A7424] truncate">
                {poster.theme}
              </p>
              <h2 className="font-editorial text-xl font-semibold text-[#0B162C] leading-snug mt-0.5">
                {poster.approvedContent.headline}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {poster.visualStyle} · {poster.aspectRatio} ·{' '}
                <span className="font-mono tabular-nums">
                  {formatIndonesianDate(poster.createdAt)}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup pratinjau poster"
              className="p-2 rounded-lg text-slate-500 hover:text-[#0B162C] hover:bg-slate-100 shrink-0"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div className="p-6 space-y-6 flex-1">
            {/* Primary Export & Collection Actions */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#0B162C]">
                Unduh & Simpan
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => handleDownload('png')}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B162C] hover:bg-[#15284B] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5 text-[#D8B464]" aria-hidden="true" />
                  <span>Unduh PNG</span>
                </button>
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => handleDownload('jpeg')}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 hover:border-[#0B162C] text-[#0B162C] text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Unduh JPEG</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onSaveToCollection(poster)}
                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                    isSaved
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 hover:border-[#0B162C] text-slate-700'
                  }`}
                >
                  <BookmarkCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isSaved ? 'Tersimpan' : 'Simpan Koleksi'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleFavorite(poster)}
                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                    poster.isFavorite
                      ? 'border-[#C59B43] bg-[#F7F0DF] text-[#0B162C]'
                      : 'border-slate-200 hover:border-[#C59B43] text-slate-700'
                  }`}
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      poster.isFavorite
                        ? 'fill-[#C59B43] text-[#C59B43]'
                        : ''
                    }`}
                    aria-hidden="true"
                  />
                  <span>{poster.isFavorite ? 'Favorit' : 'Tambah Favorit'}</span>
                </button>
              </div>
              <p className="text-[11px] font-mono text-slate-500 truncate">
                Nama file: {buildPosterFilename(poster.theme, 'png')}
              </p>
            </div>

            {/* Regeneration Controls (when invoked from Studio) */}
            {onRegenerate && (
              <div className="pt-4 border-t border-slate-200 space-y-3">
                <p className="text-xs font-semibold text-[#0B162C]">
                  Regenerasi Variasi (Foto & Teks Tetap Terjaga)
                </p>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label
                      htmlFor="quick-style-select"
                      className="text-[11px] text-slate-500 block"
                    >
                      Ubah Gaya Visual
                    </label>
                    <select
                      id="quick-style-select"
                      value={quickStyle}
                      onChange={(e) =>
                        setQuickStyle(e.target.value as VisualStyleId)
                      }
                      className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-200 bg-white text-[#0B162C]"
                    >
                      {VISUAL_STYLE_OPTIONS.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="quick-ratio-select"
                      className="text-[11px] text-slate-500 block"
                    >
                      Ubah Rasio Aspek
                    </label>
                    <select
                      id="quick-ratio-select"
                      value={quickRatio}
                      onChange={(e) =>
                        setQuickRatio(e.target.value as AspectRatioOption)
                      }
                      className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-200 bg-white text-[#0B162C]"
                    >
                      {ASPECT_RATIO_OPTIONS.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  <button
                    type="button"
                    disabled={isRegenerating}
                    onClick={() =>
                      onRegenerate({
                        mode: 'different-composition',
                        visualStyle: quickStyle,
                        aspectRatio: quickRatio,
                      })
                    }
                    className="w-full flex items-center justify-between px-3.5 py-2 rounded-lg border border-slate-200 hover:border-[#0B162C] text-xs font-medium text-[#0B162C] disabled:opacity-50"
                  >
                    <span>Tema sama, komposisi berbeda</span>
                    <RefreshCw className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={isRegenerating}
                    onClick={() =>
                      onRegenerate({
                        mode: 'different-style',
                        visualStyle: quickStyle,
                        aspectRatio: quickRatio,
                      })
                    }
                    className="w-full flex items-center justify-between px-3.5 py-2 rounded-lg border border-slate-200 hover:border-[#0B162C] text-xs font-medium text-[#0B162C] disabled:opacity-50"
                  >
                    <span>Komposisi sama, gaya visual terpilih</span>
                    <RefreshCw className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={isRegenerating}
                    onClick={() =>
                      onRegenerate({
                        mode: 'different-background',
                        visualStyle: quickStyle,
                        aspectRatio: quickRatio,
                      })
                    }
                    className="w-full flex items-center justify-between px-3.5 py-2 rounded-lg border border-slate-200 hover:border-[#0B162C] text-xs font-medium text-[#0B162C] disabled:opacity-50"
                  >
                    <span>Foto sama, latar belakang baru</span>
                    <RefreshCw className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={isRegenerating}
                    onClick={() =>
                      onRegenerate({
                        mode: 'different-interpretation',
                        visualStyle: quickStyle,
                        aspectRatio: quickRatio,
                      })
                    }
                    className="w-full flex items-center justify-between px-3.5 py-2 rounded-lg border border-slate-200 hover:border-[#0B162C] text-xs font-medium text-[#0B162C] disabled:opacity-50"
                  >
                    <span>Konten sama, interpretasi artistik baru</span>
                    <RefreshCw className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {onEditContent && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onEditContent();
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#0B162C]"
                    >
                      <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Sunting Teks Poster</span>
                    </button>
                  )}
                  {onCreateAnotherWithSamePhoto && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onCreateAnotherWithSamePhoto();
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9A7424] hover:text-[#0B162C] ml-auto"
                    >
                      <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Tema Baru (Foto Sama)</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Honest Print Recommendations */}
            <div className="pt-4 border-t border-slate-200 space-y-2.5">
              <p className="text-xs font-semibold text-[#0B162C]">
                Rekomendasi Cetak (Dimensi Aktual)
              </p>
              <ul className="space-y-2 text-xs">
                {printRecs.map((rec) => (
                  <li key={rec.target} className="space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-slate-800">
                        {rec.target}
                      </span>
                      <span
                        className={`text-[11px] font-medium ${
                          rec.suitability === 'Optimal'
                            ? 'text-emerald-700'
                            : rec.suitability === 'Baik'
                              ? 'text-[#9A7424]'
                              : 'text-slate-500'
                        }`}
                      >
                        {rec.suitability}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      {rec.note}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
