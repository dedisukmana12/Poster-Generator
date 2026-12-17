import { AlertCircle, Check, Loader2, RefreshCw } from 'lucide-react';

export const GENERATION_STAGE_MESSAGES = [
  'Menganalisis tema...',
  'Mempersiapkan foto...',
  'Menyusun konsep visual...',
  'Menyusun instruksi desain...',
  'Menghasilkan poster...',
  'Menyelesaikan hasil...',
] as const;

interface GenerationProgressProps {
  isGenerating: boolean;
  activeStageIndex: number;
  error: {
    message: string;
    errorCode?: string;
    retryable?: boolean;
  } | null;
  onRetry: () => void;
  onDismissError: () => void;
}

export function GenerationProgress({
  isGenerating,
  activeStageIndex,
  error,
  onRetry,
  onDismissError,
}: GenerationProgressProps) {
  if (!isGenerating && !error) return null;

  if (error) {
    return (
      <section
        role="alert"
        className="rounded-xl bg-white border border-red-200 p-6 space-y-4"
      >
        <div className="flex items-start gap-3">
          <AlertCircle
            className="w-5 h-5 text-red-600 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="space-y-1 flex-1">
            <h3 className="text-base font-semibold text-red-900">
              Generasi Poster Tidak Berhasil
            </h3>
            <p className="text-sm text-red-800 leading-relaxed">
              {error.message}
            </p>
            {error.errorCode && (
              <p className="text-xs font-mono text-red-600/80 pt-0.5">
                Kode: {error.errorCode}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B162C] hover:bg-[#15284B] text-white text-xs font-semibold transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Coba Hasilkan Ulang</span>
          </button>
          <button
            type="button"
            onClick={onDismissError}
            className="px-4 py-2 rounded-lg border border-slate-200 hover:border-slate-400 text-xs font-medium text-slate-700"
          >
            Tutup Pesan
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-live="polite"
      aria-busy="true"
      className="rounded-xl bg-[#0B162C] text-white border border-[#1E355E] p-6 sm:p-8 space-y-5"
    >
      <div className="flex items-center gap-3">
        <Loader2
          className="w-5 h-5 text-[#D8B464] animate-spin shrink-0"
          aria-hidden="true"
        />
        <div>
          <h3 className="font-editorial text-2xl font-semibold text-white">
            {GENERATION_STAGE_MESSAGES[activeStageIndex] ||
              GENERATION_STAGE_MESSAGES[4]}
          </h3>
          <p className="text-xs text-slate-300 mt-0.5">
            Proses generasi gambar AI membutuhkan waktu sekitar 15–45 detik tergantung resolusi yang dipilih.
          </p>
        </div>
      </div>

      <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-2">
        {GENERATION_STAGE_MESSAGES.map((label, idx) => {
          const isCompleted = idx < activeStageIndex;
          const isCurrent = idx === activeStageIndex;
          return (
            <li
              key={label}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border text-xs transition-colors ${
                isCurrent
                  ? 'border-[#C59B43] bg-white/10 text-[#F5DC9B] font-medium'
                  : isCompleted
                    ? 'border-white/10 bg-white/[0.04] text-slate-300'
                    : 'border-white/5 text-slate-500'
              }`}
            >
              {isCompleted ? (
                <Check className="w-3.5 h-3.5 text-[#D8B464] shrink-0" aria-hidden="true" />
              ) : isCurrent ? (
                <Loader2
                  className="w-3.5 h-3.5 text-[#D8B464] animate-spin shrink-0"
                  aria-hidden="true"
                />
              ) : (
                <span className="w-3.5 h-3.5 inline-block text-center font-mono text-[10px]">
                  {idx + 1}
                </span>
              )}
              <span className="truncate">{label}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
