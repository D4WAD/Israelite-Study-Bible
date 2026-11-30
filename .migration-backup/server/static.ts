import express, { type Express } from "express";
import fs from "fs";
import path from "path";
import { isIndexableSeoPath, renderSeoHtml } from "./seo";

export function serveStatic(app: Express) {
  const distPath = path.resolve(__dirname, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`,
    );
  }

  app.get("/.well-known/apple-app-site-association", (_req, res) => {
    const filePath = path.resolve(distPath, ".well-known", "apple-app-site-association");
    if (fs.existsSync(filePath)) {
      res.setHeader("Content-Type", "application/json");
      res.sendFile(filePath);
    } else {
      res.status(404).end();
    }
  });

  app.use(express.static(distPath, { index: false }));

  app.use("/{*path}", async (req, res, next) => {
    try {
      const template = await fs.promises.readFile(
        path.resolve(distPath, "index.html"),
        "utf-8",
      );
      const page = renderSeoHtml(template, req.originalUrl);
      if (!isIndexableSeoPath(req.originalUrl)) {
        res.setHeader("X-Robots-Tag", "noindex, follow");
      }
      res.status(200).type("html").send(page);
    } catch (error) {
      next(error);
    }
  });
}
