import { Router, type Request, type Response } from 'express';
import type {
  CreativeDirection,
  RegenerationMode,
} from '../../src/types/inspira';
import { buildDynamicPosterPrompt } from '../../src/utils/promptBuilder';
import {
  isValidAspectRatio,
  isValidImageModel,
  isValidResolution,
  isValidVisualStyle,
  validateCreativeDirection,
  validatePosterContent,
} from '../../src/utils/validation';
import { DEFAULT_IMAGE_MODEL, getServerCapabilities } from '../config/models';
import { createRateLimiter } from '../middleware/rateLimit';
import {
  ImageValidationError,
  validateUploadedPhotoDataUrl,
} from '../middleware/validation';
import { GeminiServiceError } from '../services/geminiClient';
import { generatePersonalizedPosterImage } from '../services/imageGenService';
import {
  analyzeThemeAndGenerateContent,
  generateCreativeDirectionOnly,
} from '../services/themeContentService';

const router = Router();

const aiRateLimiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 20,
});

function sanitizeOptionalText(val: unknown, maxLen = 600): string | undefined {
  if (typeof val !== 'string') return undefined;
  const trimmed = val.trim().slice(0, maxLen);
  return trimmed.length > 0 ? trimmed : undefined;
}

function handleRouteError(res: Response, err: unknown): void {
  if (err instanceof ImageValidationError) {
    res.status(err.statusCode).json({
      errorCode: err.errorCode,
      message: err.message,
      retryable: false,
    });
    return;
  }
  if (err instanceof GeminiServiceError) {
    res.status(err.statusCode).json({
      errorCode: err.errorCode,
      message: err.message,
      retryable: err.retryable,
    });
    return;
  }
  const message =
    err instanceof Error
      ? err.message
      : 'Terjadi kesalahan yang tidak terduga pada server.';
  res.status(400).json({
    errorCode: 'BAD_REQUEST',
    message,
    retryable: false,
  });
}

/**
 * GET /api/inspira/capabilities
 * Returns verified model registry, supported parameters, and configuration status
 * without ever exposing API keys or secrets.
 */
router.get('/capabilities', (_req: Request, res: Response) => {
  res.json(getServerCapabilities());
});

/**
 * POST /api/inspira/analyze-and-generate
 * Dynamically understands any user-defined theme, generates Indonesian motivational copy,
 * and creates a tailored AI Creative Direction.
 */
router.post(
  '/analyze-and-generate',
  aiRateLimiter,
  async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const theme = sanitizeOptionalText(body.theme, 200);
      if (!theme || theme.length < 2) {
        res.status(400).json({
          errorCode: 'INVALID_THEME',
          message:
            'Tuliskan tema poster Anda terlebih dahulu (minimal 2 karakter).',
          retryable: false,
        });
        return;
      }

      const visualStyle = isValidVisualStyle(body.visualStyle)
        ? body.visualStyle
        : 'Luxury Executive';
      const aspectRatio = isValidAspectRatio(body.aspectRatio)
        ? body.aspectRatio
        : '4:3';

      const result = await analyzeThemeAndGenerateContent({
        themeInput: {
          theme,
          themeDescription: sanitizeOptionalText(body.themeDescription, 600),
          personalObjective: sanitizeOptionalText(body.personalObjective, 400),
          targetAudience: sanitizeOptionalText(body.targetAudience, 200),
          customMessage: sanitizeOptionalText(body.customMessage, 400),
          visualMoodPreference: sanitizeOptionalText(
            body.visualMoodPreference,
            300,
          ),
        },
        visualStyle,
        customVisualDescription: sanitizeOptionalText(
          body.customVisualDescription,
          500,
        ),
        aspectRatio,
      });

      res.json(result);
    } catch (err) {
      handleRouteError(res, err);
    }
  },
);

/**
 * POST /api/inspira/generate-poster
 * Validates user photograph (including magic bytes), builds dynamic 13-part prompt,
 * sends actual photo reference + prompt to Gemini image generation model, and returns poster.
 */
router.post(
  '/generate-poster',
  aiRateLimiter,
  async (req: Request, res: Response) => {
    const startedAt = Date.now();
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;

      // 1. Validate personal photograph (never log photo payload!)
      const userPhotoObj = body.userPhoto as
        | { dataUrl?: unknown }
        | undefined;
      const validatedPhoto = validateUploadedPhotoDataUrl(
        userPhotoObj?.dataUrl,
      );

      // 2. Validate free-form theme
      const theme = sanitizeOptionalText(body.theme, 200);
      if (!theme || theme.length < 2) {
        res.status(400).json({
          errorCode: 'INVALID_THEME',
          message: 'Tema poster wajib diisi.',
          retryable: false,
        });
        return;
      }

      // 3. Validate approved poster content
      const approvedContent = validatePosterContent(body.approvedContent);

      // 4. Validate visual style, aspect ratio, model, resolution
      const visualStyle = isValidVisualStyle(body.visualStyle)
        ? body.visualStyle
        : 'Luxury Executive';
      const aspectRatio = isValidAspectRatio(body.aspectRatio)
        ? body.aspectRatio
        : '4:3';
      const imageModel = isValidImageModel(body.imageModel)
        ? body.imageModel
        : DEFAULT_IMAGE_MODEL;
      const resolution = isValidResolution(body.resolution)
        ? body.resolution
        : '2K';

      const validRegenModes: RegenerationMode[] = [
        'default',
        'different-composition',
        'different-style',
        'different-background',
        'different-interpretation',
      ];
      const regenerationMode: RegenerationMode =
        typeof body.regenerationMode === 'string' &&
        (validRegenModes as string[]).includes(body.regenerationMode)
          ? (body.regenerationMode as RegenerationMode)
          : 'default';

      const themeDescription = sanitizeOptionalText(body.themeDescription, 600);
      const personalObjective = sanitizeOptionalText(
        body.personalObjective,
        400,
      );
      const targetAudience = sanitizeOptionalText(body.targetAudience, 200);
      const customMessage = sanitizeOptionalText(body.customMessage, 400);
      const visualMoodPreference = sanitizeOptionalText(
        body.visualMoodPreference,
        300,
      );
      const customVisualDescription = sanitizeOptionalText(
        body.customVisualDescription,
        500,
      );
      const customPromptOverride = sanitizeOptionalText(
        body.customPromptOverride,
        6000,
      );

      // 5. Ensure we have a valid CreativeDirection (use provided or generate dynamically for custom-content Mode B)
      let creativeDirection: CreativeDirection;
      if (body.creativeDirection) {
        try {
          creativeDirection = validateCreativeDirection(body.creativeDirection);
        } catch {
          creativeDirection = await generateCreativeDirectionOnly({
            themeInput: {
              theme,
              themeDescription,
              personalObjective,
              targetAudience,
              customMessage,
              visualMoodPreference,
            },
            approvedContent,
            visualStyle,
            customVisualDescription,
            aspectRatio,
          });
        }
      } else {
        creativeDirection = await generateCreativeDirectionOnly({
          themeInput: {
            theme,
            themeDescription,
            personalObjective,
            targetAudience,
            customMessage,
            visualMoodPreference,
          },
          approvedContent,
          visualStyle,
          customVisualDescription,
          aspectRatio,
        });
      }

      // 6. Construct dynamic 13-part prompt (or honor user's advanced custom override)
      const finalPrompt =
        customPromptOverride ||
        buildDynamicPosterPrompt({
          theme,
          themeDescription,
          personalObjective,
          targetAudience,
          customMessage,
          visualMoodPreference,
          approvedContent,
          creativeDirection,
          visualStyle,
          customVisualDescription,
          aspectRatio,
          regenerationMode,
        });

      // 7. Call Gemini image generation with actual uploaded photo reference
      const generated = await generatePersonalizedPosterImage({
        photoBase64: validatedPhoto.base64,
        photoMimeType: validatedPhoto.mimeType,
        prompt: finalPrompt,
        aspectRatio,
        imageModel,
        resolution,
      });

      res.json({
        imageDataUrl: generated.imageDataUrl,
        mimeType: generated.mimeType,
        imageModel: generated.modelUsed,
        aspectRatio,
        resolution,
        creativeDirection,
        finalPrompt,
        durationMs: Date.now() - startedAt,
      });
    } catch (err) {
      handleRouteError(res, err);
    }
  },
);

export default router;
