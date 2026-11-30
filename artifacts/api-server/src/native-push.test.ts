import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import express from "express";
import { pool } from "./db";
import { registerNativePushRoutes } from "./native-push";
import { installationHash, nativeOwnerScope } from "./native-push-policy";

test("native device ownership, late unlink, stale session and account deletion fail safely", async () => {
  const suffix = randomUUID();
  const ids = ["a", "b", "c"].map(label => `native-push-fixture-${suffix}-${label}`);
  const actors = new Map<string, { id: string; generation: string; sid: string }>();
  const secret = randomBytes(32).toString("hex");
  const otherSecret = randomBytes(32).toString("hex");
  const token = `ExpoPushToken[fixture_${suffix.replace(/-/g, "")}]`;
  let server: ReturnType<express.Express["listen"]> | undefined;
  try {
    for (const id of ids) {
      const user = (await pool.query("INSERT INTO users(id) VALUES($1) RETURNING created_at", [id])).rows[0];
      const sid = `sess_${randomBytes(32).toString("base64url")}`;
      actors.set(id, { id, generation: user.created_at.toISOString(), sid });
    }
    const app = express();
    app.set("trust proxy", false);
    app.use(express.json());
    await registerNativePushRoutes(app, (req: any, res, next) => {
      const actor = actors.get(String(req.headers["x-fixture-user"]));
      if (!actor?.sid) return res.sendStatus(401);
      req.dbUser = { id: actor.id, createdAt: new Date(actor.generation) };
      // Test-only verified-session adapter; production uses Clerk middleware.
      req.auth = Object.assign(() => ({ userId: actor.id, sessionId: actor.sid, tokenType: "session_token", isAuthenticated: true }),
        { [Symbol.for("@clerk/express.auth")]: true });
      next();
    });
    server = app.listen(0, "127.0.0.1");
    await new Promise<void>(resolve => server!.once("listening", resolve));
    const origin = `http://127.0.0.1:${(server.address() as any).port}`;
    const call = (route: string, body: unknown, user?: string) => fetch(origin + "/api/native/push/" + route, {
      method: "POST", headers: { "Content-Type": "application/json", ...(user ? { "x-fixture-user": user, Authorization: "Bearer fixture-only" } : {}) },
      body: JSON.stringify(body),
    });
    const registration = { deviceSecret: secret, token, locale: "en" };
    assert.equal((await call("register", registration)).status, 401);
    assert.equal((await call("register", { ...registration, userId: ids[1] }, ids[0])).status, 400);
    assert.equal((await call("register", registration, ids[0])).status, 200);
    const firstScope = nativeOwnerScope(ids[0], actors.get(ids[0])!.generation);
    assert.equal((await call("register", registration, ids[1])).status, 200);
    assert.equal((await call("register", { ...registration, deviceSecret: otherSecret }, ids[2])).status, 409);
    // A delayed cleanup from the previous account cannot unlink this one.
    assert.equal((await call("forget", { deviceSecret: secret, ownerScope: firstScope })).status, 200);
    assert.equal((await (await call("status", { deviceSecret: secret }, ids[1])).json()).registered, true);
    assert.equal((await (await call("status", { deviceSecret: secret }, ids[0])).json()).registered, false);
    actors.get(ids[0])!.sid = "";
    assert.equal((await call("register", { ...registration, deviceSecret: otherSecret, token: token.replace("fixture", "other") }, ids[0])).status, 401);
    // The FK removes registration data when the owning app account is deleted.
    await pool.query("DELETE FROM users WHERE id=$1", [ids[1]]);
    assert.equal((await pool.query("SELECT 1 FROM native_push_devices WHERE installation_hash=$1", [installationHash(secret)])).rowCount, 0);
    const actor = actors.get(ids[2])!;
    actor.generation = "2000-01-01T00:00:00.000Z";
    assert.equal((await call("register", { ...registration, deviceSecret: otherSecret }, ids[2])).status, 401);
  } finally {
    if (server) await new Promise<void>(resolve => server!.close(() => resolve()));
    await pool.query("DELETE FROM native_push_devices WHERE user_id=ANY($1::varchar[])", [ids]);
    await pool.query("DELETE FROM sessions WHERE sid=ANY($1::varchar[])", [[...actors.values()].map(actor => actor.sid)]);
    await pool.query("DELETE FROM users WHERE id=ANY($1::varchar[])", [ids]);
    await pool.end();
  }
});
