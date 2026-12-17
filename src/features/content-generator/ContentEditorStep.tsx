import {
  CheckCircle2,
  Plus,
  RefreshCw,
  Trash2,
  Compass,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import type {
  CreativeDirection,
  PosterContent,
  ThemeAnalysis,
} from '../../types/inspira';

interface ContentEditorStepProps {
  mode: 'ai' | 'custom';
  onChangeMode: (mode: 'ai' | 'custom') => void;
  content: PosterContent;
  onChangeContent: (next: PosterContent) => void;
  themeAnalysis: ThemeAnalysis | null;
  creativeDirection: CreativeDirection | null;
  isApproved: boolean;
  onToggleApprove: (approved: boolean) => void;
  onRegenerateContent: () => void;
  isGeneratingContent: boolean;
  errorMessage?: string | null;
}

export function ContentEditorStep({
  mode,
  onChangeMode,
  content,
  onChangeContent,
  themeAnalysis,
  creativeDirection,
  isApproved,
  onToggleApprove,
  onRegenerateContent,
  isGeneratingContent,
  errorMessage,
}: ContentEditorStepProps) {
  const handleField = (
    key: Exclude<keyof PosterContent, 'principles'>,
    val: string,
  ) => {
    onToggleApprove(false);
    onChangeContent({
      ...content,
      [key]: val,
    });
  };

  const handlePrincipleChange = (
    index: number,
    field: 'title' | 'description',
    val: string,
  ) => {
    onToggleApprove(false);
    const updated = content.principles.map((p, idx) =>
      idx === index ? { ...p, [field]: val } : p,
    );
    onChangeContent({ ...content, principles: updated });
  };

  const handleAddPrinciple = () => {
    if (content.principles.length >= 7) return;
    onToggleApprove(false);
    onChangeContent({
      ...content,
      principles: [...content.principles, { title: '', description: '' }],
    });
  };

  const handleRemovePrinciple = (index: number) => {
    onToggleApprove(false);
    onChangeContent({
      ...content,
      principles: content.principles.filter((_, idx) => idx !== index),
    });
  };

  const isContentValid =
    content.headline.trim().length > 0 &&
    content.mainStatement.trim().length > 0;

  return (
    <section
      aria-labelledby="content-editor-heading"
      className="bg-white rounded-xl border border-slate-200/80 p-6 sm:p-7 space-y-6 scroll-mt-20"
    >
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#9A7424]">Langkah 3</p>
          <h2
            id="content-editor-heading"
            className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0B162C] mt-0.5"
          >
            Tinjau, Sunting & Setujui Teks Poster
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Setiap kata pada poster dapat Anda ubah, tambah kutipan pribadi, atau ringkas sebelum gambar dihasilkan.
          </p>
        </div>

        {/* Mode Segmented Control */}
        <div
          role="group"
          aria-label="Mode penulisan konten poster"
          className="inline-flex items-center p-1 bg-slate-100 rounded-lg self-start shrink-0"
        >
          <button
            type="button"
            onClick={() => onChangeMode('ai')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              mode === 'ai'
                ? 'bg-white text-[#0B162C] shadow-xs'
                : 'text-slate-600 hover:text-[#0B162C]'
            }`}
          >
            Konten AI
          </button>
          <button
            type="button"
            onClick={() => onChangeMode('custom')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              mode === 'custom'
                ? 'bg-white text-[#0B162C] shadow-xs'
                : 'text-slate-600 hover:text-[#0B162C]'
            }`}
          >
            Kustom Penuh
          </button>
        </div>
      </div>

      {isGeneratingContent && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl bg-[#0B162C] text-white p-6 flex items-start gap-3.5"
        >
          <Loader2
            className="w-5 h-5 text-[#D8B464] animate-spin shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-white">
              Menganalisis tema & menyusun naskah motivasi...
            </p>
            <p className="text-xs text-slate-300 leading-relaxed">
              Gemini sedang memahami makna tema Anda secara dinamis, merumuskan 5 prinsip utama berbahasa Indonesia, dan merancang konsep visual Creative Director.
            </p>
          </div>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={onRegenerateContent}
            disabled={isGeneratingContent}
            className="px-3.5 py-1.5 rounded-lg bg-red-700 hover:bg-red-800 text-white text-xs font-medium whitespace-nowrap self-start sm:self-auto"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Dynamic Theme Analysis & AI Creative Director Summary */}
      {themeAnalysis && (
        <div className="rounded-xl bg-[#F8F9FC] border border-slate-200/80 p-5 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-[#0B162C] flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#9A7424]" aria-hidden="true" />
              <span>Analisis Dinamis Tema & Arahan Creative Director</span>
            </h3>
            <button
              type="button"
              onClick={onRegenerateContent}
              disabled={isGeneratingContent}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0B162C] hover:text-[#9A7424] whitespace-nowrap"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isGeneratingContent ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Susun Ulang dengan AI</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-600 leading-relaxed">
            <div>
              <p className="font-semibold text-[#0B162C] mb-1">Makna & Tujuan</p>
              <p>{themeAnalysis.motivationalObjective}</p>
            </div>
            <div>
              <p className="font-semibold text-[#0B162C] mb-1">Arah Emosional</p>
              <p>{themeAnalysis.emotionalDirection}</p>
            </div>
            <div>
              <p className="font-semibold text-[#0B162C] mb-1">Konsep Visual AI</p>
              <p>{themeAnalysis.visualConcept}</p>
            </div>
          </div>
          {creativeDirection && (
            <p className="text-xs text-slate-500 pt-2 border-t border-slate-200/70">
              Latar: {creativeDirection.environment} · Pencahayaan:{' '}
              {creativeDirection.lighting} · Palet: {creativeDirection.colorPalette}
            </p>
          )}
        </div>
      )}

      {/* Editable Copy Fields */}
      <div className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="poster-headline-input"
            className="block text-xs font-semibold text-[#0B162C]"
          >
            Judul Utama (Headline) <span className="text-red-600">*</span>
          </label>
          <input
            id="poster-headline-input"
            type="text"
            value={content.headline}
            onChange={(e) => handleField('headline', e.target.value)}
            placeholder="Contoh: TENANG DALAM KETEGASAN, TANGGUH DALAM KARYA"
            maxLength={180}
            className="w-full px-3.5 py-2.5 text-sm font-semibold rounded-lg border border-slate-300 focus:border-[#0B162C] focus:ring-2 focus:ring-[#C59B43]/25 outline-none text-[#0B162C]"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="poster-statement-input"
            className="block text-xs font-semibold text-[#0B162C]"
          >
            Pernyataan Motivasi Utama <span className="text-red-600">*</span>
          </label>
          <textarea
            id="poster-statement-input"
            rows={2}
            value={content.mainStatement}
            onChange={(e) => handleField('mainStatement', e.target.value)}
            placeholder="Satu kalimat pernyataan kuat yang merangkum inti pesan poster Anda."
            maxLength={360}
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#0B162C] focus:ring-2 focus:ring-[#C59B43]/25 outline-none text-[#0B162C]"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="poster-supporting-input"
            className="block text-xs font-semibold text-[#0B162C]"
          >
            Penjelasan Pendukung (Opsional)
          </label>
          <textarea
            id="poster-supporting-input"
            rows={2}
            value={content.supportingMessage}
            onChange={(e) => handleField('supportingMessage', e.target.value)}
            placeholder="Kosongkan jika ingin tata letak teks yang lebih ringkas."
            maxLength={600}
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#0B162C] focus:ring-2 focus:ring-[#C59B43]/25 outline-none text-[#0B162C]"
          />
        </div>

        {/* Five Principles List */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-semibold text-[#0B162C]">
                Prinsip Utama ({content.principles.length})
              </h3>
              <p className="text-xs text-slate-500">
                Sunting judul dan penjelasan singkat tiap prinsip, atau hapus poin yang tidak diperlukan.
              </p>
            </div>
            {content.principles.length < 7 && (
              <button
                type="button"
                onClick={handleAddPrinciple}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-[#0B162C] text-xs font-medium text-[#0B162C] whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tambah Prinsip</span>
              </button>
            )}
          </div>

          <div className="space-y-2.5">
            {content.principles.map((principle, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-start p-3 rounded-lg bg-[#F8F9FC] border border-slate-200/70"
              >
                <div className="sm:col-span-4">
                  <label className="sr-only" htmlFor={`principle-title-${idx}`}>
                    Judul Prinsip {idx + 1}
                  </label>
                  <input
                    id={`principle-title-${idx}`}
                    type="text"
                    value={principle.title}
                    onChange={(e) =>
                      handlePrincipleChange(idx, 'title', e.target.value)
                    }
                    placeholder={`Prinsip ${idx + 1}`}
                    maxLength={120}
                    className="w-full px-3 py-2 text-xs font-semibold rounded-md bg-white border border-slate-200 focus:border-[#0B162C] outline-none text-[#0B162C]"
                  />
                </div>
                <div className="sm:col-span-7">
                  <label className="sr-only" htmlFor={`principle-desc-${idx}`}>
                    Deskripsi Prinsip {idx + 1}
                  </label>
                  <input
                    id={`principle-desc-${idx}`}
                    type="text"
                    value={principle.description}
                    onChange={(e) =>
                      handlePrincipleChange(idx, 'description', e.target.value)
                    }
                    placeholder="Penjelasan singkat dan konkret..."
                    maxLength={280}
                    className="w-full px-3 py-2 text-xs rounded-md bg-white border border-slate-200 focus:border-[#0B162C] outline-none text-slate-700"
                  />
                </div>
                <div className="sm:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleRemovePrinciple(idx)}
                    aria-label={`Hapus prinsip ${idx + 1}`}
                    className="p-2 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Closing Affirmation & Optional Personal Quote */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="space-y-1.5">
            <label
              htmlFor="poster-affirmation-input"
              className="block text-xs font-semibold text-[#0B162C]"
            >
              Afirmasi Penutup
            </label>
            <input
              id="poster-affirmation-input"
              type="text"
              value={content.closingAffirmation}
              onChange={(e) => handleField('closingAffirmation', e.target.value)}
              placeholder="Contoh: Saya memimpin hari ini dengan kejernihan dan keberanian."
              maxLength={260}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#0B162C] focus:ring-2 focus:ring-[#C59B43]/25 outline-none text-[#0B162C]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="poster-quote-input"
              className="block text-xs font-semibold text-[#0B162C]"
            >
              Kutipan Pribadi (Opsional)
            </label>
            <input
              id="poster-quote-input"
              type="text"
              value={content.personalQuote || ''}
              onChange={(e) => handleField('personalQuote', e.target.value)}
              placeholder="Tambahkan moto pribadi atau nama Anda jika diinginkan"
              maxLength={260}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#0B162C] focus:ring-2 focus:ring-[#C59B43]/25 outline-none text-[#0B162C]"
            />
          </div>
        </div>
      </div>

      {/* Explicit Content Approval Bar */}
      <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <label className="flex items-start gap-3 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={isApproved}
            disabled={!isContentValid}
            onChange={(e) => onToggleApprove(e.target.checked)}
            className="mt-1 w-4 h-4 rounded accent-[#0B162C]"
          />
          <span className="text-sm text-slate-700 leading-snug">
            <strong className="text-[#0B162C]">
              Saya menyetujui teks akhir poster ini
            </strong>{' '}
            untuk divisualisasikan pada langkah generasi gambar.
          </span>
        </label>

        {isApproved && (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 whitespace-nowrap shrink-0">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>Teks Disetujui</span>
          </span>
        )}
      </div>
    </section>
  );
}
