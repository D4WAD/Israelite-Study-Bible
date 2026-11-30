import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes.ts";
import pinoHttp from "pino-http";
import { logger } from "./lib/logger";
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
import { clerkMiddleware } from "@clerk/express";
import { publishableKeyFromHost } from "@clerk/shared/keys";
import { CLERK_PROXY_PATH, clerkProxyMiddleware, getClerkProxyHost } from "./middlewares/clerkProxyMiddleware";
import { ensureClerkDeletionQueue, resolveClerkAccount, processClerkAccountCleanup } from "./clerk-auth";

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
        scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", "https://*.clerk.accounts.dev", "https://*.clerk.com", "https://challenges.cloudflare.com"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
        imgSrc: ["'self'", "data:", "blob:", "https:"],
        mediaSrc: ["'self'", "blob:", "https://usa19.fastcast4u.com", "https://*.fastcast4u.com"],
        connectSrc: ["'self'", "https://*.clerk.accounts.dev", "https://*.clerk.com", "https://challenges.cloudflare.com", "https://bolls.life", "https://ipapi.co", "https://usa19.fastcast4u.com", "https://*.fastcast4u.com", "wss:", "ws:"],
        frameSrc: ["'self'", "https://*.clerk.accounts.dev", "https://*.clerk.com", "https://challenges.cloudflare.com"],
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
app.use("/api/auth", authLimiter);

// Structured request logging and the streaming auth proxy precede body parsing.
app.use(pinoHttp({
  logger,
  serializers: {
    req: req => ({ id: req.id, method: req.method, url: req.url?.split("?")[0] }),
    res: res => ({ statusCode: res.statusCode }),
  },
}));
app.use(CLERK_PROXY_PATH, clerkProxyMiddleware());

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
  logger.info({ source }, message);
}

// Preserve the existing application while keeping OAuth codes, tokens and
// private response bodies out of the workspace's structured request logs.
app.use(
  clerkMiddleware((req) => ({
    publishableKey: publishableKeyFromHost(
      getClerkProxyHost(req) ?? "",
      process.env.CLERK_PUBLISHABLE_KEY,
    ),
  })),
);
app.use(resolveClerkAccount);
app.get("/api/healthz", (_req, res) => res.json({ status: "ok" }));

(async () => {
  await ensureClerkDeletionQueue();
  await registerRoutes(httpServer, app);
  void processClerkAccountCleanup();
  const clerkCleanupTimer = setInterval(() => void processClerkAccountCleanup(), 60_000);
  clerkCleanupTimer.unref();

  app.use((err: any, _req: Request, res: Response, next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    console.error("Internal Server Error:", err);

    if (res.headersSent) {
      return next(err);
    }

    return res.status(status).json({ message });
  });

  // The website now has its own managed Vite artifact. This service retains
  // the full original API paths and is reached through the shared proxy.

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
