import { useState, useEffect, useCallback } from 'react';
import { Sparkles } from 'lucide-react';
import type {
  AspectRatioOption,
  GeneratedPoster,
  GenerationHistoryItem,
  ModelCapabilityInfo,
  NavSection,
  RegenerationMode,
  SampleReferencePoster,
  ServerCapabilities,
  UploadedPhoto,
  UserSettings,
  VisualStyleId,
} from './types/inspira';
import { fetchServerCapabilities } from './services/api/inspiraApi';
import {
  clearAllPostersFromDb,
  clearGenerationHistory,
  deletePosterFromDb,
  getAllSavedPosters,
  loadGenerationHistory,
  loadUserSettings,
  saveGenerationHistory,
  savePosterToDb,
  saveUserSettings,
} from './services/storage/posterDb';
import { Sidebar } from './components/Sidebar';
import { ToastBanner, type ToastMessage } from './components/ToastBanner';
import { DashboardView } from './features/dashboard/DashboardView';
import {
  CreatePosterView,
  type ReusablePosterDraft,
} from './features/poster-studio/CreatePosterView';
import { CollectionView } from './features/poster-collection/CollectionView';
import { HistoryView } from './features/history/HistoryView';
import { SettingsView } from './features/settings/SettingsView';
import { PosterPreviewModal } from './features/poster-preview/PosterPreviewModal';

const FALLBACK_MODELS: ModelCapabilityInfo[] = [
  {
    id: 'gemini-3-pro-image',
    displayName: 'Nano Banana Pro',
    roleLabel: 'Model Utama (Disarankan)',
    description:
      'Model generasi gambar profesional dengan detail wajah akurat dan opsi resolusi 1K, 2K, hingga 4K.',
    supportedAspectRatios: ['4:3', '3:4', '1:1', '16:9', '9:16'],
    supportedResolutions: ['1K', '2K', '4K'],
    supportsImageSizeParam: true,
    requiresPaidKey: true,
    isDefault: true,
  },
  {
    id: 'gemini-3.1-flash-lite-image',
    displayName: 'Nano Banana 2 Lite',
    roleLabel: 'Alternatif Cepat',
    description: 'Model ringan untuk iterasi cepat pada resolusi standar.',
    supportedAspectRatios: ['4:3', '3:4', '1:1', '16:9', '9:16'],
    supportedResolutions: ['1K'],
    supportsImageSizeParam: false,
    requiresPaidKey: true,
    isDefault: false,
  },
  {
    id: 'gemini-nano-banana-3',
    displayName: 'Nano Banana 3',
    roleLabel: 'Kualitas Cetak Tinggi',
    description: 'Generasi terbaru dengan dukungan resolusi 1K, 2K, hingga 4K.',
    supportedAspectRatios: ['4:3', '3:4', '1:1', '16:9', '9:16'],
    supportedResolutions: ['1K', '2K', '4K'],
    supportsImageSizeParam: true,
    requiresPaidKey: true,
    isDefault: false,
  },
];

const SECTION_BREADCRUMBS: Record<NavSection, string> = {
  dashboard: 'Dashboard',
  create: 'Buat Poster',
  collection: 'Koleksi Saya',
  favorites: 'Favorit',
  history: 'Riwayat Generasi',
  settings: 'Pengaturan',
};

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [capabilities, setCapabilities] = useState<ServerCapabilities | null>(
    null,
  );
  const [settings, setSettings] = useState<UserSettings>(() =>
    loadUserSettings(),
  );
  const [posters, setPosters] = useState<GeneratedPoster[]>([]);
  const [history, setHistory] = useState<GenerationHistoryItem[]>(() =>
    loadGenerationHistory(),
  );

  // Kept in memory across views so users can generate multiple posters with different themes using the same uploaded photo
  const [uploadedPhoto, setUploadedPhoto] = useState<UploadedPhoto | null>(
    null,
  );
  const [reusableDraft, setReusableDraft] =
    useState<ReusablePosterDraft | null>(null);

  const [previewState, setPreviewState] = useState<{
    poster: GeneratedPoster;
    handlers?: {
      onRegenerate: (opts: {
        mode: RegenerationMode;
        visualStyle?: VisualStyleId;
        aspectRatio?: AspectRatioOption;
      }) => void;
      onEditContent: () => void;
      onCreateAnotherWithSamePhoto: () => void;
    };
  } | null>(null);

  const [toast, setToast] = useState<ToastMessage | null>(null);

  const notify = useCallback(
    (tone: 'success' | 'error' | 'info', text: string) => {
      const id = `toast-${Date.now()}`;
      setToast({ id, tone, text });
    },
    [],
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [activeSection]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Initial load: server capabilities + local IndexedDB posters
  useEffect(() => {
    let mounted = true;
    fetchServerCapabilities()
      .then((caps) => {
        if (mounted) setCapabilities(caps);
      })
      .catch(() => {
        // Fallback metadata remains available if initial check is slow
      });

    getAllSavedPosters()
      .then((saved) => {
        if (mounted) setPosters(saved);
      })
      .catch(() => {
        // Clean empty state
      });

    return () => {
      mounted = false;
    };
  }, []);

  const availableModels = capabilities?.imageModels ?? FALLBACK_MODELS;

  const handleUpdateSettings = (next: UserSettings) => {
    setSettings(next);
    saveUserSettings(next);
    notify('success', 'Pengaturan studio berhasil disimpan.');
  };

  const handleSavePoster = useCallback(
    async (poster: GeneratedPoster, showToast = true) => {
      try {
        await savePosterToDb(poster);
        setPosters((prev) => {
          const exists = prev.some((p) => p.id === poster.id);
          if (exists) {
            return prev.map((p) => (p.id === poster.id ? poster : p));
          }
          return [poster, ...prev];
        });
        if (showToast) {
          notify('success', 'Poster disimpan ke Koleksi Saya.');
        }
      } catch {
        notify('error', 'Gagal menyimpan poster ke penyimpanan lokal peramban.');
      }
    },
    [notify],
  );

  const handlePosterGenerated = useCallback(
    (poster: GeneratedPoster, autoSave: boolean) => {
      if (autoSave) {
        void handleSavePoster(poster, false);
      }
    },
    [handleSavePoster],
  );

  const handleToggleFavorite = useCallback(
    async (poster: GeneratedPoster) => {
      const updated: GeneratedPoster = {
        ...poster,
        isFavorite: !poster.isFavorite,
      };
      try {
        await savePosterToDb(updated);
        setPosters((prev) => {
          const exists = prev.some((p) => p.id === updated.id);
          if (exists) {
            return prev.map((p) => (p.id === updated.id ? updated : p));
          }
          return [updated, ...prev];
        });
        setPreviewState((prev) =>
          prev && prev.poster.id === updated.id
            ? { ...prev, poster: updated }
            : prev,
        );
        notify(
          'info',
          updated.isFavorite
            ? 'Ditambahkan ke Poster Favorit.'
            : 'Dihapus dari Poster Favorit.',
        );
      } catch {
        notify('error', 'Gagal memperbarui status favorit.');
      }
    },
    [notify],
  );

  const handleDeletePoster = useCallback(
    async (id: string) => {
      try {
        await deletePosterFromDb(id);
        setPosters((prev) => prev.filter((p) => p.id !== id));
        setPreviewState((prev) =>
          prev && prev.poster.id === id ? null : prev,
        );
        notify('info', 'Poster dihapus dari Koleksi Saya.');
      } catch {
        notify('error', 'Gagal menghapus poster.');
      }
    },
    [notify],
  );

  const handleRecordHistory = useCallback((entry: GenerationHistoryItem) => {
    setHistory((prev) => {
      const next = [entry, ...prev].slice(0, 80);
      saveGenerationHistory(next);
      return next;
    });
  }, []);

  const handleClearHistory = useCallback(() => {
    clearGenerationHistory();
    setHistory([]);
    notify('info', 'Riwayat generasi telah dibersihkan.');
  }, [notify]);

  const handleClearAllCollection = useCallback(async () => {
    try {
      await clearAllPostersFromDb();
      setPosters([]);
      notify('info', 'Seluruh koleksi lokal berhasil dikosongkan.');
    } catch {
      notify('error', 'Gagal mengosongkan koleksi lokal.');
    }
  }, [notify]);

  const handleReuseFromPoster = (poster: GeneratedPoster) => {
    setReusableDraft({
      theme: poster.theme,
      themeDescription: poster.themeDescription,
      personalObjective: poster.personalObjective,
      targetAudience: poster.targetAudience,
      customMessage: poster.customMessage,
      visualMoodPreference: poster.visualMoodPreference,
      approvedContent: poster.approvedContent,
      visualStyle: poster.visualStyle,
      customVisualDescription: poster.customVisualDescription,
      aspectRatio: poster.aspectRatio,
      imageModel: poster.imageModel,
      resolution: poster.resolution,
    });
    setActiveSection('create');
    notify(
      'info',
      'Pengaturan dan teks poster dimuat ke Studio. Unggah atau gunakan foto Anda untuk menghasilkan variasi baru.',
    );
  };

  const handleReuseFromHistory = (item: GenerationHistoryItem) => {
    setReusableDraft({
      ...item.settingsSnapshot,
    });
    setActiveSection('create');
    notify('info', 'Pengaturan dari riwayat berhasil dimuat ke Studio.');
  };

  const handleStartWithSampleStyle = (sample: SampleReferencePoster) => {
    setReusableDraft({
      theme: '',
      visualStyle: sample.visualStyle,
      aspectRatio: sample.aspectRatio,
    });
    setActiveSection('create');
    notify(
      'info',
      `Gaya visual ${sample.visualStyle} (${sample.aspectRatio}) dipilih. Silakan unggah foto dan tulis tema Anda sendiri.`,
    );
  };

  const favoritesCount = posters.filter((p) => p.isFavorite).length;

  return (
    <div className="min-h-screen bg-[#F8F9FC] text-[#0F172A]">
      <Sidebar
        activeSection={activeSection}
        onNavigate={setActiveSection}
        collectionCount={posters.length}
        favoritesCount={favoritesCount}
        historyCount={history.length}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={setMobileMenuOpen}
      />

      {/* Main Workspace Canvas */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        {/* Desktop Contextual Top Bar */}
        <header className="hidden lg:flex items-center justify-between gap-8 px-8 h-16 bg-white/90 backdrop-blur-xs border-b border-slate-200/80 sticky top-0 z-20">
          <div className="flex items-center gap-2 text-sm text-slate-500 whitespace-nowrap">
            <span className="font-medium text-[#0B162C]">INSPIRA AI</span>
            <span aria-hidden="true">/</span>
            <span className="text-slate-700 font-medium">
              {SECTION_BREADCRUMBS[activeSection]}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {activeSection !== 'create' && (
              <button
                type="button"
                onClick={() => setActiveSection('create')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B162C] hover:bg-[#15284B] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#D8B464]" aria-hidden="true" />
                <span>Buat Poster</span>
              </button>
            )}
          </div>
        </header>

        {/* Active View Content */}
        <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 lg:pt-8">
          {activeSection === 'dashboard' && (
            <DashboardView
              posters={posters}
              history={history}
              onNavigate={setActiveSection}
              onStartCreateWithInspiration={handleStartWithSampleStyle}
              onOpenPosterPreview={(poster) => setPreviewState({ poster })}
            />
          )}

          {activeSection === 'create' && (
            <CreatePosterView
              uploadedPhoto={uploadedPhoto}
              onChangeUploadedPhoto={setUploadedPhoto}
              userSettings={settings}
              availableModels={availableModels}
              initialDraft={reusableDraft}
              onConsumeInitialDraft={() => setReusableDraft(null)}
              onPosterGenerated={handlePosterGenerated}
              onRecordHistory={handleRecordHistory}
              onOpenPreview={(poster, handlers) =>
                setPreviewState({ poster, handlers })
              }
              onToggleFavorite={handleToggleFavorite}
              onNotify={notify}
            />
          )}

          {activeSection === 'collection' && (
            <CollectionView
              mode="collection"
              posters={posters}
              onOpenPreview={(poster) => setPreviewState({ poster })}
              onToggleFavorite={handleToggleFavorite}
              onDeletePoster={handleDeletePoster}
              onReuseSettings={handleReuseFromPoster}
              onGoToCreate={() => setActiveSection('create')}
            />
          )}

          {activeSection === 'favorites' && (
            <CollectionView
              mode="favorites"
              posters={posters}
              onOpenPreview={(poster) => setPreviewState({ poster })}
              onToggleFavorite={handleToggleFavorite}
              onDeletePoster={handleDeletePoster}
              onReuseSettings={handleReuseFromPoster}
              onGoToCreate={() => setActiveSection('create')}
            />
          )}

          {activeSection === 'history' && (
            <HistoryView
              history={history}
              availableModels={availableModels}
              onReuseFromHistory={handleReuseFromHistory}
              onClearHistory={handleClearHistory}
              onGoToCreate={() => setActiveSection('create')}
            />
          )}

          {activeSection === 'settings' && (
            <SettingsView
              settings={settings}
              capabilities={capabilities}
              posterCount={posters.length}
              historyCount={history.length}
              hasActivePhoto={Boolean(uploadedPhoto)}
              onUpdateSettings={handleUpdateSettings}
              onClearUploadedPhoto={() => {
                setUploadedPhoto(null);
                notify('info', 'Foto pribadi pada sesi aktif telah dihapus.');
              }}
              onClearAllCollection={handleClearAllCollection}
              onClearAllHistory={handleClearHistory}
            />
          )}
        </main>
      </div>

      {/* Fullscreen Poster Preview Modal */}
      <PosterPreviewModal
        poster={previewState?.poster ?? null}
        isSaved={Boolean(
          previewState && posters.some((p) => p.id === previewState.poster.id),
        )}
        isRegenerating={false}
        availableModels={availableModels}
        onClose={() => setPreviewState(null)}
        onToggleFavorite={handleToggleFavorite}
        onSaveToCollection={(poster) => void handleSavePoster(poster, true)}
        onRegenerate={
          previewState?.handlers
            ? (opts) => {
                const handler = previewState.handlers?.onRegenerate;
                setPreviewState(null);
                handler?.(opts);
              }
            : undefined
        }
        onEditContent={previewState?.handlers?.onEditContent}
        onCreateAnotherWithSamePhoto={
          previewState?.handlers?.onCreateAnotherWithSamePhoto
        }
      />

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
