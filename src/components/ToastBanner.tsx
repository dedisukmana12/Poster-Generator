import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  tone: 'success' | 'error' | 'info';
  text: string;
}

interface ToastBannerProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function ToastBanner({ toast, onDismiss }: ToastBannerProps) {
  if (!toast) return null;

  const styleMap = {
    success: 'bg-[#0B162C] text-white border-[#C59B43]/50',
    error: 'bg-[#7F1D1D] text-white border-red-400/40',
    info: 'bg-[#122242] text-white border-white/15',
  };

  const Icon =
    toast.tone === 'success'
      ? CheckCircle2
      : toast.tone === 'error'
        ? AlertCircle
        : Info;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-50 max-w-md flex items-start gap-3 px-4 py-3.5 rounded-xl border shadow-xl transition-all ${styleMap[toast.tone]}`}
    >
      <Icon
        className={`w-5 h-5 shrink-0 mt-0.5 ${
          toast.tone === 'success'
            ? 'text-[#D8B464]'
            : toast.tone === 'error'
              ? 'text-red-200'
              : 'text-slate-200'
        }`}
        aria-hidden="true"
      />
      <p className="text-sm leading-relaxed flex-1">{toast.text}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Tutup notifikasi"
        className="text-white/70 hover:text-white p-0.5 rounded transition-colors shrink-0"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}
