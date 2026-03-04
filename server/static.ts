import express, { type Express } from "express";
import fs from "fs";
import path from "path";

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

  app.use(express.static(distPath));

  app.use("/{*path}", (_req, res) => {
    res.sendFile(path.resolve(distPath, "index.html"));
  });
}
