import type {
  AspectRatioOption,
  CreativeDirection,
  PosterContent,
  ThemeAnalysis,
  ThemeInputPayload,
  VisualStyleId,
} from '../../src/types/inspira';
import {
  validateCreativeDirection,
  validatePosterContent,
  validateThemeAnalysis,
} from '../../src/utils/validation';
import { TEXT_ANALYSIS_MODEL } from '../config/models';
import {
  classifyGeminiError,
  createGeminiClient,
  GeminiServiceError,
  withTransientRetry,
} from './geminiClient';

export interface AnalyzeAndGenerateResult {
  themeAnalysis: ThemeAnalysis;
  posterContent: PosterContent;
  creativeDirection: CreativeDirection;
}

const COMBINED_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    themeAnalysis: {
      type: 'object',
      properties: {
        interpretedTheme: { type: 'string' },
        motivationalObjective: { type: 'string' },
        emotionalDirection: { type: 'string' },
        keyPrinciples: {
          type: 'array',
          items: { type: 'string' },
        },
        visualConcept: { type: 'string' },
        suggestedColorPalette: {
          type: 'array',
          items: { type: 'string' },
        },
        suggestedComposition: { type: 'string' },
      },
      required: [
        'interpretedTheme',
        'motivationalObjective',
        'emotionalDirection',
        'keyPrinciples',
        'visualConcept',
        'suggestedColorPalette',
        'suggestedComposition',
      ],
    },
    posterContent: {
      type: 'object',
      properties: {
        headline: { type: 'string' },
        mainStatement: { type: 'string' },
        supportingMessage: { type: 'string' },
        principles: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              description: { type: 'string' },
            },
            required: ['title', 'description'],
          },
        },
        closingAffirmation: { type: 'string' },
      },
      required: [
        'headline',
        'mainStatement',
        'supportingMessage',
        'principles',
        'closingAffirmation',
      ],
    },
    creativeDirection: {
      type: 'object',
      properties: {
        subjectDescription: { type: 'string' },
        subjectPosition: { type: 'string' },
        pose: { type: 'string' },
        clothing: { type: 'string' },
        environment: { type: 'string' },
        lighting: { type: 'string' },
        cameraPerspective: { type: 'string' },
        colorPalette: { type: 'string' },
        composition: { type: 'string' },
        typographyDirection: { type: 'string' },
        supportingElements: { type: 'string' },
        textPlacement: { type: 'string' },
        emotionalAtmosphere: { type: 'string' },
      },
      required: [
        'subjectDescription',
        'subjectPosition',
        'pose',
        'clothing',
        'environment',
        'lighting',
        'cameraPerspective',
        'colorPalette',
        'composition',
        'typographyDirection',
        'supportingElements',
        'textPlacement',
        'emotionalAtmosphere',
      ],
    },
  },
  required: ['themeAnalysis', 'posterContent', 'creativeDirection'],
};

const SYSTEM_INSTRUCTION = `Anda adalah Direktur Kreatif Utama sekaligus Penulis Naskah Motivasi Profesional untuk INSPIRA AI.

Tugas Anda adalah memahami SECARA DINAMIS tema apa pun yang ditulis oleh pengguna (termasuk tema yang sangat spesifik, personal, teknis, artistik, atau belum pernah ada sebelumnya) lalu menghasilkan tiga hal terpadu dalam format JSON terstruktur:
1. themeAnalysis: analisis semantik mendalam terhadap tema pengguna (makna, tujuan motivasi, dampak emosional, prinsip pengembangan diri yang relevan, konsep visual penceritaan, palet warna, dan komposisi).
2. posterContent: naskah poster motivasi berbahasa Indonesia yang alami, tajam, berkelas, sesuai EYD/KBBI, bebas klise murahan, tidak berulang, dan cukup ringkas agar nyaman dibaca pada tipografi poster cetak:
   - headline: judul utama kuat & padat (3–7 kata).
   - mainStatement: pernyataan motivasi inti (1 kalimat tajam, maksimal 18 kata).
   - supportingMessage: penjelasan penguat singkat (1–2 kalimat, maksimal 28 kata).
   - principles: TEPAT 5 prinsip relevan terhadap tema pengguna; masing-masing memiliki title (2–4 kata) dan description singkat (6–14 kata) yang konkret.
   - closingAffirmation: afirmasi penutup personal yang kuat (1 kalimat, maksimal 16 kata).
3. creativeDirection: arahan visual lengkap bagi AI Creative Director untuk memotret pengguna sebagai tokoh utama poster (deskripsi penampilan subjek dengan tetap menjaga identitas asli foto, posisi subjek, pose, gaya busana yang sesuai tema, latar belakang spesifik tema, pencahayaan, perspektif kamera, palet warna, komposisi, arah tipografi, elemen grafis pendukung minimal, penempatan teks yang tidak menutupi wajah, serta atmosfer emosional).

Aturan ketat:
- Jangan pernah mengasumsikan tema berasal dari katalog baku; interpretasikan makna asli tema pengguna secara mendalam.
- Seluruh field posterContent dan themeAnalysis HARUS dalam Bahasa Indonesia yang bermartabat dan natural.
- Field creativeDirection ditulis secara deskriptif dan jelas (boleh Bahasa Inggris atau Indonesia yang sangat presisi untuk instruksi fotografi & desain grafis) agar menghasilkan komposisi visual poster terbaik.`;

/**
 * Dynamically analyzes any user-defined theme, writes Indonesian motivational copy,
 * and builds the AI Creative Director visual plan using Gemini Interactions API.
 */
export async function analyzeThemeAndGenerateContent(params: {
  themeInput: ThemeInputPayload;
  visualStyle: VisualStyleId;
  customVisualDescription?: string;
  aspectRatio: AspectRatioOption;
}): Promise<AnalyzeAndGenerateResult> {
  const ai = createGeminiClient();
  const { themeInput, visualStyle, customVisualDescription, aspectRatio } =
    params;

  const userPrompt = [
    `Tema Poster Utama dari Pengguna: "${themeInput.theme.trim()}"`,
    themeInput.themeDescription?.trim()
      ? `Deskripsi Tambahan Tema: ${themeInput.themeDescription.trim()}`
      : null,
    themeInput.personalObjective?.trim()
      ? `Tujuan / Pesan Pribadi: ${themeInput.personalObjective.trim()}`
      : null,
    themeInput.targetAudience?.trim()
      ? `Target Pembaca / Pemasang Poster: ${themeInput.targetAudience.trim()}`
      : null,
    themeInput.customMessage?.trim()
      ? `Pesan Khusus yang Ingin Disisipkan: ${themeInput.customMessage.trim()}`
      : null,
    themeInput.visualMoodPreference?.trim()
      ? `Preferensi Suasana Visual: ${themeInput.visualMoodPreference.trim()}`
      : null,
    `Gaya Visual Pilihan: ${visualStyle}`,
    customVisualDescription?.trim()
      ? `Deskripsi Gaya Visual Kustom: ${customVisualDescription.trim()}`
      : null,
    `Format Rasio Aspek Poster: ${aspectRatio}`,
    '',
    'Analisis tema ini secara orisinal, buat naskah poster motivasi Bahasa Indonesia yang kuat (termasuk tepat 5 prinsip), dan susun arahan kreatif lengkap agar pengguna tampil sebagai karakter utama yang autentik dan menginspirasi.',
  ]
    .filter((line) => line !== null)
    .join('\n');

  try {
    const interaction = await withTransientRetry(() =>
      ai.interactions.create({
        model: TEXT_ANALYSIS_MODEL,
        input: userPrompt,
        system_instruction: SYSTEM_INSTRUCTION,
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: COMBINED_RESPONSE_SCHEMA,
        },
        store: false,
      }),
    );

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      throw new GeminiServiceError(
        'AI tidak mengembalikan respons teks saat menganalisis tema. Silakan coba lagi.',
        {
          statusCode: 502,
          errorCode: 'EMPTY_AI_RESPONSE',
          retryable: true,
        },
      );
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      const jsonMatch =
        rawText.match(/```json\s*([\s\S]*?)\s*```/) ||
        rawText.match(/(\{[\s\S]*\})/);
      if (!jsonMatch) {
        throw new GeminiServiceError(
          'Format respons AI tidak dapat dibaca. Silakan coba hasilkan ulang.',
          {
            statusCode: 502,
            errorCode: 'INVALID_AI_JSON',
            retryable: true,
          },
        );
      }
      parsed = JSON.parse(jsonMatch[1]);
    }

    if (!parsed || typeof parsed !== 'object') {
      throw new GeminiServiceError(
        'Struktur data dari AI tidak sesuai kontrak.',
        {
          statusCode: 502,
          errorCode: 'INVALID_AI_SCHEMA',
          retryable: true,
        },
      );
    }

    const obj = parsed as Record<string, unknown>;
    const themeAnalysis = validateThemeAnalysis(obj.themeAnalysis);
    const posterContent = validatePosterContent(obj.posterContent);
    const creativeDirection = validateCreativeDirection(obj.creativeDirection);

    return {
      themeAnalysis,
      posterContent,
      creativeDirection,
    };
  } catch (err) {
    throw classifyGeminiError(err, 'menganalisis tema dan menyusun konten');
  }
}

/**
 * Generates a CreativeDirection dynamically when the user wrote fully custom content
 * (Mode B) and did not run AI copywriting first.
 */
export async function generateCreativeDirectionOnly(params: {
  themeInput: ThemeInputPayload;
  approvedContent: PosterContent;
  visualStyle: VisualStyleId;
  customVisualDescription?: string;
  aspectRatio: AspectRatioOption;
}): Promise<CreativeDirection> {
  const ai = createGeminiClient();
  const {
    themeInput,
    approvedContent,
    visualStyle,
    customVisualDescription,
    aspectRatio,
  } = params;

  const userPrompt = [
    `Tema Poster: "${themeInput.theme.trim()}"`,
    themeInput.themeDescription?.trim()
      ? `Deskripsi: ${themeInput.themeDescription.trim()}`
      : null,
    themeInput.visualMoodPreference?.trim()
      ? `Suasana Visual: ${themeInput.visualMoodPreference.trim()}`
      : null,
    `Judul Poster Disetujui: "${approvedContent.headline}"`,
    `Pernyataan Utama: "${approvedContent.mainStatement}"`,
    `Gaya Visual: ${visualStyle}`,
    customVisualDescription?.trim()
      ? `Catatan Visual Kustom: ${customVisualDescription.trim()}`
      : null,
    `Rasio Aspek: ${aspectRatio}`,
    'Susun arahan kreatif (CreativeDirection) yang selaras dengan tema dan naskah poster pengguna ini.',
  ]
    .filter(Boolean)
    .join('\n');

  try {
    const interaction = await withTransientRetry(() =>
      ai.interactions.create({
        model: TEXT_ANALYSIS_MODEL,
        input: userPrompt,
        system_instruction:
          'Anda adalah AI Creative Director untuk poster motivasi personal INSPIRA AI. Susun arahan visual JSON yang terperinci, autentik, dan menjaga identitas foto asli pengguna.',
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: COMBINED_RESPONSE_SCHEMA.properties.creativeDirection,
        },
        store: false,
      }),
    );

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      throw new GeminiServiceError(
        'AI Creative Director tidak mengembalikan konsep visual.',
        { statusCode: 502, errorCode: 'EMPTY_AI_RESPONSE', retryable: true },
      );
    }

    const parsed = JSON.parse(rawText);
    return validateCreativeDirection(parsed);
  } catch (err) {
    throw classifyGeminiError(err, 'menyusun konsep visual');
  }
}
