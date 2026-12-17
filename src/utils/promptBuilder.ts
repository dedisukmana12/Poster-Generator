import type {
  AspectRatioOption,
  CreativeDirection,
  PosterContent,
  RegenerationMode,
  ThemeAnalysis,
  VisualStyleId,
} from '../types/inspira';

export interface PromptBuildInput {
  theme: string;
  themeDescription?: string;
  personalObjective?: string;
  targetAudience?: string;
  customMessage?: string;
  visualMoodPreference?: string;
  approvedContent: PosterContent;
  creativeDirection: CreativeDirection;
  themeAnalysis?: ThemeAnalysis;
  visualStyle: VisualStyleId;
  customVisualDescription?: string;
  aspectRatio: AspectRatioOption;
  regenerationMode?: RegenerationMode;
}

const REGENERATION_DIRECTIVES: Record<RegenerationMode, string> = {
  default:
    'Create the primary master composition following the creative direction with peak editorial craftsmanship.',
  'different-composition':
    'VARIATION DIRECTIVE: Keep the exact same theme, identity, and approved poster text, but design a noticeably fresh camera framing, subject placement, and layout balance.',
  'different-style':
    'VARIATION DIRECTIVE: Preserve the composition structure, subject identity, and approved poster text, while strongly re-interpreting the artistic treatment, textures, and grading in the selected visual style.',
  'different-background':
    'VARIATION DIRECTIVE: Keep the subject identity, attire tone, and approved poster text intact, while placing the subject in an entirely new, freshly imagined background environment that fits the theme.',
  'different-interpretation':
    'VARIATION DIRECTIVE: Preserve the exact user identity and approved poster text, while exploring a bold, distinct creative interpretation of mood, lighting geometry, and graphic framing.',
};

const ASPECT_RATIO_LAYOUT_HINTS: Record<AspectRatioOption, string> = {
  '4:3':
    'Landscape 4:3 editorial print composition: place the subject slightly off-center (left or right third) and reserve a clean, structured typographic panel on the opposite side with comfortable print margins.',
  '3:4':
    'Portrait 3:4 wall-poster composition: anchor the subject heroically in the lower-to-mid frame or vertical third, with a commanding top headline zone and tidy principles/affirmation block below.',
  '1:1':
    'Square 1:1 gallery poster composition: balanced asymmetrical split or centered hero framing with crisp typographic hierarchy and generous outer breathing room.',
  '16:9':
    'Widescreen 16:9 cinematic poster composition: panoramic environmental depth with the subject occupying one golden-ratio third and clean editorial typography flowing across the complementary negative space.',
  '9:16':
    'Full-vertical 9:16 poster composition: tall dramatic vertical storytelling with clear top headline space, mid-frame subject prominence, and clean lower principles & closing affirmation stack.',
};

/**
 * Centralized AI Prompt Engineering Engine.
 * Dynamically constructs a structured 13-part image-generation prompt tailored
 * to the user's unique theme, personal photograph identity reference,
 * AI Creative Director plan, and user-approved Indonesian copy.
 */
export function buildDynamicPosterPrompt(input: PromptBuildInput): string {
  const {
    theme,
    themeDescription,
    personalObjective,
    targetAudience,
    customMessage,
    visualMoodPreference,
    approvedContent,
    creativeDirection,
    themeAnalysis,
    visualStyle,
    customVisualDescription,
    aspectRatio,
    regenerationMode = 'default',
  } = input;

  const principlesText = approvedContent.principles
    .filter((p) => p.title.trim() || p.description.trim())
    .map(
      (p, idx) =>
        `  ${idx + 1}. "${p.title.trim()}"${p.description.trim() ? ` — ${p.description.trim()}` : ''}`,
    )
    .join('\n');

  const contextLines = [
    `User-defined theme: "${theme.trim()}"`,
    themeDescription?.trim() ? `Theme nuance: ${themeDescription.trim()}` : null,
    personalObjective?.trim() ? `Personal objective: ${personalObjective.trim()}` : null,
    targetAudience?.trim() ? `Intended audience: ${targetAudience.trim()}` : null,
    customMessage?.trim() ? `Special personal note: ${customMessage.trim()}` : null,
    visualMoodPreference?.trim() ? `Preferred atmosphere: ${visualMoodPreference.trim()}` : null,
    themeAnalysis?.visualConcept
      ? `Core visual storytelling concept: ${themeAnalysis.visualConcept}`
      : null,
  ]
    .filter(Boolean)
    .join('\n');

  const customVisualBlock = customVisualDescription?.trim()
    ? `Additional user visual direction: ${customVisualDescription.trim()}`
    : '';

  const textBlocks: string[] = [
    `- Main Headline (largest, highest hierarchy, crisp legibility): "${approvedContent.headline.trim()}"`,
    `- Main Motivational Statement (secondary prominence): "${approvedContent.mainStatement.trim()}"`,
  ];

  if (approvedContent.supportingMessage.trim()) {
    textBlocks.push(
      `- Supporting Message (clean editorial sub-copy): "${approvedContent.supportingMessage.trim()}"`,
    );
  }

  if (principlesText) {
    textBlocks.push(`- Key Principles List (neatly aligned, scannable, well-spaced):\n${principlesText}`);
  }

  if (approvedContent.personalQuote?.trim()) {
    textBlocks.push(
      `- Personal Quotation (refined italic accent): "${approvedContent.personalQuote.trim()}"`,
    );
  }

  if (approvedContent.closingAffirmation.trim()) {
    textBlocks.push(
      `- Closing Affirmation (memorable anchor line at bottom): "${approvedContent.closingAffirmation.trim()}"`,
    );
  }

  const sections = [
    `Create a bespoke, print-ready motivational poster in Indonesian featuring the EXACT person from the attached reference photograph as the central hero.`,
    '',
    `1. SUBJECT IDENTITY REFERENCE:`,
    `Use the attached personal photograph as the sole, authoritative facial and physical identity reference. The final poster must unmistakably depict THIS exact individual.`,
    '',
    `2. STRICT IDENTITY PRESERVATION INSTRUCTIONS:`,
    `Preserve exact facial structure, eye shape and gaze, eyebrows, nose bridge and tip, mouth and natural expression, skin tone and undertone, hair pattern/style characteristics, age, distinctive facial features, and natural body proportions. Do NOT replace the person with a generic stock model, do NOT over-smooth skin into plastic, and do NOT alter the user's age or core likeness. You MAY adapt attire, pose, lighting, background environment, and camera angle seamlessly to fit the poster concept while keeping the face 100% recognizable.`,
    '',
    `3. CHARACTER APPEARANCE & STYLING:`,
    `${creativeDirection.subjectDescription}. Attire: ${creativeDirection.clothing}. Pose and body language: ${creativeDirection.pose}.`,
    '',
    `4. CHARACTER POSITIONING:`,
    `${creativeDirection.subjectPosition}.`,
    '',
    `5. BACKGROUND ENVIRONMENT & STORYTELLING:`,
    `${contextLines}`,
    `Environment setting: ${creativeDirection.environment}. Emotional atmosphere: ${creativeDirection.emotionalAtmosphere}.`,
    '',
    `6. LIGHTING & PHOTOGRAPHIC DIRECTION:`,
    `Lighting: ${creativeDirection.lighting}. Camera perspective & lens feel: ${creativeDirection.cameraPerspective}.`,
    '',
    `7. COMPOSITION & VISUAL STYLE (${visualStyle}):`,
    `Primary visual style direction: ${visualStyle}. ${customVisualBlock}`,
    `Composition plan: ${creativeDirection.composition}.`,
    `${REGENERATION_DIRECTIVES[regenerationMode]}`,
    '',
    `8. TYPOGRAPHY HIERARCHY (EXACT INDONESIAN TEXT — RENDER ACCURATELY WITHOUT TYPOS OR GIBBERISH):`,
    `Typography style: ${creativeDirection.typographyDirection}.`,
    `Render ALL approved Indonesian text cleanly with accurate spelling, sharp letterforms, balanced kerning, and high contrast against a subtle clean background or gradient scrim:`,
    ...textBlocks,
    '',
    `9. TEXT PLACEMENT & NEGATIVE SPACE:`,
    `${creativeDirection.textPlacement}. Never let typography cover the subject's face or eyes. Maintain generous outer print safe margins.`,
    '',
    `10. COLOR DIRECTION:`,
    `${creativeDirection.colorPalette}. Ensure harmonious contrast so both portrait and typography feel like a single museum-grade graphic design piece.`,
    '',
    `11. SUPPORTING GRAPHIC ELEMENTS:`,
    `${creativeDirection.supportingElements}. Keep graphic accents refined and minimal (fine hairlines, understated framing rules, clean hierarchy) — avoid cluttered clipart, cheesy glowing orbs, or watermarks.`,
    '',
    `12. ASPECT RATIO & FORMAT LAYOUT (${aspectRatio}):`,
    `${ASPECT_RATIO_LAYOUT_HINTS[aspectRatio]}`,
    '',
    `13. OUTPUT QUALITY REQUIREMENTS:`,
    `Photorealistic editorial portrait integrated seamlessly with professional publication-grade poster graphic design. Crisp skin texture, accurate Indonesian orthography, zero garbled characters, zero extra random watermarks or logos, print-worthy tonal depth.`,
  ];

  return sections.join('\n').trim();
}
