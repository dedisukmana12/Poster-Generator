import type {
  AspectRatioOption,
  GeneratedPoster,
  ImageModelId,
  ImageResolutionOption,
  ModelCapabilityInfo,
} from '../types/inspira';

/**
 * Generates a clean, descriptive download filename such as:
 * INSPIRA-AI-WIBAWA-KHARISMA.png
 */
export function buildPosterFilename(
  theme: string,
  format: 'png' | 'jpeg',
): string {
  const normalized = (theme || 'POSTER-MOTIVASI')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);

  const safeSlug = normalized || 'POSTER-MOTIVASI';
  const ext = format === 'jpeg' ? 'jpg' : 'png';
  return `INSPIRA-AI-${safeSlug}.${ext}`;
}

export type CollectionSortOption = 'newest' | 'oldest' | 'title-asc' | 'theme-asc';

export interface CollectionFilterParams {
  searchQuery: string;
  selectedTheme: string; // 'ALL' or an actual user-created theme string
  selectedAspectRatio: 'ALL' | AspectRatioOption;
  favoritesOnly?: boolean;
  sortBy: CollectionSortOption;
}

/**
 * Extracts unique user-created themes dynamically from actual posters.
 * Never uses any hardcoded theme catalog.
 */
export function extractUserCreatedThemes(posters: GeneratedPoster[]): string[] {
  const seen = new Map<string, string>();
  for (const poster of posters) {
    const trimmed = poster.theme.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.set(key, trimmed);
    }
  }
  return Array.from(seen.values()).sort((a, b) => a.localeCompare(b, 'id'));
}

export function filterAndSortCollection(
  posters: GeneratedPoster[],
  params: CollectionFilterParams,
): GeneratedPoster[] {
  const query = params.searchQuery.trim().toLowerCase();
  const themeKey =
    params.selectedTheme && params.selectedTheme !== 'ALL'
      ? params.selectedTheme.trim().toLowerCase()
      : null;

  const filtered = posters.filter((poster) => {
    if (params.favoritesOnly && !poster.isFavorite) return false;
    if (
      params.selectedAspectRatio !== 'ALL' &&
      poster.aspectRatio !== params.selectedAspectRatio
    ) {
      return false;
    }
    if (themeKey && poster.theme.trim().toLowerCase() !== themeKey) {
      return false;
    }
    if (query) {
      const haystack = [
        poster.theme,
        poster.approvedContent.headline,
        poster.approvedContent.mainStatement,
        poster.visualStyle,
        poster.aspectRatio,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    switch (params.sortBy) {
      case 'oldest':
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      case 'title-asc':
        return a.approvedContent.headline.localeCompare(
          b.approvedContent.headline,
          'id',
        );
      case 'theme-asc':
        return a.theme.localeCompare(b.theme, 'id');
      case 'newest':
      default:
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
  });

  return sorted;
}

export interface PrintRecommendationItem {
  target: string;
  suitability: 'Optimal' | 'Baik' | 'Terbatas';
  note: string;
}

/**
 * Provides honest, non-exaggerated print & digital recommendations
 * based on actual generated pixel dimensions or selected model capability.
 */
export function getPrintRecommendations(options: {
  width?: number;
  height?: number;
  aspectRatio: AspectRatioOption;
  resolution?: ImageResolutionOption;
  supportsImageSize?: boolean;
}): PrintRecommendationItem[] {
  const { width, height, aspectRatio, resolution, supportsImageSize } = options;
  const maxDim = width && height ? Math.max(width, height) : null;

  // Honest evaluation based on real pixel dimensions if available, otherwise model tier
  const is4K = maxDim ? maxDim >= 3200 : supportsImageSize && resolution === '4K';
  const is2K = maxDim ? maxDim >= 1800 : supportsImageSize && resolution === '2K';

  const isPortraitOrLandscapePrint =
    aspectRatio === '4:3' || aspectRatio === '3:4';

  const a4: PrintRecommendationItem = is4K
    ? {
        target: 'Cetak A4 (21 × 29,7 cm)',
        suitability: 'Optimal',
        note: maxDim
          ? `Dimensi aktual ${width}×${height} px mendukung ketajaman cetak A4 tinggi.`
          : 'Opsi resolusi 4K cocok untuk cetak A4 berkualitas tajam.',
      }
    : is2K
      ? {
          target: 'Cetak A4 (21 × 29,7 cm)',
          suitability: 'Baik',
          note: maxDim
            ? `Dimensi aktual ${width}×${height} px layak untuk cetak A4 standar (~170–220 DPI).`
            : 'Resolusi 2K cocok untuk cetak A4 standar dengan jarak pandang dinding.',
        }
      : {
          target: 'Cetak A4 (21 × 29,7 cm)',
          suitability: 'Terbatas',
          note: maxDim
            ? `Dimensi aktual ${width}×${height} px (~1K); cukup untuk cetak A5 atau A4 dengan jarak pandang jauh, bukan resolusi cetak 300 DPI asli.`
            : 'Resolusi standar (~1K) paling cocok untuk cetak ukuran kecil (A5) atau layar digital; pilih 2K/4K untuk cetak A4 tajam.',
        };

  const a3: PrintRecommendationItem = is4K
    ? {
        target: 'Cetak A3 (29,7 × 42 cm)',
        suitability: isPortraitOrLandscapePrint ? 'Optimal' : 'Baik',
        note: maxDim
          ? `Dimensi aktual ${width}×${height} px mendukung cetak A3 berbingkai dengan baik.`
          : 'Pilih resolusi 4K (Nano Banana Pro / 3) agar hasil cetak A3 tetap detail.',
      }
    : is2K
      ? {
          target: 'Cetak A3 (29,7 × 42 cm)',
          suitability: 'Terbatas',
          note: 'Resolusi 2K dapat dicetak A3 untuk pajangan dinding jarak pandang 1–2 meter, namun bukan 300 DPI penuh.',
        }
      : {
          target: 'Cetak A3 (29,7 × 42 cm)',
          suitability: 'Terbatas',
          note: 'Tidak disarankan untuk cetak A3 tanpa resolusi 4K karena detail akan berkurang saat diperbesar.',
        };

  const wallpaper: PrintRecommendationItem = {
    target: 'Wallpaper Digital',
    suitability:
      aspectRatio === '16:9' || aspectRatio === '9:16' ? 'Optimal' : 'Baik',
    note:
      aspectRatio === '16:9'
        ? 'Rasio 16:9 pas untuk layar desktop & monitor kerja.'
        : aspectRatio === '9:16'
          ? 'Rasio 9:16 pas untuk layar kunci & beranda ponsel.'
          : 'Cocok sebagai tampilan digital atau latar tablet.',
  };

  const social: PrintRecommendationItem = {
    target: 'Media Sosial',
    suitability:
      aspectRatio === '1:1' || aspectRatio === '3:4' || aspectRatio === '9:16'
        ? 'Optimal'
        : 'Baik',
    note:
      aspectRatio === '9:16'
        ? 'Ideal untuk Instagram/WhatsApp Story dan Reels.'
        : aspectRatio === '1:1' || aspectRatio === '3:4'
          ? 'Ideal untuk feed Instagram, LinkedIn, dan profil profesional.'
          : 'Cocok untuk unggahan artikel LinkedIn atau presentasi.',
  };

  return [a4, a3, wallpaper, social];
}

export function getAspectRatioCss(ratio: AspectRatioOption): string {
  switch (ratio) {
    case '4:3':
      return 'aspect-[4/3]';
    case '3:4':
      return 'aspect-[3/4]';
    case '1:1':
      return 'aspect-square';
    case '16:9':
      return 'aspect-video';
    case '9:16':
      return 'aspect-[9/16]';
  }
}

export function formatIndonesianDate(isoString: string): string {
  try {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return isoString;
  }
}

export function getModelShortName(
  modelId: ImageModelId,
  models?: ModelCapabilityInfo[],
): string {
  const found = models?.find((m) => m.id === modelId);
  if (found) return found.displayName;
  switch (modelId) {
    case 'gemini-3-pro-image':
      return 'Nano Banana Pro';
    case 'gemini-3.1-flash-lite-image':
      return 'Nano Banana 2 Lite';
    case 'gemini-nano-banana-3':
      return 'Nano Banana 3';
  }
}
