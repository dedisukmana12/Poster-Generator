import { useState } from 'react';
import { ChevronDown, ChevronUp, Sparkles, PenLine } from 'lucide-react';
import {
  ILLUSTRATIVE_THEME_PLACEHOLDERS,
  type ThemeInputPayload,
} from '../../types/inspira';

interface ThemeInputStepProps {
  value: ThemeInputPayload;
  onChange: (next: ThemeInputPayload) => void;
  onGenerateContent: () => void;
  onSwitchToCustomMode: () => void;
  isGeneratingContent: boolean;
  validationError?: string | null;
}

export function ThemeInputStep({
  value,
  onChange,
  onGenerateContent,
  onSwitchToCustomMode,
  isGeneratingContent,
  validationError,
}: ThemeInputStepProps) {
  const [showOptionalFields, setShowOptionalFields] = useState(
    Boolean(
      value.themeDescription ||
        value.personalObjective ||
        value.targetAudience ||
        value.customMessage ||
        value.visualMoodPreference,
    ),
  );

  const updateField = (key: keyof ThemeInputPayload, fieldValue: string) => {
    onChange({
      ...value,
      [key]: fieldValue,
    });
  };

  return (
    <section
      aria-labelledby="theme-input-heading"
      className="bg-white rounded-xl border border-slate-200/80 p-6 sm:p-7 space-y-6"
    >
      <div>
        <p className="text-xs font-medium text-[#9A7424]">Langkah 2</p>
        <h2
          id="theme-input-heading"
          className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0B162C] mt-0.5"
        >
          Tentukan Tema Motivasi Secara Bebas
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Tidak ada katalog baku. Tuliskan tema apa pun yang paling bermakna bagi hidup, profesi, atau impian Anda saat ini—AI akan memahami konteksnya secara dinamis.
        </p>
      </div>

      {/* Prominent Free-Form Main Theme Input */}
      <div className="space-y-2.5">
        <label
          htmlFor="tema-poster-input"
          className="block text-sm font-semibold text-[#0B162C]"
        >
          Tema Poster Anda <span className="text-red-600">*</span>
        </label>
        <input
          id="tema-poster-input"
          type="text"
          value={value.theme}
          onChange={(e) => updateField('theme', e.target.value)}
          placeholder="Tuliskan tema apa pun yang ingin Anda visualisasikan..."
          maxLength={200}
          className="w-full px-4 py-3.5 text-base rounded-xl border border-slate-300 focus:border-[#0B162C] focus:ring-2 focus:ring-[#C59B43]/30 outline-none text-[#0B162C] placeholder:text-slate-400 transition-all"
        />

        {validationError && (
          <p role="alert" className="text-xs text-red-700 font-medium">
            {validationError}
          </p>
        )}

        {/* Temporary Illustrative Examples (Explicitly NOT a fixed catalog) */}
        <div className="pt-1 space-y-1.5">
          <p className="text-xs text-slate-500">
            Contoh ide sementara (sekadar ilustrasi—Anda bebas menulis tema baru yang unik):
          </p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
            {ILLUSTRATIVE_THEME_PLACEHOLDERS.map((example, index) => (
              <span key={example} className="inline-flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => updateField('theme', example)}
                  className="text-slate-600 hover:text-[#9A7424] underline decoration-slate-300 underline-offset-4 hover:decoration-[#C59B43] transition-colors whitespace-nowrap"
                >
                  {example}
                </button>
                {index < ILLUSTRATIVE_THEME_PLACEHOLDERS.length - 1 && (
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Optional Enrichment Fields */}
      <div className="border-t border-slate-100 pt-4 space-y-4">
        <button
          type="button"
          onClick={() => setShowOptionalFields((prev) => !prev)}
          aria-expanded={showOptionalFields}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#0B162C] hover:text-[#9A7424] transition-colors"
        >
          {showOptionalFields ? (
            <ChevronUp className="w-4 h-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4" aria-hidden="true" />
          )}
          <span>
            Detail Tambahan Opsional (Deskripsi, Tujuan Pribadi, Suasana Visual)
          </span>
        </button>

        {showOptionalFields && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div className="md:col-span-2 space-y-1.5">
              <label
                htmlFor="deskripsi-tema-input"
                className="block text-xs font-semibold text-slate-700"
              >
                Deskripsi Tema
              </label>
              <textarea
                id="deskripsi-tema-input"
                rows={2}
                value={value.themeDescription || ''}
                onChange={(e) => updateField('themeDescription', e.target.value)}
                placeholder="Jelaskan makna atau latar belakang tema Anda agar interpretasi AI lebih personal..."
                maxLength={600}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#0B162C] focus:ring-2 focus:ring-[#C59B43]/25 outline-none text-[#0B162C]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="tujuan-pribadi-input"
                className="block text-xs font-semibold text-slate-700"
              >
                Tujuan atau Pesan Pribadi
              </label>
              <input
                id="tujuan-pribadi-input"
                type="text"
                value={value.personalObjective || ''}
                onChange={(e) => updateField('personalObjective', e.target.value)}
                placeholder="Mis. Pengingat harian di ruang kerja untuk tetap tenang"
                maxLength={400}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#0B162C] focus:ring-2 focus:ring-[#C59B43]/25 outline-none text-[#0B162C]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="target-pembaca-input"
                className="block text-xs font-semibold text-slate-700"
              >
                Target Pembaca
              </label>
              <input
                id="target-pembaca-input"
                type="text"
                value={value.targetAudience || ''}
                onChange={(e) => updateField('targetAudience', e.target.value)}
                placeholder="Mis. Diri sendiri, tim kerja, keluarga, atau mahasiswa"
                maxLength={200}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#0B162C] focus:ring-2 focus:ring-[#C59B43]/25 outline-none text-[#0B162C]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="pesan-khusus-input"
                className="block text-xs font-semibold text-slate-700"
              >
                Pesan Khusus
              </label>
              <input
                id="pesan-khusus-input"
                type="text"
                value={value.customMessage || ''}
                onChange={(e) => updateField('customMessage', e.target.value)}
                placeholder="Mis. Sertakan kalimat atau nilai hidup yang ingin ditekankan"
                maxLength={400}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#0B162C] focus:ring-2 focus:ring-[#C59B43]/25 outline-none text-[#0B162C]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="suasana-visual-input"
                className="block text-xs font-semibold text-slate-700"
              >
                Preferensi Suasana Visual
              </label>
              <input
                id="suasana-visual-input"
                type="text"
                value={value.visualMoodPreference || ''}
                onChange={(e) =>
                  updateField('visualMoodPreference', e.target.value)
                }
                placeholder="Mis. Hangat saat matahari terbit, tenang, atau dramatis"
                maxLength={300}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#0B162C] focus:ring-2 focus:ring-[#C59B43]/25 outline-none text-[#0B162C]"
              />
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons: Mode A (AI Generate) or Mode B (Write Own Content) */}
      <div className="pt-2 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onGenerateContent}
          disabled={isGeneratingContent}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#0B162C] hover:bg-[#15284B] disabled:opacity-60 text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-[#D8B464]" aria-hidden="true" />
          <span>
            {isGeneratingContent
              ? 'Menganalisis Tema & Menyusun Konten...'
              : 'Hasilkan Konten Motivasi dengan AI'}
          </span>
        </button>

        <button
          type="button"
          onClick={onSwitchToCustomMode}
          disabled={isGeneratingContent}
          className="inline-flex items-center gap-2 px-4 py-3 rounded-lg border border-slate-300 hover:border-[#0B162C] text-slate-700 hover:text-[#0B162C] text-sm font-medium transition-colors whitespace-nowrap"
        >
          <PenLine className="w-4 h-4" aria-hidden="true" />
          <span>Tulis Konten Sendiri</span>
        </button>
      </div>
    </section>
  );
}
