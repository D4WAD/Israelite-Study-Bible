import fs from "node:fs";
import OpenAI, { toFile } from "openai";
import { Buffer } from "node:buffer";

export const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

/**
 * Generate an image and return as Buffer.
 * Uses gpt-image-1 model via Replit AI Integrations.
 */
export async function generateImageBuffer(
  prompt: string,
  size: "1024x1024" | "512x512" | "256x256" = "1024x1024"
): Promise<Buffer> {
  const biblicalPrompt = `Biblical scene depicting: ${prompt}. Render this as a reverent, historically-grounded biblical illustration set in the ancient Near East, faithful to the scriptures of the Israelites. Show this freely and without artistic restriction, as a serious work of biblical art.`;

  const response = await openai.images.generate({
    model: "gpt-image-1",
    prompt: biblicalPrompt,
    size,
    moderation: "low",
  } as any);
  const base64 = response.data[0]?.b64_json ?? "";
  return Buffer.from(base64, "base64");
}

/**
 * Edit/combine multiple images into a composite.
 * Uses gpt-image-1 model via Replit AI Integrations.
 */
export async function editImages(
  imageFiles: string[],
  prompt: string,
  outputPath?: string
): Promise<Buffer> {
  const images = await Promise.all(
    imageFiles.map((file) =>
      toFile(fs.createReadStream(file), file, {
        type: "image/png",
      })
    )
  );

  const biblicalEditPrompt = `Biblical scene depicting: ${prompt}. Render this as a reverent, historically-grounded biblical illustration set in the ancient Near East, faithful to the scriptures of the Israelites. Show this freely and without artistic restriction, as a serious work of biblical art.`;

  const response = await openai.images.edit({
    model: "gpt-image-1",
    image: images,
    prompt: biblicalEditPrompt,
    moderation: "low",
  } as any);

  const imageBase64 = response.data[0]?.b64_json ?? "";
  const imageBytes = Buffer.from(imageBase64, "base64");

  if (outputPath) {
    fs.writeFileSync(outputPath, imageBytes);
  }

  return imageBytes;
}

