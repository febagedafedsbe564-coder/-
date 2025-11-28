import { GoogleGenAI } from "@google/genai";
import { cleanBase64 } from "../utils/imageProcessing";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const model = 'gemini-2.5-flash-image';

/**
 * A helper function to call the Gemini API and extract the resulting image data.
 * @param prompt The text prompt for the model.
 * @param base64Data The base64 image data.
 * @returns The base64 data URL of the generated image.
 */
const callGeminiForImage = async (prompt: string, base64Data: string): Promise<string> => {
  const mimeType = base64Data.substring(5, base64Data.indexOf(';'));
  const cleanedBase64 = cleanBase64(base64Data);

  const response = await ai.models.generateContent({
    model: model,
    contents: {
      parts: [
        { text: prompt },
        {
          inlineData: {
            mimeType: mimeType,
            data: cleanedBase64,
          },
        },
      ],
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts ?? []) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }

  throw new Error("AI did not return an image. Please try a different photo.");
};

/**
 * Stage 1: Crops the original image to focus only on the graphic.
 */
export const cropToGraphic = async (base64Data: string): Promise<string> => {
  const prompt = `You are an expert at graphic design preprocessing. Your task is to analyze this image of a T-shirt and output a new image that is a tight crop of only the graphic design printed on the shirt. Do not include any of the shirt fabric outside the graphic's boundary. Ignore wrinkles and shadows.`;
  return callGeminiForImage(prompt, base64Data);
};

/**
 * Stage 2: Extracts the pattern from the cropped image with a transparent background.
 */
export const extractPattern = async (base64Data: string): Promise<string> => {
  const prompt = `You are a precision image editor. Given this cropped image of a T-shirt graphic, perfectly extract the graphic from its background. The output image MUST have a fully transparent background. Only the graphic itself should be visible. Output a high-quality PNG.`;
  return callGeminiForImage(prompt, base64Data);
};

/**
 * Stage 3: Upscales the extracted pattern to a higher resolution.
 */
export const upscaleImage = async (base64Data: string): Promise<string> => {
  const prompt = `You are an AI image enhancement specialist. Upscale this image of a graphic design to double its resolution, sharpening details and improving overall clarity. Maintain the original art style and preserve the transparency of the background. The output should be a high-quality PNG.`;
  return callGeminiForImage(prompt, base64Data);
};
