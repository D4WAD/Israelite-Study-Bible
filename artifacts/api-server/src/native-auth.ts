import { createHash, createHmac, randomBytes } from "node:crypto";
import type { Express, RequestHandler } from "express";
import rateLimit from "express-rate-limit";
import { pool } from "./db";

const WEEK = 7 * 24 * 60 * 60 * 1000;
const CODE_TTL = 2 * 60 * 1000;
const opaque = /^[A-Za-z0-9_-]{43}$/;
export const NATIVE_ORIGIN = "capacitor://localhost";

declare module "express-session" {
  interface SessionData {
    nativeAuth?: { challenge: string; state: string; expires: number };
    returnTo?: string;
  }
}

export function nativeChallenge(verifier: string) {
  if (!opaque.test(verifier)) throw new Error("Invalid PKCE verifier");
  return createHash("sha256").update(verifier).digest("base64url");
}

export function nativeCodeKey(code: string) {
  if (!opaque.test(code)) throw new Error("Invalid authorization code");
  return `native-code:${createHash("sha256").update(code).digest("hex")}`;
}

// Keep the existing Passport/session format and its account-generation checks.
// Only opaque session handles cross the native bridge; OIDC tokens stay here.
export const nativeSessionBridge: RequestHandler = (req, res, next) => {
  if (!req.path.startsWith("/api/")) return next();
  if (req.headers.origin === NATIVE_ORIGIN) {
    res.set("Access-Control-Allow-Origin", NATIVE_ORIGIN);
    res.vary("Origin");
    res.set("Access-Control-Allow-Methods", "GET,POST,PATCH,PUT,DELETE,OPTIONS");
    res.set("Access-Control-Allow-Headers", "Authorization,Content-Type");
    if (req.method === "OPTIONS") return res.sendStatus(204);
  }
  const authorization = req.headers.authorization;
  if (authorization?.startsWith("Bearer isb_native_")) {
    const token = authorization.slice("Bearer isb_native_".length);
    if (!opaque.test(token)) return res.status(401).json({ message: "Invalid native session" });
    const secret = process.env.SESSION_SECRET;
    if (!secret) return next(new Error("Session configuration is missing"));
    const sid = `native:${token}`;
    const signature = createHmac("sha256", secret).update(sid).digest("base64").replace(/=+$/, "");
    req.headers.cookie = `connect.sid=${encodeURIComponent(`s:${sid}.${signature}`)}`;
  }
  next();
};

export async function consumeNativeCode(code: string, challenge: string) {
  const result = await pool.query(`DELETE FROM sessions
    WHERE sid=$1 AND expire>now() AND sess->>'nativeChallenge'=$2 RETURNING sess`,
    [nativeCodeKey(code), challenge]);
  return result.rows[0]?.sess;
}
export async function revokeNativeLease(hash: string, lease: string) {
  await pool.query(`DELETE FROM sessions WHERE sid LIKE 'native:%'
    AND sess->>'nativeDeviceHash'=$1 AND sess->>'nativeLease'=$2`, [hash, lease]);
}

export function registerNativeAuth(
  app: Express, authenticated: RequestHandler,
  consume = consumeNativeCode,
  revoke = revokeNativeLease,
) {
  const limit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false });

  app.get("/api/native/login", limit, (req, res, next) => {
    const { challenge, state } = req.query;
    if (typeof challenge !== "string" || !opaque.test(challenge) ||
        typeof state !== "string" || !opaque.test(state)) {
      return res.status(400).json({ message: "Invalid native sign-in request" });
    }
    req.session.nativeAuth = { challenge, state, expires: Date.now() + 10 * 60 * 1000 };
    req.session.returnTo = "/api/native/complete";
    req.session.save(error => error ? next(error) : res.redirect("/api/login"));
  });

  app.get("/api/native/complete", authenticated, async (req, res, next) => {
    try {
      const pending = req.session.nativeAuth;
      delete req.session.nativeAuth;
      if (!pending || pending.expires < Date.now()) {
        return res.status(400).send("This sign-in link expired. Return to the app and sign in again.");
      }
      const code = randomBytes(32).toString("base64url");
      const handoff = {
        cookie: { originalMaxAge: CODE_TTL, expires: new Date(Date.now() + CODE_TTL), httpOnly: true, secure: true },
        passport: { user: req.user },
        nativeChallenge: pending.challenge,
      };
      // The existing protected store holds an account lease and rejects stale
      // generations. Account deletion also removes this handoff session.
      await new Promise<void>((resolve, reject) => req.sessionStore.set(nativeCodeKey(code), handoff as any,
        error => error ? reject(error) : resolve()));
      res.set("Cache-Control", "no-store");
      res.set("Referrer-Policy", "no-referrer");
      res.redirect(`com.isb.app://auth?code=${encodeURIComponent(code)}&state=${encodeURIComponent(pending.state)}`);
    } catch (error) { next(error); }
  });

  app.post("/api/native/exchange", limit, async (req, res, next) => {
    res.set("Cache-Control", "no-store");
    try {
      const { code, verifier, deviceSecret, lease } = req.body ?? {};
      if (typeof code !== "string" || !opaque.test(code) || typeof verifier !== "string" || !opaque.test(verifier)) {
        return res.status(400).json({ message: "Invalid native sign-in exchange" });
      }
      if ((deviceSecret !== undefined || lease !== undefined) &&
        (typeof deviceSecret !== "string" || !/^[a-f0-9]{64}$/.test(deviceSecret) || typeof lease !== "string" || !opaque.test(lease))) {
        return res.status(400).json({ message: "Invalid native device binding" });
      }
      // Wrong verifiers cannot consume a valid code; successful exchanges are
      // atomic and single-use across all deployment instances.
      const data = await consume(code, nativeChallenge(verifier));
      if (!data?.passport?.user?.claims?.sub) {
        return res.status(401).json({ message: "Sign-in expired or already used. Please sign in again." });
      }
      delete data.nativeChallenge;
      if (deviceSecret) {
        data.nativeDeviceHash = createHash("sha256").update(deviceSecret).digest("hex");
        data.nativeLease = lease;
      }
      data.cookie = { originalMaxAge: WEEK, expires: new Date(Date.now() + WEEK), httpOnly: true, secure: true };
      const token = randomBytes(32).toString("base64url");
      await new Promise<void>((resolve, reject) => req.sessionStore.set(`native:${token}`, data,
        error => error ? reject(error) : resolve()));
      res.json({ token: `isb_native_${token}` });
    } catch (error) { next(error); }
  });

  app.post("/api/native/revoke", limit, async (req, res, next) => {
    try {
      const { deviceSecret, lease } = req.body ?? {};
      if (typeof deviceSecret !== "string" || !/^[a-f0-9]{64}$/.test(deviceSecret) || typeof lease !== "string" || !opaque.test(lease)) {
        return res.status(400).json({ message: "Invalid device revocation proof." });
      }
      await revoke(createHash("sha256").update(deviceSecret).digest("hex"), lease);
      res.set("Cache-Control", "no-store").json({ revoked: true });
    } catch (error) { next(error); }
  });
  app.post("/api/native/logout", authenticated, (req, res, next) => {
    req.session.destroy(error => error ? next(error) : res.json({ success: true }));
  });
}
