import { after, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import express from "express";
import { pool } from "./db";
import { accountLeasePool, installAccountRouteTracking } from "./account-lifecycle";
import { applicationIdentity, createClerkAccountResolver, ensureClerkDeletionQueue, requireAuth } from "./clerk-auth";
import { registerAuthRoutes } from "./replit_integrations/auth/routes";

after(async () => { await accountLeasePool.end(); await pool.end(); });

test("migrated identity uses externalId claim, while new identity uses Clerk ID", () => {
  assert.equal(applicationIdentity({ userId: "user_clerk", sessionClaims: { userId: "legacy-id" } }), "legacy-id");
  assert.equal(applicationIdentity({ userId: "user_new", sessionClaims: {} }), "user_new");
  assert.equal(applicationIdentity({ userId: null, sessionClaims: null }), null);
});

test("JIT preserves legacy ownership and roles, never writes identity fields, and rejects deleted JWTs", async () => {
  await ensureClerkDeletionQueue();
  const suffix = randomUUID();
  const legacy = `clerk-bridge-legacy-${suffix}`;
  const fresh = `user_clerk_fixture_${suffix}`;
  const removed = `user_removed_fixture_${suffix}`;
  const actors: Record<string, { userId: string; sessionClaims: Record<string, string> }> = {
    legacy: { userId: `user_provider_${suffix}`, sessionClaims: { userId: legacy, firstName: "New identity", email: "ignored@example.com" } },
    fresh: { userId: fresh, sessionClaims: { userId: fresh, email: "ignored@example.com", firstName: "Not persisted" } },
    removed: { userId: removed, sessionClaims: { userId: `removed-local-${suffix}` } },
  };
  const app = express();
  app.use(express.json());
  installAccountRouteTracking(app);
  // Fixture-only adapter. Real requests MUST pass cryptographic Clerk middleware.
  app.use((req: any, _res, next) => {
    const actor = actors[String(req.headers["x-fixture"])];
    req.auth = Object.assign(() => ({ ...actor, userId: actor?.userId ?? null,
      tokenType: "session_token", sessionId: actor ? "sess_fixture" : null, isAuthenticated: !!actor }),
      { [Symbol.for("@clerk/express.auth")]: true });
    next();
  });
  let notices = 0;
  app.use(createClerkAccountResolver(async () => { notices++; }));
  app.get("/private", requireAuth, (req, res) => res.json(req.dbUser));
  app.get("/public", (_req, res) => res.json({ ok: true }));
  registerAuthRoutes(app, () => {});
  const server = app.listen(0, "127.0.0.1");
  await new Promise<void>(resolve => server.once("listening", resolve));
  const origin = `http://127.0.0.1:${(server.address() as any).port}`;
  const call = (path: string, actor?: string) => fetch(origin + path, { headers: actor ? { "x-fixture": actor } : {} });
  try {
    await pool.query("INSERT INTO users(id,is_admin,is_premium,first_name) VALUES($1,true,true,'Preserved legacy name')", [legacy]);
    await pool.query("INSERT INTO clerk_account_cleanup(clerk_user_id) VALUES($1)", [removed]);
    assert.equal((await call("/public")).status, 200);
    assert.equal((await call("/private")).status, 401);
    const first = await call("/private", "legacy");
    assert.equal(first.status, 200);
    const account: any = await first.json();
    assert.equal(account.id, legacy);
    assert.equal(account.isAdmin, true);
    assert.equal(account.isPremium, true);
    assert.equal(account.firstName, "Preserved legacy name");
    assert.equal((await pool.query("SELECT 1 FROM users WHERE id=$1", [actors.legacy.userId])).rowCount, 0);
    const created: any = await (await call("/private", "fresh")).json();
    assert.equal(created.id, fresh);
    assert.equal(created.isAdmin, false);
    assert.equal(created.isPremium, false);
    assert.equal(created.email, null);
    assert.equal(created.firstName, null);
    const results = await Promise.all(Array.from({ length: 4 }, () => call("/private", "fresh")));
    assert.ok(results.every(result => result.status === 200));
    assert.equal(notices, 1, "only first provisioning notifies; fixtures never send real notifications");
    assert.equal((await pool.query("SELECT 1 FROM users WHERE id=$1", [fresh])).rowCount, 1);
    const changeTimeout = (actor: string | undefined, id: string, durationMinutes: unknown) =>
      fetch(`${origin}/api/admin/users/${id}/timeout`, { method: "PATCH",
        headers: { "Content-Type": "application/json", ...(actor ? { "x-fixture": actor } : {}) },
        body: JSON.stringify({ durationMinutes }) });
    assert.equal((await changeTimeout(undefined, fresh, 60)).status, 401);
    assert.equal((await changeTimeout("fresh", legacy, 60)).status, 403);
    assert.equal((await changeTimeout("legacy", legacy, 60)).status, 400);
    assert.equal((await changeTimeout("legacy", fresh, -1)).status, 400);
    assert.equal((await changeTimeout("legacy", fresh, 0.5)).status, 400);
    assert.equal((await changeTimeout("legacy", fresh, "60")).status, 400);
    assert.equal((await changeTimeout("legacy", "missing-user-fixture", 60)).status, 404);
    const restricted = await changeTimeout("legacy", fresh, 60);
    assert.equal(restricted.status, 200);
    const until = ((await restricted.json()) as { timeoutUntil: string }).timeoutUntil;
    assert.ok(Date.parse(until) > Date.now() + 59 * 60 * 1000);
    const denied = await call("/private", "fresh");
    assert.equal(denied.status, 403, "an already-issued token cannot bypass a timeout");
    assert.equal(((await denied.json()) as { code: string }).code, "ACCOUNT_TIMEOUT");
    assert.equal((await call("/public")).status, 200, "anonymous reading is unaffected");
    assert.equal((await changeTimeout("legacy", fresh, 0)).status, 200);
    assert.equal((await call("/private", "fresh")).status, 200, "admin can restore access immediately");
    await pool.query("UPDATE users SET timeout_until=now()-interval '1 minute' WHERE id=$1", [fresh]);
    assert.equal((await call("/private", "fresh")).status, 200, "timeout expires without a scheduled job");
    await pool.query("UPDATE users SET timeout_until=now()+interval '1 hour',is_admin=true WHERE id=$1", [fresh]);
    assert.equal((await changeTimeout("legacy", fresh, 60)).status, 403, "another administrator is protected");
    assert.equal((await call("/private", "fresh")).status, 200, "administrators cannot be locked out");
    assert.equal((await call("/private", "removed")).status, 401);
    assert.equal((await pool.query("SELECT 1 FROM users WHERE id=$1", [actors.removed.sessionClaims.userId])).rowCount, 0);
  } finally {
    await new Promise<void>(resolve => server.close(() => resolve()));
    await pool.query("DELETE FROM users WHERE id=ANY($1::varchar[])", [[legacy, fresh, actors.legacy.userId, actors.removed.sessionClaims.userId]]);
    await pool.query("DELETE FROM clerk_account_cleanup WHERE clerk_user_id=$1", [removed]);
  }
});
