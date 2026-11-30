import type { Express, RequestHandler } from "express";
import rateLimit from "express-rate-limit";
import { pool } from "./db";
import { installationHash, nativeForget, nativeUnlink, nativeOwnerScope, nativeRegistration, safeNativeNotification } from "./native-push-policy";

let schema: Promise<void> | undefined;
function ensureSchema() {
  return schema ??= pool.query(`CREATE TABLE IF NOT EXISTS native_push_devices (
    installation_hash varchar(64) PRIMARY KEY,
    user_id varchar NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    account_generation varchar(40) NOT NULL,
    token text NOT NULL UNIQUE,
    locale varchar(2) NOT NULL DEFAULT 'en',
    last_ticket text,
    ticket_at timestamp,
    updated_at timestamp NOT NULL DEFAULT now()
  )`).then(() => {});
}
type Device = { installation_hash: string; user_id: string; account_generation: string; token: string; locale: string; created_at: Date; last_ticket?: string };
export async function nativeNotificationUserIds(): Promise<string[]> {
  await ensureSchema();
  const rows = (await pool.query(`SELECT DISTINCT user_id FROM native_push_devices`)).rows;
  return rows.map(row => row.user_id);
}
async function devices(userId: string, hash?: string): Promise<Device[]> {
  await ensureSchema();
  const rows: Device[] = (await pool.query(`SELECT d.*, u.created_at FROM native_push_devices d
    JOIN users u ON u.id=d.user_id WHERE d.user_id=$1 ${hash ? "AND d.installation_hash=$2" : ""}`,
    hash ? [userId, hash] : [userId])).rows;
  return rows.filter(row => row.created_at?.toISOString() === row.account_generation);
}
async function send(devices: Device[], payload: { url?: string; ttl?: number; tag?: string; title?: string; body?: string }) {
  const result = { configured: devices.length > 0, delivered: 0, failed: 0 };
  for (let start = 0; start < devices.length; start += 100) {
    const batch = devices.slice(start, start + 100);
    try {
      const response = await fetch("https://exp.host/--/api/v2/push/send", {
        method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(batch.map(device => ({
          to: device.token, ttl: Math.min(payload.ttl ?? 86400, 86400),
          ...safeNativeNotification(payload, device.locale, nativeOwnerScope(device.user_id, device.account_generation)),
        }))), signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) throw new Error("Native push provider unavailable");
      const body: any = await response.json();
      const tickets = Array.isArray(body.data) ? body.data : [];
      for (let i = 0; i < batch.length; i++) {
        const device = batch[i], ticket = tickets[i];
        if (ticket?.status === "ok" && typeof ticket.id === "string") {
          result.delivered++; // Provider accepted, not proof of device delivery.
          await pool.query(`UPDATE native_push_devices SET last_ticket=$1,ticket_at=now()
            WHERE installation_hash=$2 AND token=$3 AND account_generation=$4 AND user_id=$5`,
            [ticket.id, device.installation_hash, device.token, device.account_generation, device.user_id]);
        } else {
          result.failed++;
          if (ticket?.details?.error === "DeviceNotRegistered") {
            await pool.query("DELETE FROM native_push_devices WHERE installation_hash=$1 AND token=$2 AND user_id=$3 AND account_generation=$4",
              [device.installation_hash, device.token, device.user_id, device.account_generation]);
          }
        }
      }
    } catch { result.failed += batch.length; console.error("[native-push] Provider request failed; no credentials logged."); }
  }
  return result;
}
export async function sendNativePushToUser(userId: string, payload: { url?: string; ttl?: number; tag?: string; title?: string; body?: string }) {
  return send(await devices(userId), payload);
}
export async function sendNativePushToAll(payload: { url?: string; ttl?: number }) {
  for (const userId of await nativeNotificationUserIds()) await sendNativePushToUser(userId, payload);
}
let checkingReceipts = false;
let receiptTimer: ReturnType<typeof setInterval> | undefined;
async function checkReceipts() {
  if (checkingReceipts) return;
  checkingReceipts = true;
  try {
    const pending = (await pool.query(`SELECT installation_hash,token,last_ticket FROM native_push_devices
      WHERE last_ticket IS NOT NULL AND ticket_at<now()-interval '20 seconds' LIMIT 100`)).rows;
    if (!pending.length) return;
    const response = await fetch("https://exp.host/--/api/v2/push/getReceipts", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: pending.map(row => row.last_ticket) }), signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return;
    const body: any = await response.json();
    for (const row of pending) {
      const receipt = body.data?.[row.last_ticket];
      if (!receipt) continue;
      if (receipt.details?.error === "DeviceNotRegistered") {
        await pool.query(`DELETE FROM native_push_devices WHERE installation_hash=$1 AND token=$2 AND last_ticket=$3`,
          [row.installation_hash, row.token, row.last_ticket]);
      } else {
        await pool.query(`UPDATE native_push_devices SET last_ticket=NULL,ticket_at=NULL WHERE installation_hash=$1 AND last_ticket=$2`,
          [row.installation_hash, row.last_ticket]);
        if (receipt.status !== "ok") console.error("[native-push] APNs receipt reported a delivery failure.");
      }
    }
  } catch { console.error("[native-push] Receipt status unavailable."); }
  finally { checkingReceipts = false; }
}
export async function registerNativePushRoutes(app: Express, authenticated: RequestHandler) {
  await ensureSchema();
  const limit = rateLimit({ windowMs: 15 * 60_000, limit: 120, standardHeaders: true, legacyHeaders: false });
  app.post("/api/native/push/register", limit, authenticated, async (req: any, res) => {
    const parsed = nativeRegistration.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "Invalid notification registration." });
    const userId = req.user?.claims?.sub, generation = req.user?.accountCreatedAt;
    if (!userId || !generation || !req.sessionID?.startsWith("native:")) {
      return res.status(401).json({ message: "A verified native session is required." });
    }
    const hash = installationHash(parsed.data.deviceSecret);
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [`native-push:${hash}`]);
      // Session and user locks keep a late registration from surviving logout
      // or binding itself to a deleted-and-recreated provider account.
      const sid = await client.query("SELECT sid FROM sessions WHERE sid=$1 AND expire>now() FOR KEY SHARE", [req.sessionID]);
      const user = (await client.query("SELECT created_at FROM users WHERE id=$1 FOR KEY SHARE", [userId])).rows[0];
      if (!sid.rowCount || user?.created_at?.toISOString() !== generation) {
        await client.query("ROLLBACK"); return res.status(401).json({ message: "Sign in again before enabling notifications." });
      }
      const count = await client.query("SELECT count(*)::int AS n FROM native_push_devices WHERE user_id=$1 AND installation_hash<>$2", [userId, hash]);
      if (count.rows[0].n >= 8) { await client.query("ROLLBACK"); return res.status(409).json({ message: "Remove an older device before adding another." }); }
      await client.query("DELETE FROM native_push_devices WHERE installation_hash=$1", [hash]);
      const saved = await client.query(`INSERT INTO native_push_devices
        (installation_hash,user_id,account_generation,token,locale) VALUES($1,$2,$3,$4,$5)
        ON CONFLICT(token) DO UPDATE SET installation_hash=$1,user_id=$2,account_generation=$3,locale=$5,updated_at=now(),last_ticket=NULL
        WHERE native_push_devices.installation_hash=$1 OR (native_push_devices.user_id=$2 AND native_push_devices.account_generation=$3)
        RETURNING installation_hash`, [hash, userId, generation, parsed.data.token, parsed.data.locale]);
      if (!saved.rowCount) { await client.query("ROLLBACK"); return res.status(409).json({ message: "This device is linked to another installation. Reconnect that installation first." }); }
      await client.query("COMMIT");
      res.json({ registered: true, ownerScope: nativeOwnerScope(userId, generation) });
    } catch (error) { await client.query("ROLLBACK"); throw error; }
    finally { client.release(); }
  });
  app.post("/api/native/push/forget", limit, async (req, res) => {
    const parsed = nativeUnlink.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "Invalid device proof." });
    const hash = installationHash(parsed.data.deviceSecret);
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [`native-push:${hash}`]);
      const row = (await client.query("SELECT user_id,account_generation FROM native_push_devices WHERE installation_hash=$1 FOR UPDATE", [hash])).rows[0];
      if (row && nativeOwnerScope(row.user_id, row.account_generation) === parsed.data.ownerScope) {
        await client.query("DELETE FROM native_push_devices WHERE installation_hash=$1", [hash]);
      }
      await client.query("COMMIT");
      res.json({ registered: false });
    } catch (error) { await client.query("ROLLBACK"); throw error; }
    finally { client.release(); }
  });
  app.post("/api/native/push/test", limit, authenticated, async (req: any, res) => {
    const parsed = nativeForget.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "Invalid device proof." });
    const owned = (await devices(req.user.claims.sub, installationHash(parsed.data.deviceSecret)))
      .filter(device => device.account_generation === req.user.accountCreatedAt);
    const result = await send(owned, {});
    res.status(result.failed || !result.delivered ? 503 : 200).json({
      accepted: result.delivered > 0 && result.failed === 0,
      delivery: "pending",
      message: "Provider acceptance is not confirmation of delivery. Check this device.",
    });
  });
  app.post("/api/native/push/status", limit, authenticated, async (req: any, res) => {
    const parsed = nativeForget.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "Invalid device proof." });
    const owned = (await devices(req.user.claims.sub, installationHash(parsed.data.deviceSecret)))
      .filter(device => device.account_generation === req.user.accountCreatedAt);
    res.set("Cache-Control", "no-store").json({ registered: owned.length > 0,
      ...(owned.length ? { ownerScope: nativeOwnerScope(owned[0].user_id, owned[0].account_generation) } : {}) });
  });
  if (!receiptTimer) { receiptTimer = setInterval(() => void checkReceipts(), 60_000); receiptTimer.unref(); }
}
