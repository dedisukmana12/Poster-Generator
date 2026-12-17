import { useMemo, useState } from 'react';
import {
  Search,
  Heart,
  Trash2,
  RotateCcw,
  Maximize2,
  Sparkles,
} from 'lucide-react';
import {
  ASPECT_RATIO_OPTIONS,
  type AspectRatioOption,
  type GeneratedPoster,
} from '../../types/inspira';
import {
  extractUserCreatedThemes,
  filterAndSortCollection,
  formatIndonesianDate,
  type CollectionSortOption,
} from '../../utils/posterLogic';
import { SafeImage } from '../../components/SafeImage';

interface CollectionViewProps {
  mode: 'collection' | 'favorites';
  posters: GeneratedPoster[];
  onOpenPreview: (poster: GeneratedPoster) => void;
  onToggleFavorite: (poster: GeneratedPoster) => void;
  onDeletePoster: (id: string) => void;
  onReuseSettings: (poster: GeneratedPoster) => void;
  onGoToCreate: () => void;
}

export function CollectionView({
  mode,
  posters,
  onOpenPreview,
  onToggleFavorite,
  onDeletePoster,
  onReuseSettings,
  onGoToCreate,
}: CollectionViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTheme, setSelectedTheme] = useState('ALL');
  const [selectedAspectRatio, setSelectedAspectRatio] = useState<
    'ALL' | AspectRatioOption
  >('ALL');
  const [sortBy, setSortBy] = useState<CollectionSortOption>('newest');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const basePosters = useMemo(
    () => (mode === 'favorites' ? posters.filter((p) => p.isFavorite) : posters),
    [posters, mode],
  );

  // Dynamically extracted strictly from user-created theme metadata (no fixed theme catalog!)
  const userThemes = useMemo(
    () => extractUserCreatedThemes(basePosters),
    [basePosters],
  );

  const filteredPosters = useMemo(
    () =>
      filterAndSortCollection(basePosters, {
        searchQuery,
        selectedTheme,
        selectedAspectRatio,
        favoritesOnly: mode === 'favorites',
        sortBy,
      }),
    [basePosters, searchQuery, selectedTheme, selectedAspectRatio, mode, sortBy],
  );

  const title = mode === 'favorites' ? 'Poster Favorit' : 'Koleksi Saya';
  const subtitle =
    mode === 'favorites'
      ? 'Poster motivasi pilihan yang Anda tandai sebagai favorit di peramban ini.'
      : 'Semua poster yang Anda simpan secara lokal di peramban. Filter tema muncul dinamis sesuai tema yang pernah Anda buat.';

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="font-editorial text-3xl font-semibold text-[#0B162C]">
            {title}
          </h1>
          <p className="text-sm text-slate-600 mt-1">{subtitle}</p>
        </div>
        <p className="text-xs text-slate-500 font-mono tabular-nums whitespace-nowrap">
          {filteredPosters.length} dari {basePosters.length} poster
        </p>
      </div>

      {/* Filter & Search Toolbar */}
      {basePosters.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200/80 p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <label htmlFor="collection-search" className="sr-only">
              Cari poster berdasarkan tema atau judul
            </label>
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              id="collection-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul, tema, atau gaya visual..."
              className="w-full pl-10 pr-3.5 py-2 text-sm rounded-lg border border-slate-200 focus:border-[#0B162C] outline-none text-[#0B162C]"
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="collection-theme-filter" className="sr-only">
              Filter berdasarkan tema buatan Anda
            </label>
            <select
              id="collection-theme-filter"
              value={selectedTheme}
              onChange={(e) => setSelectedTheme(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:border-[#0B162C] outline-none text-[#0B162C]"
            >
              <option value="ALL">Semua Tema Anda ({userThemes.length})</option>
              {userThemes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="collection-ratio-filter" className="sr-only">
              Filter rasio aspek
            </label>
            <select
              id="collection-ratio-filter"
              value={selectedAspectRatio}
              onChange={(e) =>
                setSelectedAspectRatio(
                  e.target.value as 'ALL' | AspectRatioOption,
                )
              }
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:border-[#0B162C] outline-none text-[#0B162C]"
            >
              <option value="ALL">Semua Rasio</option>
              {ASPECT_RATIO_OPTIONS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.id}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="collection-sort" className="sr-only">
              Urutkan poster
            </label>
            <select
              id="collection-sort"
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as CollectionSortOption)
              }
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:border-[#0B162C] outline-none text-[#0B162C]"
            >
              <option value="newest">Terbaru</option>
              <option value="oldest">Terlama</option>
              <option value="title-asc">Judul A–Z</option>
              <option value="theme-asc">Tema A–Z</option>
            </select>
          </div>
        </div>
      )}

      {/* Empty States */}
      {basePosters.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200/80 p-10 text-center space-y-4">
          <div className="space-y-1 max-w-md mx-auto">
            <h2 className="font-editorial text-2xl font-semibold text-[#0B162C]">
              {mode === 'favorites'
                ? 'Belum ada poster favorit'
                : 'Koleksi Anda masih kosong'}
            </h2>
            <p className="text-sm text-slate-600">
              {mode === 'favorites'
                ? 'Buka Koleksi Saya dan tandai poster terbaik Anda agar mudah ditemukan kembali di sini.'
                : 'Poster yang Anda hasilkan akan disimpan secara lokal di peramban ini tanpa memerlukan akun.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToCreate}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0B162C] hover:bg-[#15284B] text-white text-sm font-medium transition-colors"
          >
            <Sparkles className="w-4 h-4 text-[#D8B464]" aria-hidden="true" />
            <span>Buat Poster Sekarang</span>
          </button>
        </div>
      ) : filteredPosters.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200/80 p-8 text-center space-y-3">
          <p className="text-sm text-slate-600">
            Tidak ada poster yang cocok dengan pencarian atau filter Anda.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedTheme('ALL');
              setSelectedAspectRatio('ALL');
            }}
            className="text-xs font-semibold text-[#9A7424] hover:text-[#0B162C]"
          >
            Reset Semua Filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredPosters.map((poster) => (
            <article
              key={poster.id}
              className="bg-white rounded-xl border border-slate-200/80 overflow-hidden flex flex-col"
            >
              <button
                type="button"
                onClick={() => onOpenPreview(poster)}
                aria-label={`Buka pratinjau penuh ${poster.approvedContent.headline}`}
                className="relative aspect-[4/3] w-full bg-[#091326] overflow-hidden group cursor-pointer"
              >
                <SafeImage
                  src={poster.imageDataUrl}
                  alt={poster.approvedContent.headline}
                  fallbackTitle={poster.theme}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                />
              </button>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-[#9A7424] truncate">
                    {poster.theme}
                  </p>
                  <h2 className="text-base font-semibold text-[#0B162C] line-clamp-2">
                    {poster.approvedContent.headline}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {poster.visualStyle} · {poster.aspectRatio} ·{' '}
                    <span className="font-mono tabular-nums">
                      {formatIndonesianDate(poster.createdAt)}
                    </span>
                  </p>
                </div>

                {pendingDeleteId === poster.id ? (
                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-red-100 text-xs">
                    <span className="text-red-700 font-medium">
                      Hapus poster ini?
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onDeletePoster(poster.id);
                          setPendingDeleteId(null);
                        }}
                        className="px-2.5 py-1 rounded bg-red-700 text-white font-medium"
                      >
                        Ya, Hapus
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDeleteId(null)}
                        className="px-2.5 py-1 rounded border border-slate-200 text-slate-600"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onOpenPreview(poster)}
                        aria-label={`Pratinjau dan unduh ${poster.approvedContent.headline}`}
                        className="p-2 rounded-lg text-slate-600 hover:text-[#0B162C] hover:bg-slate-100"
                      >
                        <Maximize2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(poster)}
                        aria-label={
                          poster.isFavorite
                            ? `Hapus ${poster.approvedContent.headline} dari favorit`
                            : `Tambah ${poster.approvedContent.headline} ke favorit`
                        }
                        className="p-2 rounded-lg text-slate-600 hover:text-[#9A7424] hover:bg-slate-100"
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            poster.isFavorite
                              ? 'fill-[#C59B43] text-[#C59B43]'
                              : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDeleteId(poster.id)}
                        aria-label={`Hapus poster ${poster.approvedContent.headline}`}
                        className="p-2 rounded-lg text-slate-500 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onReuseSettings(poster)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-[#0B162C] text-xs font-medium text-[#0B162C] whitespace-nowrap"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Gunakan Ulang</span>
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
