import { useMemo, useRef, useState, useEffect } from 'react';
import {
  Maximize2,
  Download,
  Heart,
  PlusCircle,
  CheckCircle2,
} from 'lucide-react';
import type {
  AspectRatioOption,
  CreativeDirection,
  GeneratedPoster,
  GenerationHistoryItem,
  ImageModelId,
  ImageResolutionOption,
  ModelCapabilityInfo,
  PosterContent,
  RegenerationMode,
  ThemeAnalysis,
  ThemeInputPayload,
  UploadedPhoto,
  UserSettings,
  VisualStyleId,
} from '../../types/inspira';
import {
  InspiraApiError,
  requestGeneratePoster,
  requestThemeAnalysisAndContent,
} from '../../services/api/inspiraApi';
import { buildDynamicPosterPrompt } from '../../utils/promptBuilder';
import { PhotoUploadStep } from '../photo-upload/PhotoUploadStep';
import { ThemeInputStep } from '../theme-input/ThemeInputStep';
import { ContentEditorStep } from '../content-generator/ContentEditorStep';
import { StyleFormatStep } from '../poster-generator/StyleFormatStep';
import {
  GENERATION_STAGE_MESSAGES,
  GenerationProgress,
} from '../poster-generator/GenerationProgress';
import { SafeImage } from '../../components/SafeImage';

export interface ReusablePosterDraft {
  theme: string;
  themeDescription?: string;
  personalObjective?: string;
  targetAudience?: string;
  customMessage?: string;
  visualMoodPreference?: string;
  approvedContent?: PosterContent;
  visualStyle?: VisualStyleId;
  customVisualDescription?: string;
  aspectRatio?: AspectRatioOption;
  imageModel?: ImageModelId;
  resolution?: ImageResolutionOption;
}

interface CreatePosterViewProps {
  uploadedPhoto: UploadedPhoto | null;
  onChangeUploadedPhoto: (photo: UploadedPhoto | null) => void;
  userSettings: UserSettings;
  availableModels: ModelCapabilityInfo[];
  initialDraft: ReusablePosterDraft | null;
  onConsumeInitialDraft: () => void;
  onPosterGenerated: (poster: GeneratedPoster, autoSave: boolean) => void;
  onRecordHistory: (entry: GenerationHistoryItem) => void;
  onOpenPreview: (
    poster: GeneratedPoster,
    handlers: {
      onRegenerate: (opts: {
        mode: RegenerationMode;
        visualStyle?: VisualStyleId;
        aspectRatio?: AspectRatioOption;
      }) => void;
      onEditContent: () => void;
      onCreateAnotherWithSamePhoto: () => void;
    },
  ) => void;
  onToggleFavorite: (poster: GeneratedPoster) => void;
  onNotify: (tone: 'success' | 'error' | 'info', text: string) => void;
}

const EMPTY_CONTENT: PosterContent = {
  headline: '',
  mainStatement: '',
  supportingMessage: '',
  principles: [
    { title: '', description: '' },
    { title: '', description: '' },
    { title: '', description: '' },
    { title: '', description: '' },
    { title: '', description: '' },
  ],
  closingAffirmation: '',
  personalQuote: '',
};

const FALLBACK_PREVIEW_DIRECTION: CreativeDirection = {
  subjectDescription:
    'Subjek tampil sebagai tokoh utama yang autentik dengan identitas wajah asli dari foto referensi.',
  subjectPosition:
    'Posisi sepertiga bingkai yang seimbang dengan ruang negatif lega untuk teks.',
  pose: 'Postur tenang, tegap, dan penuh keyakinan sesuai tema.',
  clothing: 'Busana rapi dan harmonis mengikuti konteks tema dan gaya visual.',
  environment: 'Latar belakang editorial yang selaras dengan makna tema pengguna.',
  lighting: 'Pencahayaan sinematik lembut yang menonjolkan kontur wajah alami.',
  cameraPerspective: 'Lensa potret 50mm sejajar mata dengan kedalaman ruang halus.',
  colorPalette: 'Palet warna harmonis selaras dengan gaya visual pilihan.',
  composition: 'Tata letak poster editorial siap cetak dengan margin bersih.',
  typographyDirection:
    'Hierarki tipografi editorial modern, tajam, dan mudah dibaca.',
  supportingElements: 'Garis halus minimalis sebagai pemisah visual.',
  textPlacement:
    'Teks tersusun rapi pada area ruang negatif tanpa menutupi wajah subjek.',
  emotionalAtmosphere: 'Menginspirasi, berwibawa, dan autentik.',
};

export function CreatePosterView({
  uploadedPhoto,
  onChangeUploadedPhoto,
  userSettings,
  availableModels,
  initialDraft,
  onConsumeInitialDraft,
  onPosterGenerated,
  onRecordHistory,
  onOpenPreview,
  onToggleFavorite,
  onNotify,
}: CreatePosterViewProps) {
  const contentSectionRef = useRef<HTMLDivElement | null>(null);
  const resultSectionRef = useRef<HTMLDivElement | null>(null);
  const themeSectionRef = useRef<HTMLDivElement | null>(null);

  const [themeInput, setThemeInput] = useState<ThemeInputPayload>({
    theme: '',
    themeDescription: '',
    personalObjective: '',
    targetAudience: '',
    customMessage: '',
    visualMoodPreference: '',
  });
  const [themeError, setThemeError] = useState<string | null>(null);

  const [contentMode, setContentMode] = useState<'ai' | 'custom'>('ai');
  const [contentReady, setContentReady] = useState(false);
  const [posterContent, setPosterContent] =
    useState<PosterContent>(EMPTY_CONTENT);
  const [themeAnalysis, setThemeAnalysis] = useState<ThemeAnalysis | null>(null);
  const [creativeDirection, setCreativeDirection] =
    useState<CreativeDirection | null>(null);
  const [isContentApproved, setIsContentApproved] = useState(false);

  const [visualStyle, setVisualStyle] =
    useState<VisualStyleId>('Luxury Executive');
  const [customVisualDescription, setCustomVisualDescription] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatioOption>(
    userSettings.defaultAspectRatio || '4:3',
  );
  const [imageModel, setImageModel] = useState<ImageModelId>(
    userSettings.defaultImageModel || 'gemini-3-pro-image',
  );
  const [resolution, setResolution] = useState<ImageResolutionOption>(
    userSettings.defaultResolution || '2K',
  );
  const [customPromptOverride, setCustomPromptOverride] = useState('');

  const [isGeneratingContent, setIsGeneratingContent] = useState(false);
  const [contentError, setContentError] = useState<string | null>(null);

  const [isGeneratingPoster, setIsGeneratingPoster] = useState(false);
  const [generationStageIdx, setGenerationStageIdx] = useState(0);
  const [generationError, setGenerationError] = useState<{
    message: string;
    errorCode?: string;
    retryable?: boolean;
  } | null>(null);

  const [latestPoster, setLatestPoster] = useState<GeneratedPoster | null>(null);

  // Sync incoming reusable settings draft (e.g. from Collection, History, or Dashboard inspiration)
  useEffect(() => {
    if (!initialDraft) return;
    setThemeInput({
      theme: initialDraft.theme || '',
      themeDescription: initialDraft.themeDescription || '',
      personalObjective: initialDraft.personalObjective || '',
      targetAudience: initialDraft.targetAudience || '',
      customMessage: initialDraft.customMessage || '',
      visualMoodPreference: initialDraft.visualMoodPreference || '',
    });
    if (initialDraft.visualStyle) setVisualStyle(initialDraft.visualStyle);
    if (initialDraft.customVisualDescription !== undefined) {
      setCustomVisualDescription(initialDraft.customVisualDescription);
    }
    if (initialDraft.aspectRatio) setAspectRatio(initialDraft.aspectRatio);
    if (initialDraft.imageModel) setImageModel(initialDraft.imageModel);
    if (initialDraft.resolution) setResolution(initialDraft.resolution);

    if (initialDraft.approvedContent) {
      setPosterContent(initialDraft.approvedContent);
      setContentReady(true);
      setIsContentApproved(true);
    }
    onConsumeInitialDraft();
  }, [initialDraft, onConsumeInitialDraft]);

  // Progressive realistic stage advancement while image generation is running
  useEffect(() => {
    if (!isGeneratingPoster) return;
    setGenerationStageIdx(0);
    const timings = [900, 2200, 4200, 6800, 12000];
    const timers = timings.map((ms, idx) =>
      window.setTimeout(() => {
        setGenerationStageIdx(
          Math.min(idx + 1, GENERATION_STAGE_MESSAGES.length - 2),
        );
      }, ms),
    );
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [isGeneratingPoster]);

  const builtPromptPreview = useMemo(() => {
    if (!themeInput.theme.trim() || !posterContent.headline.trim()) {
      return 'Lengkapi tema dan teks poster Anda untuk meninjau prompt dinamis.';
    }
    return buildDynamicPosterPrompt({
      theme: themeInput.theme,
      themeDescription: themeInput.themeDescription,
      personalObjective: themeInput.personalObjective,
      targetAudience: themeInput.targetAudience,
      customMessage: themeInput.customMessage,
      visualMoodPreference: themeInput.visualMoodPreference,
      approvedContent: posterContent,
      creativeDirection: creativeDirection ?? FALLBACK_PREVIEW_DIRECTION,
      themeAnalysis: themeAnalysis ?? undefined,
      visualStyle,
      customVisualDescription,
      aspectRatio,
    });
  }, [
    themeInput,
    posterContent,
    creativeDirection,
    themeAnalysis,
    visualStyle,
    customVisualDescription,
    aspectRatio,
  ]);

  const handleAnalyzeAndGenerateContent = async () => {
    if (themeInput.theme.trim().length < 2) {
      setThemeError('Tuliskan tema poster Anda terlebih dahulu (minimal 2 karakter).');
      return;
    }
    setThemeError(null);
    setContentError(null);
    setContentMode('ai');
    setIsGeneratingContent(true);
    setContentReady(true);

    try {
      const response = await requestThemeAnalysisAndContent({
        themeInput,
        visualStyle,
        customVisualDescription: customVisualDescription || undefined,
        aspectRatio,
      });
      setThemeAnalysis(response.themeAnalysis);
      setPosterContent({
        ...response.posterContent,
        personalQuote: posterContent.personalQuote || '',
      });
      setCreativeDirection(response.creativeDirection);
      setIsContentApproved(false);
      setCustomPromptOverride('');
      onNotify(
        'success',
        'Tema berhasil dianalisis dan naskah motivasi siap Anda tinjau.',
      );
      setTimeout(() => {
        contentSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err) {
      const msg =
        err instanceof InspiraApiError
          ? err.message
          : 'Gagal menghasilkan konten motivasi dari AI.';
      setContentError(msg);
      onNotify('error', msg);
    } finally {
      setIsGeneratingContent(false);
    }
  };

  const handleSwitchToCustomContent = () => {
    if (themeInput.theme.trim().length < 2) {
      setThemeError('Tuliskan tema poster Anda terlebih dahulu sebelum menyusun konten.');
      return;
    }
    setThemeError(null);
    setContentError(null);
    setContentMode('custom');
    setContentReady(true);
    setTimeout(() => {
      contentSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  const blockingReason = useMemo(() => {
    if (!uploadedPhoto) return 'Unggah foto pribadi Anda pada Langkah 1.';
    if (themeInput.theme.trim().length < 2)
      return 'Isi "Tema Poster Anda" pada Langkah 2.';
    if (
      !posterContent.headline.trim() ||
      !posterContent.mainStatement.trim()
    ) {
      return 'Lengkapi Judul Utama dan Pernyataan Motivasi pada Langkah 3.';
    }
    if (!isContentApproved) {
      return 'Centang persetujuan teks akhir poster pada Langkah 3 sebelum menghasilkan gambar.';
    }
    return null;
  }, [uploadedPhoto, themeInput.theme, posterContent, isContentApproved]);

  const runPosterGeneration = async (options?: {
    mode?: RegenerationMode;
    overrideStyle?: VisualStyleId;
    overrideRatio?: AspectRatioOption;
  }) => {
    if (!uploadedPhoto || blockingReason) return;

    const targetStyle = options?.overrideStyle ?? visualStyle;
    const targetRatio = options?.overrideRatio ?? aspectRatio;
    const regenMode = options?.mode ?? 'default';

    if (options?.overrideStyle) setVisualStyle(options.overrideStyle);
    if (options?.overrideRatio) setAspectRatio(options.overrideRatio);

    setGenerationError(null);
    setIsGeneratingPoster(true);
    const startedAt = Date.now();

    try {
      const response = await requestGeneratePoster({
        userPhoto: {
          dataUrl: uploadedPhoto.croppedDataUrl,
          mimeType: uploadedPhoto.mimeType,
        },
        theme: themeInput.theme.trim(),
        themeDescription: themeInput.themeDescription?.trim() || undefined,
        personalObjective: themeInput.personalObjective?.trim() || undefined,
        targetAudience: themeInput.targetAudience?.trim() || undefined,
        customMessage: themeInput.customMessage?.trim() || undefined,
        visualMoodPreference:
          themeInput.visualMoodPreference?.trim() || undefined,
        approvedContent: posterContent,
        creativeDirection: creativeDirection,
        visualStyle: targetStyle,
        customVisualDescription: customVisualDescription.trim() || undefined,
        aspectRatio: targetRatio,
        imageModel,
        resolution,
        customPromptOverride:
          regenMode === 'default' && customPromptOverride.trim()
            ? customPromptOverride.trim()
            : undefined,
        regenerationMode: regenMode,
      });

      setGenerationStageIdx(GENERATION_STAGE_MESSAGES.length - 1);
      setCreativeDirection(response.creativeDirection);

      const newPoster: GeneratedPoster = {
        id: `poster-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        imageDataUrl: response.imageDataUrl,
        mimeType: response.mimeType,
        theme: themeInput.theme.trim(),
        themeDescription: themeInput.themeDescription?.trim() || undefined,
        personalObjective: themeInput.personalObjective?.trim() || undefined,
        targetAudience: themeInput.targetAudience?.trim() || undefined,
        customMessage: themeInput.customMessage?.trim() || undefined,
        visualMoodPreference:
          themeInput.visualMoodPreference?.trim() || undefined,
        approvedContent: { ...posterContent },
        themeAnalysis: themeAnalysis ?? undefined,
        creativeDirection: response.creativeDirection,
        visualStyle: targetStyle,
        customVisualDescription: customVisualDescription.trim() || undefined,
        aspectRatio: targetRatio,
        imageModel: response.imageModel,
        resolution: response.resolution,
        finalPrompt: response.finalPrompt,
        isFavorite: false,
        createdAt: new Date().toISOString(),
      };

      setLatestPoster(newPoster);
      onPosterGenerated(newPoster, userSettings.autoSaveToCollection);

      onRecordHistory({
        id: `hist-${Date.now()}`,
        posterId: newPoster.id,
        theme: newPoster.theme,
        headline: newPoster.approvedContent.headline,
        visualStyle: newPoster.visualStyle,
        aspectRatio: newPoster.aspectRatio,
        imageModel: newPoster.imageModel,
        resolution: newPoster.resolution,
        status: 'success',
        durationMs: response.durationMs || Date.now() - startedAt,
        createdAt: newPoster.createdAt,
        settingsSnapshot: {
          theme: newPoster.theme,
          themeDescription: newPoster.themeDescription,
          personalObjective: newPoster.personalObjective,
          targetAudience: newPoster.targetAudience,
          customMessage: newPoster.customMessage,
          visualMoodPreference: newPoster.visualMoodPreference,
          approvedContent: newPoster.approvedContent,
          visualStyle: newPoster.visualStyle,
          customVisualDescription: newPoster.customVisualDescription,
          aspectRatio: newPoster.aspectRatio,
          imageModel: newPoster.imageModel,
          resolution: newPoster.resolution,
        },
      });

      onNotify('success', 'Poster motivasi personal Anda berhasil dihasilkan.');
      setTimeout(() => {
        resultSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } catch (err) {
      const apiErr =
        err instanceof InspiraApiError
          ? err
          : new InspiraApiError('Gagal menghasilkan poster motivasi.', {
              statusCode: 500,
              errorCode: 'GENERATION_FAILED',
              retryable: true,
            });

      setGenerationError({
        message: apiErr.message,
        errorCode: apiErr.errorCode,
        retryable: apiErr.retryable,
      });

      onRecordHistory({
        id: `hist-${Date.now()}`,
        theme: themeInput.theme.trim(),
        headline: posterContent.headline.trim(),
        visualStyle: targetStyle,
        aspectRatio: targetRatio,
        imageModel,
        resolution,
        status: 'error',
        errorMessage: apiErr.message,
        durationMs: Date.now() - startedAt,
        createdAt: new Date().toISOString(),
        settingsSnapshot: {
          theme: themeInput.theme.trim(),
          themeDescription: themeInput.themeDescription,
          personalObjective: themeInput.personalObjective,
          targetAudience: themeInput.targetAudience,
          customMessage: themeInput.customMessage,
          visualMoodPreference: themeInput.visualMoodPreference,
          approvedContent: posterContent,
          visualStyle: targetStyle,
          customVisualDescription,
          aspectRatio: targetRatio,
          imageModel,
          resolution,
        },
      });

      onNotify('error', apiErr.message);
    } finally {
      setIsGeneratingPoster(false);
    }
  };

  const handleStartNewThemeSamePhoto = () => {
    setThemeInput({
      theme: '',
      themeDescription: '',
      personalObjective: '',
      targetAudience: '',
      customMessage: '',
      visualMoodPreference: '',
    });
    setPosterContent(EMPTY_CONTENT);
    setThemeAnalysis(null);
    setCreativeDirection(null);
    setIsContentApproved(false);
    setContentReady(false);
    setCustomPromptOverride('');
    setGenerationError(null);
    onNotify(
      'info',
      'Foto pribadi Anda tetap dipertahankan. Silakan tulis tema baru untuk poster berikutnya.',
    );
    setTimeout(() => {
      themeSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  const openLatestInModal = () => {
    if (!latestPoster) return;
    onOpenPreview(latestPoster, {
      onRegenerate: (opts) =>
        runPosterGeneration({
          mode: opts.mode,
          overrideStyle: opts.visualStyle,
          overrideRatio: opts.aspectRatio,
        }),
      onEditContent: () =>
        contentSectionRef.current?.scrollIntoView({ behavior: 'smooth' }),
      onCreateAnotherWithSamePhoto: handleStartNewThemeSamePhoto,
    });
  };

  const workflowSteps = [
    { label: 'Foto Pribadi', done: Boolean(uploadedPhoto) },
    { label: 'Tema Bebas', done: themeInput.theme.trim().length >= 2 },
    { label: 'Teks Disetujui', done: isContentApproved },
    { label: 'Poster Jadi', done: Boolean(latestPoster) },
  ];

  return (
    <div className="space-y-7 pb-14">
      {/* Studio Progress Bar */}
      <div className="bg-white rounded-xl border border-slate-200/80 px-5 py-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0B162C]">
            Studio Pembuatan Poster
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Unggah foto sekali, lalu ciptakan berbagai poster dengan tema apa pun sesuai keinginan Anda.
          </p>
        </div>

        <ol className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
          {workflowSteps.map((step, i) => (
            <li key={step.label} className="flex items-center gap-1.5">
              <span
                className={`font-mono tabular-nums ${
                  step.done ? 'text-emerald-700 font-semibold' : 'text-slate-400'
                }`}
              >
                {step.done ? (
                  <CheckCircle2 className="w-3.5 h-3.5 inline" aria-hidden="true" />
                ) : (
                  `0${i + 1}`
                )}
              </span>
              <span
                className={
                  step.done ? 'text-[#0B162C] font-medium' : 'text-slate-500'
                }
              >
                {step.label}
              </span>
              {i < workflowSteps.length - 1 && (
                <span aria-hidden="true" className="text-slate-300 ml-2">
                  /
                </span>
              )}
            </li>
          ))}
        </ol>
      </div>

      {/* Step 1: Photo Upload */}
      <PhotoUploadStep
        photo={uploadedPhoto}
        onChangePhoto={onChangeUploadedPhoto}
      />

      {/* Step 2: Free-form Theme Input */}
      <div ref={themeSectionRef}>
        <ThemeInputStep
          value={themeInput}
          onChange={(next) => {
            setThemeInput(next);
            if (themeError) setThemeError(null);
          }}
          onGenerateContent={handleAnalyzeAndGenerateContent}
          onSwitchToCustomMode={handleSwitchToCustomContent}
          isGeneratingContent={isGeneratingContent}
          validationError={themeError}
        />
      </div>

      {/* Step 3: Content Review & Edit (Visible once AI generated or Custom mode started) */}
      <div ref={contentSectionRef}>
        {contentReady && (
          <ContentEditorStep
            mode={contentMode}
            onChangeMode={setContentMode}
            content={posterContent}
            onChangeContent={setPosterContent}
            themeAnalysis={themeAnalysis}
            creativeDirection={creativeDirection}
            isApproved={isContentApproved}
            onToggleApprove={setIsContentApproved}
            onRegenerateContent={handleAnalyzeAndGenerateContent}
            isGeneratingContent={isGeneratingContent}
            errorMessage={contentError}
          />
        )}
      </div>

      {/* Step 4 & 5: Style, Aspect Ratio, Resolution, Advanced Prompt & Generate Button */}
      <StyleFormatStep
        visualStyle={visualStyle}
        onChangeVisualStyle={setVisualStyle}
        customVisualDescription={customVisualDescription}
        onChangeCustomVisualDescription={setCustomVisualDescription}
        aspectRatio={aspectRatio}
        onChangeAspectRatio={setAspectRatio}
        imageModel={imageModel}
        onChangeImageModel={setImageModel}
        resolution={resolution}
        onChangeResolution={setResolution}
        availableModels={availableModels}
        enableAdvancedPromptMode={userSettings.enableAdvancedPromptMode}
        builtPromptPreview={builtPromptPreview}
        customPromptOverride={customPromptOverride}
        onChangeCustomPromptOverride={setCustomPromptOverride}
        canGenerate={!blockingReason}
        blockingReason={blockingReason}
        isGeneratingPoster={isGeneratingPoster}
        onGeneratePoster={() => runPosterGeneration({ mode: 'default' })}
      />

      {/* Live Generation Progress / Error Recovery */}
      <GenerationProgress
        isGenerating={isGeneratingPoster}
        activeStageIndex={generationStageIdx}
        error={generationError}
        onRetry={() => runPosterGeneration({ mode: 'default' })}
        onDismissError={() => setGenerationError(null)}
      />

      {/* Generated Poster Result Showcase */}
      {latestPoster && !isGeneratingPoster && (
        <section
          ref={resultSectionRef}
          aria-labelledby="generated-result-heading"
          className="bg-white rounded-xl border border-[#C59B43]/50 p-6 sm:p-7 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#9A7424]">
                Poster Berhasil Dihasilkan
              </p>
              <h2
                id="generated-result-heading"
                className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0B162C] mt-0.5"
              >
                {latestPoster.approvedContent.headline}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Tema: {latestPoster.theme} · Gaya {latestPoster.visualStyle} · Rasio{' '}
                {latestPoster.aspectRatio}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={openLatestInModal}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B162C] hover:bg-[#15284B] text-white text-xs font-semibold whitespace-nowrap"
              >
                <Maximize2 className="w-3.5 h-3.5 text-[#D8B464]" aria-hidden="true" />
                <span>Pratinjau Penuh, Unduh & Regenerasi</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onToggleFavorite(latestPoster);
                  setLatestPoster((prev) =>
                    prev ? { ...prev, isFavorite: !prev.isFavorite } : null,
                  );
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-slate-200 hover:border-[#C59B43] text-xs font-medium text-[#0B162C] whitespace-nowrap"
              >
                <Heart
                  className={`w-3.5 h-3.5 ${
                    latestPoster.isFavorite
                      ? 'fill-[#C59B43] text-[#C59B43]'
                      : ''
                  }`}
                  aria-hidden="true"
                />
                <span>{latestPoster.isFavorite ? 'Favorit' : 'Favoritkan'}</span>
              </button>
              <button
                type="button"
                onClick={handleStartNewThemeSamePhoto}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-slate-200 hover:border-[#0B162C] text-xs font-medium text-[#0B162C] whitespace-nowrap"
              >
                <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Buat Tema Baru (Foto Sama)</span>
              </button>
            </div>
          </div>

          <div className="rounded-xl overflow-hidden bg-[#091326] p-4 sm:p-6 flex justify-center">
            <button
              type="button"
              onClick={openLatestInModal}
              aria-label="Perbesar poster hasil generasi"
              className="max-w-3xl w-full flex justify-center cursor-zoom-in"
            >
              <SafeImage
                src={latestPoster.imageDataUrl}
                alt={latestPoster.approvedContent.headline}
                fallbackTitle={latestPoster.theme}
                className="max-h-[540px] w-auto rounded-lg shadow-xl object-contain"
              />
            </button>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
            <span>
              Klik poster untuk melihat tampilan penuh, zoom, regenerasi variasi, atau unduh PNG/JPEG.
            </span>
            <button
              type="button"
              onClick={openLatestInModal}
              className="inline-flex items-center gap-1 font-medium text-[#0B162C] hover:text-[#9A7424]"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Opsi Ekspor</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
