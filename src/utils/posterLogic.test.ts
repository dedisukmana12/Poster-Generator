import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPosterFilename,
  extractUserCreatedThemes,
  filterAndSortCollection,
  getPrintRecommendations,
} from './posterLogic';
import { buildDynamicPosterPrompt } from './promptBuilder';
import {
  parseDataUrlImage,
  validateCreativeDirection,
  validatePhotoFileMeta,
  validatePosterContent,
  validateThemeAnalysis,
} from './validation';
import type {
  CreativeDirection,
  GeneratedPoster,
  PosterContent,
} from '../types/inspira';

const sampleContent: PosterContent = {
  headline: 'KETEKUNAN MEMBENTUK KEUNGGULAN',
  mainStatement: 'Setiap langkah kecil hari ini membangun masa depan yang tangguh.',
  supportingMessage: 'Disiplin bukan beban, melainkan bentuk penghormatan pada impian sendiri.',
  principles: [
    { title: 'Fokus Harian', description: 'Tuntaskan prioritas terpenting sebelum beralih.' },
    { title: 'Evaluasi Jujur', description: 'Ukur kemajuan secara nyata setiap pekan.' },
    { title: 'Konsistensi Tenang', description: 'Tetap bergerak meski semangat naik turun.' },
    { title: 'Keberanian Belajar', description: 'Jadikan kegagalan sebagai bahan perbaikan.' },
    { title: 'Integritas Pribadi', description: 'Tepati janji yang dibuat pada diri sendiri.' },
  ],
  closingAffirmation: 'Saya bertumbuh lebih kuat dan bijaksana setiap hari.',
  personalQuote: 'Mulai dari tempatmu berdiri.',
};

const sampleDirection: CreativeDirection = {
  subjectDescription: 'Subjek tampil tenang dan berwibawa dalam potret setengah badan',
  subjectPosition: 'Sepertiga kiri bingkai menghadap sedikit ke arah teks',
  pose: 'Berdiri tegak dengan bahu rileks dan pandangan penuh keyakinan',
  clothing: 'Blazer biru dongker modern dengan kemeja putih rapi',
  environment: 'Ruang studio arsitektur modern dengan jendela cahaya pagi hangat',
  lighting: 'Cahaya samping keemasan lembut dengan rim light tipis',
  cameraPerspective: 'Lensa 50mm sejajar mata dengan kedalaman ruang sinematik',
  colorPalette: 'Deep navy, putih gading, aksen emas metalik halus',
  composition: 'Asimetris seimbang dengan ruang negatif bersih di sisi kanan',
  typographyDirection: 'Serif editorial elegan untuk judul dan sans-serif modern untuk prinsip',
  supportingElements: 'Garis pemisah emas tipis dan bingkai margin cetak bersih',
  textPlacement: 'Blok kanan atas untuk judul dan daftar prinsip rapi di bawahnya',
  emotionalAtmosphere: 'Tegas, reflektif, dan penuh optimisme',
};

test('buildPosterFilename produces descriptive uppercase filenames', () => {
  assert.equal(
    buildPosterFilename('Wibawa dan Kharisma', 'png'),
    'INSPIRA-AI-WIBAWA-DAN-KHARISMA.png',
  );
  assert.equal(
    buildPosterFilename('  Pengendalian Emosi & Fokus!!  ', 'jpeg'),
    'INSPIRA-AI-PENGENDALIAN-EMOSI-FOKUS.jpg',
  );
  assert.equal(
    buildPosterFilename('   ', 'png'),
    'INSPIRA-AI-POSTER-MOTIVASI.png',
  );
});

test('buildDynamicPosterPrompt includes all 13 sections, identity preservation, and custom theme', () => {
  const prompt = buildDynamicPosterPrompt({
    theme: 'Keberanian Menjadi Peneliti Kelautan Mandiri',
    themeDescription: 'Menjelajahi laut dalam dengan ketenangan dan rasa ingin tahu',
    personalObjective: 'Mengingat tujuan riset setiap pagi',
    approvedContent: sampleContent,
    creativeDirection: sampleDirection,
    visualStyle: 'Luxury Executive',
    customVisualDescription: 'Sentuhan refleksi air lembut di latar belakang',
    aspectRatio: '4:3',
    regenerationMode: 'different-background',
  });

  assert.match(prompt, /1\. SUBJECT IDENTITY REFERENCE/);
  assert.match(prompt, /2\. STRICT IDENTITY PRESERVATION INSTRUCTIONS/);
  assert.match(prompt, /13\. OUTPUT QUALITY REQUIREMENTS/);
  assert.match(prompt, /Keberanian Menjadi Peneliti Kelautan Mandiri/);
  assert.match(prompt, /KETEKUNAN MEMBENTUK KEUNGGULAN/);
  assert.match(prompt, /Sentuhan refleksi air lembut/);
  assert.match(prompt, /entirely new, freshly imagined background environment/i);
  assert.match(prompt, /Landscape 4:3/);
});

test('validation rejects malformed AI outputs and accepts valid structured data', () => {
  assert.throws(() => validateThemeAnalysis(null));
  assert.throws(() =>
    validateThemeAnalysis({ interpretedTheme: 'Test', keyPrinciples: [] }),
  );

  const validAnalysis = validateThemeAnalysis({
    interpretedTheme: 'Ketangguhan Pengusaha Muda',
    motivationalObjective: 'Menjaga daya juang menghadapi ketidakpastian',
    emotionalDirection: 'Berani dan tenang',
    keyPrinciples: ['Disiplin', 'Visi Jelas'],
    visualConcept: 'Potret di ruang kerja menghadap matahari terbit',
    suggestedColorPalette: ['Navy', 'Gold'],
    suggestedComposition: 'Rule of thirds',
  });
  assert.equal(validAnalysis.interpretedTheme, 'Ketangguhan Pengusaha Muda');

  assert.throws(() => validatePosterContent({ headline: '', mainStatement: 'x' }));
  const validContent = validatePosterContent(sampleContent);
  assert.equal(validContent.principles.length, 5);

  const validDirection = validateCreativeDirection(sampleDirection);
  assert.equal(validDirection.lighting, sampleDirection.lighting);
});

test('photo file and data URL validation enforce supported types and size limits', () => {
  assert.equal(
    validatePhotoFileMeta({ type: 'image/jpeg', size: 1024 }).valid,
    true,
  );
  assert.equal(
    validatePhotoFileMeta({ type: 'image/gif', size: 1024 }).valid,
    false,
  );
  assert.equal(
    validatePhotoFileMeta({ type: 'image/png', size: 10 * 1024 * 1024 }).valid,
    false,
  );

  const fakeBase64 = 'A'.repeat(64);
  const parsed = parseDataUrlImage(`data:image/webp;base64,${fakeBase64}`);
  assert.deepEqual(parsed, { mimeType: 'image/webp', base64: fakeBase64 });
  assert.equal(parseDataUrlImage('javascript:alert(1)'), null);
  assert.equal(parseDataUrlImage('data:image/svg+xml;base64,AAAA'), null);
});

test('collection filtering builds dynamic theme list only from user posters', () => {
  const posters: GeneratedPoster[] = [
    {
      id: 'p1',
      imageDataUrl: 'data:image/png;base64,AAAA',
      mimeType: 'image/png',
      theme: 'Petani Kopi Modern',
      approvedContent: sampleContent,
      visualStyle: 'Golden Sunrise',
      aspectRatio: '4:3',
      imageModel: 'gemini-3-pro-image',
      finalPrompt: 'prompt 1',
      isFavorite: true,
      createdAt: '2026-12-01T10:00:00.000Z',
    },
    {
      id: 'p2',
      imageDataUrl: 'data:image/png;base64,BBBB',
      mimeType: 'image/png',
      theme: 'Arsitektur Keheningan',
      approvedContent: { ...sampleContent, headline: 'RUANG TENANG PIKIRAN JERNIH' },
      visualStyle: 'Elegant Minimalist',
      aspectRatio: '3:4',
      imageModel: 'gemini-3.1-flash-lite-image',
      finalPrompt: 'prompt 2',
      isFavorite: false,
      createdAt: '2026-12-05T10:00:00.000Z',
    },
  ];

  const dynamicThemes = extractUserCreatedThemes(posters);
  assert.deepEqual(dynamicThemes, ['Arsitektur Keheningan', 'Petani Kopi Modern']);

  const favOnly = filterAndSortCollection(posters, {
    searchQuery: '',
    selectedTheme: 'ALL',
    selectedAspectRatio: 'ALL',
    favoritesOnly: true,
    sortBy: 'newest',
  });
  assert.equal(favOnly.length, 1);
  assert.equal(favOnly[0].id, 'p1');

  const byTheme = filterAndSortCollection(posters, {
    searchQuery: 'hening',
    selectedTheme: 'Arsitektur Keheningan',
    selectedAspectRatio: '3:4',
    sortBy: 'newest',
  });
  assert.equal(byTheme.length, 1);
  assert.equal(byTheme[0].id, 'p2');
});

test('getPrintRecommendations does not claim 300 DPI print quality on 1K images', () => {
  const recs1k = getPrintRecommendations({
    width: 1024,
    height: 768,
    aspectRatio: '4:3',
    resolution: '1K',
    supportsImageSize: true,
  });
  assert.equal(recs1k.length, 4);
  assert.equal(recs1k[0].suitability, 'Terbatas');
  assert.equal(recs1k[1].suitability, 'Terbatas');

  const recs4k = getPrintRecommendations({
    width: 4096,
    height: 3072,
    aspectRatio: '4:3',
    resolution: '4K',
    supportsImageSize: true,
  });
  assert.equal(recs4k[0].suitability, 'Optimal');
  assert.equal(recs4k[1].suitability, 'Optimal');
});
