import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { serveStatic } from "./static";
import { createServer } from "http";
import { applySacredNameReplacements } from "./sacred-names-migration";
import verseMyFixes from "./verse-my-fixes.json";
import { applyDiscipleNameReplacements } from "./disciples-names-migration";
import { fixApocryphaTestament } from "./apocrypha-migration";
import { populateOriginalText } from "./populate-original-text";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

import { enrichStrongsIfNeeded } from "./strongs-migration";
import { seedBookIntroductions } from "./seed-introductions";
import { seedHistoryEntries } from "./seed-history";
import { getCanonicalRedirect } from "./seo";

const app = express();
const httpServer = createServer(app);

declare module "http" {
  interface IncomingMessage {
    rawBody: unknown;
  }
}

app.use(
  helmet({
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
  })
);

app.set("trust proxy", 1);

app.use((req, res, next) => {
  if (process.env.NODE_ENV === "production" && (req.method === "GET" || req.method === "HEAD")) {
    const redirectUrl = getCanonicalRedirect(
      req.hostname,
      req.protocol,
      req.originalUrl,
    );
    if (redirectUrl) {
      return res.redirect(308, redirectUrl);
    }
  }
  next();
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many requests, please try again later." },
});
app.use("/api/", apiLimiter);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many login attempts, please try again later." },
});
app.use("/api/login", authLimiter);
app.use("/api/callback", authLimiter);
app.use("/api/auth", authLimiter);

app.use(
  express.json({
    limit: "5mb",
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  }),
);

app.use(express.urlencoded({ extended: false }));

export function log(message: string, source = "express") {
  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  console.log(`${formattedTime} [${source}] ${message}`);
}

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse && !path.startsWith("/api/native/") && !path.startsWith("/api/billing/")) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  await registerRoutes(httpServer, app);

  app.use((err: any, _req: Request, res: Response, next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    console.error("Internal Server Error:", err);

    if (res.headersSent) {
      return next(err);
    }

    return res.status(status).json({ message });
  });

  if (process.env.NODE_ENV === "production") {
    serveStatic(app);
  } else {
    const { setupVite } = await import("./vite");
    await setupVite(httpServer, app);
  }

  const port = parseInt(process.env.PORT || "5000", 10);
  httpServer.listen(
    {
      port,
      host: "0.0.0.0",
      reusePort: true,
    },
    () => {
      log(`serving on port ${port}`);

      (async () => {
        try {
          await applySacredNameReplacements();
          await applyDiscipleNameReplacements();
          await fixApocryphaTestament();
          await populateOriginalText();
          await enrichStrongsIfNeeded();
          await seedBookIntroductions();
          await seedHistoryEntries();

          // Fix any verses where Jerusalem was accidentally removed via live editing
          const { pool } = await import("./db");
          const jerFix = await pool.query(
            `UPDATE verses SET text = regexp_replace(text, 'came to  at the end', 'came to Jerusalem (Yarawasalam) at the end') WHERE id = 8701 AND text LIKE '%came to  at the end%'`
          );
          if (jerFix.rowCount && jerFix.rowCount > 0) {
            console.log("[fix] Restored 'Yarawasalam' in 2 Samuel 24:8");
          }

          // Fix bare Yarawasalam -> Jerusalem (Yarawasalam)
          const jerBare = await pool.query(
            `UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z(])Yarawasalam([^a-zA-Z)]|$)', E'\\1Jerusalem (Yarawasalam)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z(])Yarawasalam([^a-zA-Z)]|$)'`
          );
          if (jerBare.rowCount && jerBare.rowCount > 0) {
            console.log("[fix] Fixed bare Yarawasalam -> Jerusalem (Yarawasalam) in", jerBare.rowCount, "verses");
          }
          // Replace standalone Jerusalem -> Jerusalem (Yarawasalam)
          const jerReplace = await pool.query(
            `UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Jerusalem([^a-zA-Z(]|$)', E'\\1Jerusalem (Yarawasalam)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Jerusalem([^a-zA-Z(]|$)' AND text NOT LIKE '%Jerusalem (Yarawasalam)%'`
          );
          if (jerReplace.rowCount && jerReplace.rowCount > 0) {
            console.log("[fix] Replaced Jerusalem -> Jerusalem (Yarawasalam) in", jerReplace.rowCount, "verses");
          }

          // Replace standalone Zion -> Zion (Tazayawan) and fix any bare Tazayawan -> Zion (Tazayawan)
          const zionBare = await pool.query(
            `UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z(])Tazayawan([^a-zA-Z)]|$)', E'\\1Zion (Tazayawan)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z(])Tazayawan([^a-zA-Z)]|$)'`
          );
          if (zionBare.rowCount && zionBare.rowCount > 0) {
            console.log("[fix] Fixed bare Tazayawan -> Zion (Tazayawan) in", zionBare.rowCount, "verses");
          }
          const zionReplace = await pool.query(
            `UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Zion([^a-zA-Z(]|$)', E'\\1Zion (Tazayawan)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Zion([^a-zA-Z(]|$)' AND text NOT LIKE '%Zion (Tazayawan)%'`
          );
          if (zionReplace.rowCount && zionReplace.rowCount > 0) {
            console.log("[fix] Replaced Zion -> Zion (Tazayawan) in", zionReplace.rowCount, "verses");
          }
          // Replace Solomon -> Solomon (Shalamah)
          const solReplace = await pool.query(
            `UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Solomon([^a-zA-Z(]|$)', E'\\1Solomon (Shalamah)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Solomon([^a-zA-Z(]|$)' AND text NOT LIKE '%Solomon (Shalamah)%'`
          );
          if (solReplace.rowCount && solReplace.rowCount > 0) {
            console.log("[fix] Replaced Solomon -> Solomon (Shalamah) in", solReplace.rowCount, "verses");
          }
          // One-time repair: a bad global find-and-replace left a stray "my"
          // after sacred names (e.g. "God (Ahlahayam) my created") in ~4000
          // verses. verse-my-fixes.json maps verse id -> {bad, good}; each
          // update only applies when the row still exactly matches the
          // corrupted text, so later admin edits are never overwritten.
          try {
            const corruptionCond = `text LIKE '%(Ahlahayam) my%' OR text LIKE '%my (Yahawah)%' OR text LIKE '%my (God (Ahlahayam))%' OR text LIKE '%my (Ahlahayam)%'`;
            const probe = await pool.query(
              `SELECT 1 FROM verses WHERE ${corruptionCond} LIMIT 1`
            );
            if (probe.rowCount && probe.rowCount > 0) {
              const myFixes = verseMyFixes as { id: number; bad: string; good: string }[];
              let fixed = 0;
              for (let i = 0; i < myFixes.length; i += 500) {
                const batch = myFixes.slice(i, i + 500);
                const res = await pool.query(
                  `UPDATE verses AS v SET text = f.good
                   FROM unnest($1::int[], $2::text[], $3::text[]) AS f(id, bad, good)
                   WHERE v.id = f.id AND v.text = f.bad`,
                  [batch.map(b => b.id), batch.map(b => b.bad), batch.map(b => b.good)]
                );
                fixed += res.rowCount ?? 0;
              }
              const remaining = await pool.query(
                `SELECT COUNT(*)::int AS n FROM verses WHERE ${corruptionCond}`
              );
              console.log(
                "[fix] Removed stray 'my' after sacred names in", fixed,
                "verses;", remaining.rows[0]?.n ?? "?", "rows still match corruption patterns"
              );
            }
          } catch (err) {
            console.error("[fix] stray-my repair error:", err);
          }
          // Reclassify legacy broadcasts: prior to the privacy fix, admin
          // broadcasts were stored with type='admin_message' (the same type
          // used for private DMs). DMs always have title='Message from Admin',
          // so anything else with that type was a broadcast and is moved to
          // the new 'admin_broadcast' type so it no longer pollutes the
          // private messages inbox.
          const reclass = await pool.query(
            `UPDATE notifications SET type = 'admin_broadcast'
             WHERE type = 'admin_message' AND title <> 'Message from Admin'`
          );
          if (reclass.rowCount && reclass.rowCount > 0) {
            console.log("[migrations] Reclassified", reclass.rowCount, "legacy broadcasts to admin_broadcast");
          }
        } catch (err) {
          console.error("[migrations] Background migration error:", err);
        }
      })();
    },
  );
})();
