import type {
  AspectRatioOption,
  ImageModelId,
  ImageResolutionOption,
} from '../../src/types/inspira';
import { getModelInfo } from '../config/models';
import {
  classifyGeminiError,
  createGeminiClient,
  GeminiServiceError,
  withTransientRetry,
} from './geminiClient';

export interface GeneratePosterImageParams {
  photoBase64: string;
  photoMimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  prompt: string;
  aspectRatio: AspectRatioOption;
  imageModel: ImageModelId;
  resolution?: ImageResolutionOption;
}

export interface GeneratePosterImageOutput {
  imageDataUrl: string;
  mimeType: string;
  modelUsed: ImageModelId;
}

/**
 * Real server-side Gemini image generation service using the Interactions API.
 * Always passes the actual uploaded user photograph as a multimodal image input
 * and strictly respects the user's selected model without silently swapping it.
 */
export async function generatePersonalizedPosterImage(
  params: GeneratePosterImageParams,
): Promise<GeneratePosterImageOutput> {
  const modelInfo = getModelInfo(params.imageModel);
  if (!modelInfo) {
    throw new GeminiServiceError(
      `Model gambar "${params.imageModel}" tidak dikenali atau tidak didukung.`,
      {
        statusCode: 400,
        errorCode: 'UNSUPPORTED_MODEL',
        retryable: false,
      },
    );
  }

  if (!modelInfo.supportedAspectRatios.includes(params.aspectRatio)) {
    throw new GeminiServiceError(
      `Rasio aspek ${params.aspectRatio} tidak didukung oleh ${modelInfo.displayName}.`,
      {
        statusCode: 400,
        errorCode: 'UNSUPPORTED_ASPECT_RATIO',
        retryable: false,
      },
    );
  }

  const ai = createGeminiClient();

  // Build response_format strictly according to verified model capabilities
  const responseFormat: {
    type: 'image';
    aspect_ratio: string;
    image_size?: '1K' | '2K' | '4K';
  } = {
    type: 'image',
    aspect_ratio: params.aspectRatio,
  };

  if (
    modelInfo.supportsImageSizeParam &&
    params.resolution &&
    modelInfo.supportedResolutions.includes(params.resolution)
  ) {
    responseFormat.image_size = params.resolution;
  }

  try {
    const interaction = await withTransientRetry(
      () =>
        ai.interactions.create({
          model: params.imageModel,
          input: [
            {
              type: 'image',
              mime_type: params.photoMimeType,
              data: params.photoBase64,
            },
            {
              type: 'text',
              text: params.prompt,
            },
          ],
          response_format: responseFormat,
          store: false, // Never retain personal user photographs server-side
        }),
      2,
    );

    let imageData: string | undefined;
    let imageMimeType = 'image/png';

    if (interaction.output_image?.data) {
      imageData = interaction.output_image.data;
      imageMimeType = interaction.output_image.mime_type || 'image/png';
    } else if (Array.isArray(interaction.steps)) {
      for (const step of interaction.steps) {
        if (step.type === 'model_output' && Array.isArray(step.content)) {
          for (const block of step.content) {
            if (block.type === 'image' && block.data) {
              imageData = block.data;
              imageMimeType = block.mime_type || 'image/png';
            }
          }
        }
      }
    }

    if (!imageData) {
      throw new GeminiServiceError(
        `Model ${modelInfo.displayName} selesai memproses namun tidak menghasilkan gambar poster. Silakan coba regenerasi atau sesuaikan deskripsi visual Anda.`,
        {
          statusCode: 502,
          errorCode: 'EMPTY_IMAGE_RESPONSE',
          retryable: true,
        },
      );
    }

    return {
      imageDataUrl: `data:${imageMimeType};base64,${imageData}`,
      mimeType: imageMimeType,
      modelUsed: params.imageModel,
    };
  } catch (err) {
    throw classifyGeminiError(
      err,
      `menghasilkan poster dengan ${modelInfo.displayName}`,
    );
  }
}
