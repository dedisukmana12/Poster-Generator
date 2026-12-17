import {
  ArrowRight,
  Clock,
  FolderKanban,
  Heart,
  Sparkles,
  Image as ImageIcon,
} from 'lucide-react';
import type {
  GeneratedPoster,
  GenerationHistoryItem,
  NavSection,
  SampleReferencePoster,
} from '../../types/inspira';
import { formatIndonesianDate } from '../../utils/posterLogic';
import { SAMPLE_REFERENCE_POSTERS } from '../../utils/sampleReferences';
import { SafeImage } from '../../components/SafeImage';

interface DashboardViewProps {
  posters: GeneratedPoster[];
  history: GenerationHistoryItem[];
  onNavigate: (section: NavSection) => void;
  onStartCreateWithInspiration?: (sample: SampleReferencePoster) => void;
  onOpenPosterPreview: (poster: GeneratedPoster) => void;
}

export function DashboardView({
  posters,
  history,
  onNavigate,
  onStartCreateWithInspiration,
  onOpenPosterPreview,
}: DashboardViewProps) {
  const recentPosters = posters.slice(0, 4);
  const favoritePosters = posters.filter((p) => p.isFavorite).slice(0, 4);
  const recentHistory = history.slice(0, 5);

  return (
    <div className="space-y-10 pb-12">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#070F20] via-[#0B162C] to-[#15284B] text-white border border-[#1E355E]">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <p className="text-xs font-medium tracking-[0.18em] text-[#D8B464]">
                INSPIRA AI · BANGUN KARAKTER, WUJUDKAN IMPIAN
              </p>
              <h1 className="font-editorial text-4xl sm:text-5xl font-semibold leading-[1.08] text-white text-balance">
                Ubah foto Anda menjadi pengingat visual untuk kehidupan yang lebih baik.
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                Unggah foto pribadi Anda, tuliskan tema motivasi apa pun secara bebas tanpa batasan katalog, lalu biarkan AI menyusun naskah berbahasa Indonesia dan poster personal yang menampilkan Anda sebagai tokoh utamanya.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('create')}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg bg-[#C59B43] hover:bg-[#D4AD56] text-[#070F20] font-bold text-sm tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>BUAT POSTER SEKARANG</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>

              {posters.length > 0 && (
                <button
                  type="button"
                  onClick={() => onNavigate('collection')}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg border border-white/20 hover:bg-white/10 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Lihat Koleksi Saya</span>
                </button>
              )}
            </div>
          </div>

          {/* Right Editorial Visual Anchor */}
          <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-full bg-[#091326]">
            <SafeImage
              src={SAMPLE_REFERENCE_POSTERS[2].imageUrl}
              alt="Contoh referensi visual poster motivasi Dramatic Leadership INSPIRA AI"
              fallbackTitle="Referensi Visual INSPIRA AI"
              className="w-full h-full object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#070F20]/90 via-[#070F20]/30 to-transparent flex flex-col justify-end p-6">
              <p className="text-[11px] font-medium text-[#D8B464] tracking-wider">
                Contoh Referensi Visual · Bukan Poster Pengguna
              </p>
              <p className="font-editorial text-2xl font-semibold text-white mt-1 leading-snug">
                {SAMPLE_REFERENCE_POSTERS[2].headlineSample}
              </p>
              <p className="text-xs text-slate-200/90 mt-1">
                Gaya {SAMPLE_REFERENCE_POSTERS[2].visualStyle} · Rasio{' '}
                {SAMPLE_REFERENCE_POSTERS[2].aspectRatio}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width Key Summary Row */}
      <section
        aria-label="Ringkasan Studio"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="bg-white rounded-xl border border-slate-200/80 p-5">
          <p className="text-xs text-slate-500">Koleksi Saya</p>
          <p className="mt-2 text-2xl font-semibold text-[#0B162C] font-mono tabular-nums">
            {posters.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Poster tersimpan lokal</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200/80 p-5">
          <p className="text-xs text-slate-500">Poster Favorit</p>
          <p className="mt-2 text-2xl font-semibold text-[#0B162C] font-mono tabular-nums">
            {posters.filter((p) => p.isFavorite).length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Karya pilihan Anda</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200/80 p-5">
          <p className="text-xs text-slate-500">Riwayat Generasi</p>
          <p className="mt-2 text-2xl font-semibold text-[#0B162C] font-mono tabular-nums">
            {history.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Total proses tercatat</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200/80 p-5">
          <p className="text-xs text-slate-500">Kebebasan Tema</p>
          <p className="mt-2 text-2xl font-semibold text-[#9A7424] font-editorial">
            Tanpa Batas
          </p>
          <p className="mt-1 text-xs text-slate-500">Tulis tema apa pun bebas</p>
        </div>
      </section>

      {/* Poster Terbaru (Actual User Posters) */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4 border-b border-slate-200 pb-3">
          <div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0B162C]">
              Poster Terbaru
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Hasil generasi poster pribadi Anda yang tersimpan di peramban ini.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('collection')}
            className="text-sm font-medium text-[#0B162C] hover:text-[#9A7424] transition-colors whitespace-nowrap shrink-0"
          >
            Semua Koleksi →
          </button>
        </div>

        {recentPosters.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200/80 p-8 sm:p-10 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#0B162C]/5 text-[#0B162C] mx-auto flex items-center justify-center">
              <ImageIcon className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-1 max-w-md mx-auto">
              <h3 className="text-base font-semibold text-[#0B162C]">
                Belum ada poster pribadi yang dibuat
              </h3>
              <p className="text-sm text-slate-600">
                Mulai dengan mengunggah foto Anda dan menuliskan tema motivasi pilihan Anda sendiri.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('create')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0B162C] hover:bg-[#15284B] text-white text-sm font-medium transition-colors"
            >
              <Sparkles className="w-4 h-4 text-[#D8B464]" aria-hidden="true" />
              <span>Mulai Buat Poster Pertama</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            {recentPosters.map((poster) => (
              <article
                key={poster.id}
                className="group bg-white rounded-xl border border-slate-200/80 overflow-hidden flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => onOpenPosterPreview(poster)}
                  aria-label={`Buka pratinjau poster ${poster.approvedContent.headline}`}
                  className="relative aspect-[4/3] w-full overflow-hidden bg-[#0B162C] text-left cursor-pointer"
                >
                  <SafeImage
                    src={poster.imageDataUrl}
                    alt={poster.approvedContent.headline}
                    fallbackTitle={poster.theme}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                  />
                </button>
                <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                  <div>
                    <p className="text-xs text-[#9A7424] font-medium truncate">
                      {poster.theme}
                    </p>
                    <h3 className="text-sm font-semibold text-[#0B162C] mt-0.5 line-clamp-2">
                      {poster.approvedContent.headline}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500">
                    {poster.visualStyle} · {poster.aspectRatio} ·{' '}
                    <span className="font-mono tabular-nums">
                      {formatIndonesianDate(poster.createdAt)}
                    </span>
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Two-Column Overview: Poster Favorit & Riwayat Generasi */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Poster Favorit */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-editorial text-2xl font-semibold text-[#0B162C] flex items-center gap-2">
              <Heart className="w-4 h-4 text-[#C59B43]" aria-hidden="true" />
              <span>Poster Favorit</span>
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('favorites')}
              className="text-xs font-medium text-[#0B162C] hover:text-[#9A7424] whitespace-nowrap"
            >
              Kelola Favorit →
            </button>
          </div>

          {favoritePosters.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">
              Tandai poster terbaik Anda dengan ikon favorit agar mudah diakses dan dicetak kembali kapan saja.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {favoritePosters.map((poster) => (
                <li key={poster.id} className="py-3 flex items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => onOpenPosterPreview(poster)}
                    className="w-14 h-14 rounded-lg overflow-hidden bg-[#0B162C] shrink-0"
                    aria-label={`Lihat favorit ${poster.approvedContent.headline}`}
                  >
                    <SafeImage
                      src={poster.imageDataUrl}
                      alt={poster.approvedContent.headline}
                      className="w-full h-full object-cover"
                    />
                  </button>
                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => onOpenPosterPreview(poster)}
                      className="text-sm font-semibold text-[#0B162C] hover:text-[#9A7424] truncate block text-left w-full"
                    >
                      {poster.approvedContent.headline}
                    </button>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {poster.theme} · {poster.visualStyle} · {poster.aspectRatio}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Riwayat Generasi */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-editorial text-2xl font-semibold text-[#0B162C] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#C59B43]" aria-hidden="true" />
              <span>Riwayat Generasi</span>
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="text-xs font-medium text-[#0B162C] hover:text-[#9A7424] whitespace-nowrap"
            >
              Semua Riwayat →
            </button>
          </div>

          {recentHistory.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">
              Catatan setiap proses pembuatan poster (tema, gaya visual, model AI, dan status) akan tercatat otomatis di sini.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentHistory.map((item) => (
                <li
                  key={item.id}
                  className="py-3 flex items-center justify-between gap-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-[#0B162C] truncate">
                      {item.theme}
                    </p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {item.visualStyle} · {item.aspectRatio} ·{' '}
                      <span className="font-mono tabular-nums">
                        {formatIndonesianDate(item.createdAt)}
                      </span>
                    </p>
                  </div>
                  <span
                    className={`text-xs font-medium whitespace-nowrap shrink-0 ${
                      item.status === 'success'
                        ? 'text-emerald-700'
                        : 'text-red-700'
                    }`}
                  >
                    {item.status === 'success' ? 'Berhasil' : 'Gagal'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Sample Visual References — Explicitly Distinguished from User Posters */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-200 pb-3">
          <div>
            <p className="text-xs font-medium text-[#9A7424] tracking-wider">
              CONTOH REFERENSI VISUAL · BUKAN KOLEKSI PENGGUNA
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0B162C] mt-0.5">
              Inspirasi Arah Gaya Visual
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Contoh di bawah ini semata ilustrasi gaya fotografi dan tata letak. Anda bebas menuliskan tema apa pun yang benar-benar orisinal untuk poster Anda sendiri.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('create')}
            className="text-sm font-medium text-[#0B162C] hover:text-[#9A7424] whitespace-nowrap shrink-0 flex items-center gap-1"
          >
            <FolderKanban className="w-4 h-4" aria-hidden="true" />
            <span>Buka Studio Poster</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {SAMPLE_REFERENCE_POSTERS.map((sample) => (
            <article
              key={sample.id}
              className="bg-white rounded-xl border border-slate-200/80 overflow-hidden flex flex-col"
            >
              <div className="relative aspect-[4/3] bg-[#0B162C] overflow-hidden">
                <SafeImage
                  src={sample.imageUrl}
                  alt={sample.title}
                  fallbackTitle={sample.visualStyle}
                  className="w-full h-full object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#070F20]/85 via-[#070F20]/20 to-transparent flex flex-col justify-end p-4">
                  <p className="text-[11px] font-medium text-[#D8B464]">
                    Referensi Sampel
                  </p>
                  <p className="font-editorial text-lg font-semibold text-white leading-snug mt-0.5">
                    {sample.headlineSample}
                  </p>
                </div>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs text-slate-500">
                    Gaya {sample.visualStyle} · Rasio {sample.aspectRatio}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    “{sample.affirmationSample}”
                  </p>
                </div>
                {onStartCreateWithInspiration && (
                  <button
                    type="button"
                    onClick={() => onStartCreateWithInspiration(sample)}
                    className="w-full py-2 px-3 rounded-lg border border-slate-200 hover:border-[#C59B43] hover:text-[#0B162C] text-xs font-medium text-slate-700 transition-colors text-center"
                  >
                    Coba Gaya Visual Ini
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
