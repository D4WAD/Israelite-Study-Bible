import { readFile } from "node:fs/promises";
import path from "node:path";
import helmet from "helmet";
import type { Plugin } from "vite";
import { getCanonicalRedirect, isIndexableSeoPath, renderSeoHtml } from "@workspace/db/seo";

// The old Express server handled these concerns for HTML as well as the API.
// Keep them on the website now that it is served by its own artifact.
export function legacyWeb(): Plugin {
  const security = () => helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
        imgSrc: ["'self'", "data:", "blob:", "https:"],
        mediaSrc: ["'self'", "blob:", "https://usa19.fastcast4u.com", "https://*.fastcast4u.com"],
        connectSrc: ["'self'", "https://bolls.life", "https://ipapi.co", "https://usa19.fastcast4u.com", "https://*.fastcast4u.com", "wss:", "ws:"],
        frameSrc: ["'self'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        upgradeInsecureRequests: [],
      },
    },
    crossOriginEmbedderPolicy: false,
  });
  const publicDir = path.resolve(import.meta.dirname, "../dist/public");
  return {
    name: "preserve-isb-web-serving",
    transformIndexHtml: {
      order: "pre",
      handler: (html, context) => context.server ? renderSeoHtml(html, context.originalUrl ?? context.path) : html,
    },
    configureServer(server) {
      server.middlewares.use(security());
    },
    configurePreviewServer(server) {
      server.middlewares.use(security());
      server.middlewares.use(async (req, res, next) => {
        if (req.method !== "GET" && req.method !== "HEAD") return next();
        const requestUrl = req.url ?? "/";
        const pathname = new URL(requestUrl, "http://localhost").pathname;
        const host = String(req.headers["x-forwarded-host"] ?? req.headers.host ?? "").split(",")[0].trim().split(":")[0];
        const protocol = String(req.headers["x-forwarded-proto"] ?? ("encrypted" in req.socket && req.socket.encrypted ? "https" : "http")).split(",")[0].trim();
        const redirect = getCanonicalRedirect(host, protocol, requestUrl);
        if (redirect) {
          res.writeHead(308, { Location: redirect });
          res.end();
          return;
        }
        try {
          if (pathname === "/.well-known/apple-app-site-association") {
            const association = await readFile(path.join(publicDir, pathname));
            res.setHeader("Content-Type", "application/json");
            res.end(association);
            return;
          }
          if (path.extname(pathname) || pathname.startsWith("/api/")) return next();
          const template = await readFile(path.join(publicDir, "index.html"), "utf8");
          if (!isIndexableSeoPath(requestUrl)) res.setHeader("X-Robots-Tag", "noindex, follow");
          res.setHeader("Content-Type", "text/html; charset=utf-8");
          res.end(renderSeoHtml(template, requestUrl));
        } catch (error) {
          next(error);
        }
      });
    },
  };
}
