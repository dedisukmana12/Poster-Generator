import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  Sparkles,
  Check,
  RotateCcw,
} from 'lucide-react';
import {
  ASPECT_RATIO_OPTIONS,
  VISUAL_STYLE_OPTIONS,
  type AspectRatioOption,
  type ImageModelId,
  type ImageResolutionOption,
  type ModelCapabilityInfo,
  type VisualStyleId,
} from '../../types/inspira';
import { getPrintRecommendations } from '../../utils/posterLogic';

interface StyleFormatStepProps {
  visualStyle: VisualStyleId;
  onChangeVisualStyle: (style: VisualStyleId) => void;
  customVisualDescription: string;
  onChangeCustomVisualDescription: (desc: string) => void;
  aspectRatio: AspectRatioOption;
  onChangeAspectRatio: (ratio: AspectRatioOption) => void;
  imageModel: ImageModelId;
  onChangeImageModel: (model: ImageModelId) => void;
  resolution: ImageResolutionOption;
  onChangeResolution: (res: ImageResolutionOption) => void;
  availableModels: ModelCapabilityInfo[];
  enableAdvancedPromptMode: boolean;
  builtPromptPreview: string;
  customPromptOverride: string;
  onChangeCustomPromptOverride: (val: string) => void;
  canGenerate: boolean;
  blockingReason: string | null;
  isGeneratingPoster: boolean;
  onGeneratePoster: () => void;
}

export function StyleFormatStep({
  visualStyle,
  onChangeVisualStyle,
  customVisualDescription,
  onChangeCustomVisualDescription,
  aspectRatio,
  onChangeAspectRatio,
  imageModel,
  onChangeImageModel,
  resolution,
  onChangeResolution,
  availableModels,
  enableAdvancedPromptMode,
  builtPromptPreview,
  customPromptOverride,
  onChangeCustomPromptOverride,
  canGenerate,
  blockingReason,
  isGeneratingPoster,
  onGeneratePoster,
}: StyleFormatStepProps) {
  const [showPromptInspector, setShowPromptInspector] = useState(
    enableAdvancedPromptMode,
  );

  const selectedModelInfo = availableModels.find((m) => m.id === imageModel);
  const supportedResolutions = selectedModelInfo?.supportedResolutions ?? ['1K'];
  const supportsImageSize = selectedModelInfo?.supportsImageSizeParam ?? false;

  const printRecs = getPrintRecommendations({
    aspectRatio,
    resolution: supportsImageSize ? resolution : '1K',
    supportsImageSize,
  });

  return (
    <section
      aria-labelledby="style-format-heading"
      className="bg-white rounded-xl border border-slate-200/80 p-6 sm:p-7 space-y-8 scroll-mt-20"
    >
      <div>
        <p className="text-xs font-medium text-[#9A7424]">Langkah 4 & 5</p>
        <h2
          id="style-format-heading"
          className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0B162C] mt-0.5"
        >
          Arah Gaya Visual & Format Poster
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Pilih preferensi tampilan fotografi, ukuran rasio aspek, dan model generasi gambar. Gaya visual tidak membatasi tema motivasi Anda.
        </p>
      </div>

      {/* 10 Visual Styles */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-[#0B162C]">
          Pilih Gaya Visual
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {VISUAL_STYLE_OPTIONS.map((style) => {
            const isSelected = visualStyle === style.id;
            return (
              <button
                key={style.id}
                type="button"
                onClick={() => onChangeVisualStyle(style.id)}
                aria-pressed={isSelected}
                className={`text-left p-3.5 rounded-xl border transition-all flex flex-col justify-between gap-2.5 cursor-pointer ${
                  isSelected
                    ? 'border-[#0B162C] bg-[#0B162C] text-white'
                    : 'border-slate-200 bg-white hover:border-[#C59B43] text-[#0B162C]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1" aria-hidden="true">
                    {style.paletteSwatches.map((hex) => (
                      <span
                        key={hex}
                        className="w-3 h-3 rounded-full border border-black/15"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  {isSelected && (
                    <Check
                      className="w-4 h-4 text-[#D8B464] shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <div>
                  <p className="text-xs font-semibold leading-snug">
                    {style.label}
                  </p>
                  <p
                    className={`text-[11px] mt-1 leading-relaxed ${
                      isSelected ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {style.summary}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Custom Visual Description */}
        <div className="pt-2 space-y-1.5">
          <label
            htmlFor="custom-visual-desc-input"
            className="block text-xs font-semibold text-slate-700"
          >
            Deskripsi Visual Tambahan (Opsional)
          </label>
          <input
            id="custom-visual-desc-input"
            type="text"
            value={customVisualDescription}
            onChange={(e) => onChangeCustomVisualDescription(e.target.value)}
            placeholder="Contoh: Gunakan jas batik tenun modern, latar perpustakaan kayu hangat, atau efek film analog halus..."
            maxLength={500}
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#0B162C] focus:ring-2 focus:ring-[#C59B43]/25 outline-none text-[#0B162C]"
          />
        </div>
      </div>

      {/* Poster Format: Aspect Ratios & Model Resolution */}
      <div className="border-t border-slate-100 pt-6 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Aspect Ratio Picker */}
          <div className="lg:col-span-7 space-y-3">
            <h3 className="text-sm font-semibold text-[#0B162C]">
              Rasio Aspek Poster
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {ASPECT_RATIO_OPTIONS.map((item) => {
                const isSelected = aspectRatio === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChangeAspectRatio(item.id)}
                    aria-pressed={isSelected}
                    className={`p-3 rounded-xl border text-center transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#0B162C] bg-[#0B162C] text-white'
                        : 'border-slate-200 hover:border-[#C59B43] text-[#0B162C]'
                    }`}
                  >
                    <span className="block font-mono text-sm font-semibold tabular-nums">
                      {item.id}
                    </span>
                    <span
                      className={`block text-[11px] mt-0.5 ${
                        isSelected ? 'text-[#D8B464]' : 'text-slate-500'
                      }`}
                    >
                      {item.id === '4:3'
                        ? 'Lanskap'
                        : item.id === '3:4'
                          ? 'Potret'
                          : item.id === '1:1'
                            ? 'Persegi'
                            : item.id === '16:9'
                              ? 'Lebar'
                              : 'Vertikal'}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-slate-600">
              {
                ASPECT_RATIO_OPTIONS.find((r) => r.id === aspectRatio)
                  ?.usageRecommendation
              }
            </p>
          </div>

          {/* Model & Resolution Selector */}
          <div className="lg:col-span-5 space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="studio-model-select"
                className="block text-sm font-semibold text-[#0B162C]"
              >
                Model Generasi Gambar
              </label>
              <select
                id="studio-model-select"
                value={imageModel}
                onChange={(e) => {
                  const nextId = e.target.value as ImageModelId;
                  onChangeImageModel(nextId);
                  const nextInfo = availableModels.find((m) => m.id === nextId);
                  if (
                    nextInfo &&
                    !nextInfo.supportedResolutions.includes(resolution)
                  ) {
                    onChangeResolution(nextInfo.supportedResolutions[0] || '1K');
                  }
                }}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:border-[#0B162C] outline-none text-[#0B162C]"
              >
                {availableModels.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.displayName} — {m.roleLabel}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#0B162C]">
                  Resolusi Keluaran Model
                </span>
                {!supportsImageSize && (
                  <span className="text-[11px] text-slate-500">
                    Model ini memakai resolusi standar
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {(['1K', '2K', '4K'] as ImageResolutionOption[]).map((tier) => {
                  const supported = supportedResolutions.includes(tier);
                  const active = supportsImageSize
                    ? resolution === tier
                    : tier === '1K';
                  return (
                    <button
                      key={tier}
                      type="button"
                      disabled={!supported || !supportsImageSize}
                      onClick={() => onChangeResolution(tier)}
                      className={`flex-1 py-2 px-3 rounded-lg text-xs font-mono font-medium border transition-colors ${
                        active
                          ? 'bg-[#0B162C] text-[#D8B464] border-[#0B162C]'
                          : supported && supportsImageSize
                            ? 'bg-white text-slate-700 border-slate-200 hover:border-[#0B162C]'
                            : 'bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed'
                      }`}
                    >
                      {tier}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Honest Print & Export Suitability Matrix */}
        <div className="rounded-xl bg-[#F8F9FC] border border-slate-200/80 p-4">
          <p className="text-xs font-semibold text-[#0B162C] mb-3">
            Rekomendasi Cetak & Penggunaan (Berdasarkan Kapabilitas Resolusi Aktif)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            {printRecs.map((rec) => (
              <div key={rec.target} className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#0B162C]">
                    {rec.target}
                  </span>
                  <span
                    className={`font-medium ${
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
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  {rec.note}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Optional Advanced Prompt Engineering Inspector */}
      <div className="border-t border-slate-100 pt-4 space-y-3">
        <button
          type="button"
          onClick={() => setShowPromptInspector((prev) => !prev)}
          aria-expanded={showPromptInspector}
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 hover:text-[#0B162C]"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Mode Lanjutan: Tinjau & Sunting Prompt Generasi Gambar</span>
          {showPromptInspector ? (
            <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
          )}
        </button>

        {showPromptInspector && (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-slate-500">
                Prompt terstruktur di bawah ini dibangun secara dinamis dari tema, foto referensi, arahan Creative Director, dan teks yang Anda setujui.
              </p>
              {customPromptOverride.trim() && (
                <button
                  type="button"
                  onClick={() => onChangeCustomPromptOverride('')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#9A7424] hover:text-[#0B162C] whitespace-nowrap"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  <span>Gunakan Prompt Otomatis</span>
                </button>
              )}
            </div>
            <label htmlFor="advanced-prompt-textarea" className="sr-only">
              Prompt generasi gambar lanjutan
            </label>
            <textarea
              id="advanced-prompt-textarea"
              rows={8}
              value={customPromptOverride || builtPromptPreview}
              onChange={(e) => onChangeCustomPromptOverride(e.target.value)}
              className="w-full p-3.5 rounded-lg bg-[#0B162C] text-slate-100 font-mono text-xs leading-relaxed border border-[#1E355E] focus:border-[#C59B43] outline-none"
            />
          </div>
        )}
      </div>

      {/* Primary Generate Poster CTA */}
      <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="text-xs text-slate-600">
          {blockingReason ? (
            <span className="text-amber-800 font-medium">{blockingReason}</span>
          ) : (
            <span>
              Foto pribadi dan teks yang disetujui siap dikirim ke{' '}
              <strong className="text-[#0B162C]">
                {selectedModelInfo?.displayName || imageModel}
              </strong>
              .
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onGeneratePoster}
          disabled={!canGenerate || isGeneratingPoster}
          className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-lg bg-[#C59B43] hover:bg-[#D4AD56] disabled:opacity-45 disabled:cursor-not-allowed text-[#070F20] font-bold text-sm tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            {isGeneratingPoster ? 'Sedang Menghasilkan...' : 'Hasilkan Poster Personal'}
          </span>
        </button>
      </div>
    </section>
  );
}
