import pg from "pg";
import { AsyncLocalStorage } from "node:async_hooks";
import type { Express, RequestHandler } from "express";
import { pool } from "./db";

// Separate bounded pool: holding request/job leases must not exhaust the pool
// used by the work inside those leases. Postgres releases locks after a crash.
export const accountLeasePool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 8,
  connectionTimeoutMillis: 5000,
});

export class AccountDeletionError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

const requestLease = Symbol("account-request-lease");
type RequestLease = {
  userId: string;
  activeHandlers: number;
  finished: boolean;
  released: boolean;
  release: () => Promise<void>;
};
const leaseContext = new AsyncLocalStorage<RequestLease>();

function releaseSettledLease(lease: RequestLease) {
  if (!lease.finished || lease.activeHandlers || lease.released) return;
  lease.released = true;
  void lease.release();
}

// A response close is NOT the end of asynchronous route work. In particular,
// chat streams may still persist their final message after the socket closes.
// Track the actual handler promises, not just the HTTP connection's lifetime.
export function installAccountRouteTracking(app: Express) {
  const wrap = (handler: any): any => {
    if (Array.isArray(handler)) return handler.map(wrap);
    if (typeof handler !== "function" || handler.length === 4) return handler;
    return async (req: any, res: any, next: any) => {
      const lease: RequestLease | undefined = req[requestLease];
      if (lease?.finished) return next(new AccountDeletionError(401, "This request has ended."));
      if (lease) lease.activeHandlers++;
      try { return await handler(req, res, next); }
      finally {
        if (lease) {
          lease.activeHandlers--;
          releaseSettledLease(lease);
        }
      }
    };
  };
  for (const method of ["get", "post", "put", "patch", "delete", "all"] as const) {
    const original = (app as any)[method];
    (app as any)[method] = function (route: any, ...handlers: any[]) {
      // app.get(name) is also Express's setting getter.
      return original.call(this, route, ...handlers.map(wrap));
    };
  }
}

export async function sessionAccountGeneration(user: any): Promise<string | null> {
  if (!user?.claims?.sub) return null;
  const account = (await pool.query("SELECT created_at FROM users WHERE id=$1", [user.claims.sub])).rows[0];
  const generation = account ? account.created_at?.toISOString() ?? "legacy" : null;
  return !generation || (user.accountCreatedAt && user.accountCreatedAt !== generation) ? null : generation;
}

export async function acquireAccountLease(userId: string, generation?: string) {
  const client = await accountLeasePool.connect();
  let locked = false;
  try {
    await client.query("SELECT pg_advisory_lock_shared(hashtext($1))", [`account:${userId}`]);
    locked = true;
    const user = (await pool.query("SELECT created_at FROM users WHERE id=$1", [userId])).rows[0];
    if (!user || (generation && (user.created_at?.toISOString() ?? "legacy") !== generation)) {
      throw new AccountDeletionError(401, "This app account no longer exists. Please sign in again.");
    }
    let released = false;
    return async () => {
      if (released) return;
      released = true;
      try {
        await client.query("SELECT pg_advisory_unlock_shared(hashtext($1))", [`account:${userId}`]);
        client.release();
      } catch {
        client.release(true);
      }
    };
  } catch (error) {
    if (locked) await client.query("SELECT pg_advisory_unlock_shared(hashtext($1))", [`account:${userId}`]).catch(() => {});
    client.release();
    throw error;
  }
}

// express-session can save after a disconnected route promise has settled.
// Guard that asynchronous writer independently so it cannot recreate a revoked
// session (or its identity-provider tokens) after account deletion.
export function protectSessionWrites(
  save: (sid: string, data: any, callback?: (error?: any) => void) => void,
) {
  return (sid: string, data: any, callback?: (error?: any) => void) => {
    const user = data?.passport?.user;
    const userId = user?.claims?.sub ?? (typeof user === "string" ? user : data?.userId);
    if (!userId) return save(sid, data, callback); // Pre-login OIDC state.
    const existing = leaseContext.getStore();
    if (existing && !existing.released && existing.userId === userId) {
      // Reuse and extend this request's lease. Reacquiring a second connection
      // for each save could deadlock a full pool of simultaneous requests.
      existing.activeHandlers++;
      let settled = false;
      const finish = (error?: any) => {
        if (settled) return;
        settled = true;
        existing.activeHandlers--;
        releaseSettledLease(existing);
        callback?.(error);
      };
      try { return save(sid, data, finish); }
      catch (error) { finish(error); return; }
    }
    void acquireAccountLease(userId, user?.accountCreatedAt).then(release => {
      try {
        save(sid, data, error => { void release().then(() => callback?.(error)); });
      } catch (error) {
        void release().then(() => callback?.(error));
      }
    }, error => callback?.(error instanceof AccountDeletionError ? undefined : error));
  };
}

// Runs after Passport, including on routes with optional authentication.
export const guardAccountSession: RequestHandler = async (req, res, next) => {
  const user = req.user as any;
  if (!user?.claims?.sub) return next();
  try {
    // Self-deletion takes an exclusive transaction lock instead.
    if (req.method === "DELETE" && req.path === "/api/auth/account") return next();
    const release = await acquireAccountLease(user.claims.sub, user.accountCreatedAt);
    if (res.destroyed || res.writableEnded) {
      await release();
      return next(new AccountDeletionError(401, "This request has ended."));
    }
    const lease: RequestLease = { userId: user.claims.sub, release, activeHandlers: 0, finished: false, released: false };
    (req as any)[requestLease] = lease;
    const finish = () => {
      lease.finished = true;
      releaseSettledLease(lease);
    };
    res.once("finish", finish);
    res.once("close", finish);
    leaseContext.run(lease, next);
  } catch (error) {
    if (error instanceof AccountDeletionError) {
      req.session?.destroy(() => {});
      res.clearCookie("connect.sid", { path: "/" });
      return res.status(error.status).json({ message: error.message });
    }
    next(error);
  }
};

export async function withOwnedMediaJob(
  kind: "media" | "clips", id: number, userId: string, work: () => Promise<void>,
) {
  const release = await acquireAccountLease(userId);
  try {
    const table = kind === "media" ? "media_creations" : "video_clips";
    // A queued callback must not revive a deleted job after a fresh login.
    if (!(await pool.query(`SELECT id FROM ${table} WHERE id=$1 AND user_id=$2`, [id, userId])).rowCount) return;
    await work();
  } finally { await release(); }
}
