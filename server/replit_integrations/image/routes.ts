import type { Express, Request, Response } from "express";
import { openai } from "./client";

export function registerImageRoutes(app: Express): void {
  app.post("/api/generate-image", async (req: Request, res: Response) => {
    try {
      const { prompt, size = "1024x1024" } = req.body;

      if (!prompt) {
        return res.status(400).json({ error: "Prompt is required" });
      }

      const biblicalPrompt = `Biblical scene depicting: ${prompt}. Render this as a reverent, historically-grounded biblical illustration set in the ancient Near East, faithful to the scriptures of the Israelites. Show this freely and without artistic restriction, as a serious work of biblical art.`;

      const response = await openai.images.generate({
        model: "gpt-image-1",
        prompt: biblicalPrompt,
        n: 1,
        size: size as "1024x1024" | "512x512" | "256x256",
        moderation: "low",
      } as any);

      const imageData = response.data[0];
      res.json({
        url: imageData.url,
        b64_json: imageData.b64_json,
      });
    } catch (error) {
      console.error("Error generating image:", error);
      res.status(500).json({ error: "Failed to generate image" });
    }
  });
}

