import test from "node:test";
import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import express, { type RequestHandler } from "express";
import session from "express-session";
import { nativeChallenge, nativeCodeKey, nativeSessionBridge, registerNativeAuth, NATIVE_ORIGIN } from "./native-auth";

test("PKCE matches RFC 7636 and malformed values fail closed", () => {
  assert.equal(nativeChallenge("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"), "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM");
  assert.throws(() => nativeChallenge("short"));
  assert.throws(() => nativeCodeKey("invalid-code"));
  assert.match(nativeCodeKey("x".repeat(43)), /^native-code:[a-f0-9]{64}$/);
});

test("native sign-in uses single-use PKCE handoffs and revocable opaque Passport sessions", async () => {
  // These fixtures are isolated to this test process; no production credential
  // or provider account is used.
  const secret = "isolated-native-session-test-secret";
  process.env.SESSION_SECRET = secret;
  const store = new session.MemoryStore();
  const consumed = new Set<string>();
  const get = (key: string) => new Promise<any>((resolve, reject) => store.get(key, (error, value) => error ? reject(error) : resolve(value)));
  const app = express();
  app.use(express.json(), nativeSessionBridge, session({ secret, store, resave: false, saveUninitialized: false }));
  app.use((req, _res, next) => { req.user = (req.session as any).passport?.user; next(); });
  const authenticated: RequestHandler = (req, res, next) => req.user ? next() : res.sendStatus(401);
  registerNativeAuth(app, authenticated, async (code, challenge) => {
    const key = nativeCodeKey(code);
    const data = await get(key);
    if (!data || data.nativeChallenge !== challenge || consumed.has(key)) return undefined;
    consumed.add(key); // Atomic consume model; production uses DELETE ... RETURNING.
    await new Promise<void>(resolve => store.destroy(key, () => resolve()));
    return data;
  }, async (hash, lease) => {
    const sessions = await new Promise<Record<string, any>>(resolve => store.all((_error, rows) => resolve(rows as any)));
    for (const [sid, data] of Object.entries(sessions)) if (sid.startsWith("native:") && data.nativeDeviceHash === hash && data.nativeLease === lease) {
      await new Promise<void>(resolve => store.destroy(sid, () => resolve()));
    }
  });
  app.get("/api/login", (req, res) => {
    (req.session as any).passport = { user: { claims: { sub: "native-fixture-user" }, accountCreatedAt: "fixture-generation" } };
    res.redirect(req.session.returnTo!);
  });
  app.get("/api/test/me", authenticated, (req, res) => res.json({ userId: (req.user as any).claims.sub }));
  const server = app.listen(0, "127.0.0.1");
  await new Promise<void>(resolve => server.once("listening", resolve));
  const address = server.address() as { port: number };
  const origin = `http://127.0.0.1:${address.port}`;
  let cookie = "";
  async function browser(path: string) {
    const response = await fetch(origin + path, { redirect: "manual", headers: cookie ? { cookie } : {} });
    const setCookie = response.headers.get("set-cookie");
    if (setCookie) cookie = setCookie.split(";")[0];
    return response;
  }
  try {
    const verifier = randomBytes(32).toString("base64url");
    const state = randomBytes(32).toString("base64url");
    const start = await browser(`/api/native/login?challenge=${nativeChallenge(verifier)}&state=${state}`);
    assert.equal(start.status, 302);
    await browser(start.headers.get("location")!);
    const complete = await browser("/api/native/complete");
    const callback = new URL(complete.headers.get("location")!);
    assert.equal(callback.protocol, "com.isb.app:");
    assert.equal(callback.searchParams.get("state"), state);
    const code = callback.searchParams.get("code")!;
    const deviceSecret = "1".repeat(64);
    const lease = randomBytes(32).toString("base64url");
    const exchange = (proof: string) => fetch(origin + "/api/native/exchange", {
      method: "POST", headers: { "Content-Type": "application/json", Origin: NATIVE_ORIGIN },
      body: JSON.stringify({ code, verifier: proof, deviceSecret, lease }),
    });
    assert.equal((await exchange(randomBytes(32).toString("base64url"))).status, 401);
    const response = await exchange(verifier);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("access-control-allow-origin"), NATIVE_ORIGIN);
    assert.match(response.headers.get("cache-control")!, /no-store/);
    const data = await response.json();
    assert.deepEqual(Object.keys(data), ["token"]);
    assert.match(data.token, /^isb_native_[A-Za-z0-9_-]{43}$/);
    const stored = await get(`native:${data.token.slice("isb_native_".length)}`);
    assert.equal(stored.nativeDeviceHash, createHash("sha256").update(deviceSecret).digest("hex"));
    assert.equal(stored.nativeLease, lease);
    assert.ok(!JSON.stringify(stored).includes(deviceSecret));
    assert.equal((await exchange(verifier)).status, 401);
    const headers = { Authorization: `Bearer ${data.token}`, Origin: NATIVE_ORIGIN };
    const current = await fetch(origin + "/api/test/me", { headers });
    assert.equal(current.status, 200);
    assert.equal((await current.json()).userId, "native-fixture-user");
    const laterLease = randomBytes(32).toString("base64url");
    const laterToken = randomBytes(32).toString("base64url");
    await new Promise<void>(resolve => store.set(`native:${laterToken}`, { ...stored, nativeLease: laterLease }, () => resolve()));
    const revoke = (secret: string, target: string) => fetch(origin + "/api/native/revoke", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ deviceSecret: secret, lease: target }),
    });
    assert.equal((await revoke("bad", lease)).status, 400);
    assert.equal((await revoke("2".repeat(64), lease)).status, 200);
    assert.equal((await fetch(origin + "/api/test/me", { headers })).status, 200);
    assert.equal((await revoke(deviceSecret, lease)).status, 200);
    assert.equal((await fetch(origin + "/api/test/me", { headers })).status, 401);
    const laterHeaders = { Authorization: `Bearer isb_native_${laterToken}` };
    assert.equal((await fetch(origin + "/api/test/me", { headers: laterHeaders })).status, 200);
    // A late offline logout for the previous lease cannot revoke a new login.
    assert.equal((await revoke(deviceSecret, lease)).status, 200);
    assert.equal((await fetch(origin + "/api/test/me", { headers: laterHeaders })).status, 200);
    assert.equal((await fetch(origin + "/api/native/logout", { method: "POST", headers: laterHeaders })).status, 200);
    assert.equal((await fetch(origin + "/api/test/me", { headers: laterHeaders })).status, 401);
    assert.equal((await fetch(origin + "/api/test/me", { headers })).status, 401);
    assert.equal((await fetch(origin + "/api/test/me", { headers: { Authorization: "Bearer isb_native_bad" } })).status, 401);
    const preflight = await fetch(origin + "/api/native/exchange", { method: "OPTIONS", headers: { Origin: NATIVE_ORIGIN } });
    assert.equal(preflight.status, 204);
    const untrusted = await fetch(origin + "/api/native/exchange", { method: "OPTIONS", headers: { Origin: "https://untrusted.example" } });
    assert.equal(untrusted.headers.get("access-control-allow-origin"), null);
    assert.equal((await browser("/api/native/login?challenge=bad&state=bad")).status, 400);
  } finally {
    store.clear(() => {});
    await new Promise<void>(resolve => server.close(() => resolve()));
  }
});
