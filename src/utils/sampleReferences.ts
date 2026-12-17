import type { SampleReferencePoster } from '../types/inspira';

/**
 * Sample visual references for the Dashboard showcase.
 * Clearly tagged with isSample: true so the UI strictly distinguishes them
 * from actual user-generated posters.
 */
export const SAMPLE_REFERENCE_POSTERS: SampleReferencePoster[] = [
  {
    id: 'sample-executive',
    title: 'Referensi Visual: Luxury Executive',
    themeExample: 'Wibawa dan Kharisma',
    visualStyle: 'Luxury Executive',
    aspectRatio: '4:3',
    imageUrl: '/src/assets/images/sample_poster_executive_1797467136497.jpg',
    headlineSample: 'TENANG DALAM KUASA, TEGAS DALAM KARYA',
    affirmationSample: 'Kehadiran yang berwibawa lahir dari integritas yang dijaga setiap hari.',
    isSample: true,
  },
  {
    id: 'sample-sunrise',
    title: 'Referensi Visual: Golden Sunrise',
    themeExample: 'Mental Juara',
    visualStyle: 'Golden Sunrise',
    aspectRatio: '3:4',
    imageUrl: '/src/assets/images/sample_poster_sunrise_1797467135420.jpg',
    headlineSample: 'MELANGKAH MELAMPAUI BATAS RAGU',
    affirmationSample: 'Setiap fajar adalah kesempatan baru untuk membuktikan ketekunan.',
    isSample: true,
  },
  {
    id: 'sample-leadership',
    title: 'Referensi Visual: Dramatic Leadership',
    themeExample: 'Kepemimpinan Visioner',
    visualStyle: 'Dramatic Leadership',
    aspectRatio: '4:3',
    imageUrl: '/src/assets/images/sample_poster_leadership_1797467136754.jpg',
    headlineSample: 'MEMIMPIN DENGAN VISI DAN KETELADANAN',
    affirmationSample: 'Keputusan yang jernih mengubah tantangan menjadi arah masa depan.',
    isSample: true,
  },
  {
    id: 'sample-spiritual',
    title: 'Referensi Visual: Natural and Spiritual',
    themeExample: 'Spiritualitas dan Syukur',
    visualStyle: 'Natural and Spiritual',
    aspectRatio: '3:4',
    imageUrl: '/src/assets/images/sample_poster_spiritual_1797467134805.jpg',
    headlineSample: 'HATI YANG BERSYUKUR, JIWA YANG TENANG',
    affirmationSample: 'Dalam kesederhanaan dan keikhlasan, kekuatan sejati bertumbuh.',
    isSample: true,
  },
];
