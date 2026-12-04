import { clerkClient, getAuth } from "@clerk/express";
import type { Request, RequestHandler } from "express";
import { eq, sql } from "drizzle-orm";
import { users, type User } from "@shared/models/auth";
import { db, pool } from "./db";
import { acquireAccountLease, AccountDeletionError, guardAccountSession } from "./account-lifecycle";
import { logger } from "./lib/logger";

declare global {
  namespace Express {
    interface Request { dbUser?: User; }
  }
}

// No identity columns are FK targets. Clerk owns those fields; the existing
// users.id remains the application-data bridge and all roles stay in Postgres.
export function applicationIdentity(auth: { userId: string | null; sessionClaims?: Record<string, unknown> | null }) {
  const legacyId = auth.sessionClaims?.userId;
  return typeof legacyId === "string" && legacyId ? legacyId : auth.userId;
}

export async function ensureClerkDeletionQueue() {
  await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS timeout_until timestamptz");
  await pool.query(`CREATE TABLE IF NOT EXISTS clerk_account_cleanup (
    clerk_user_id varchar PRIMARY KEY, completed boolean NOT NULL DEFAULT false,
    created_at timestamp NOT NULL DEFAULT now()
  )`);
}

type NewAccountNotice = (account: { id: string; firstName: string | null; lastName: string | null; email: string | null }) => Promise<void>;
export function createClerkAccountResolver(onNewAccount: NewAccountNotice = async account => {
  const { storage } = await import("./storage");
  await storage.notifyAdminsOfNewUser(account);
}): RequestHandler {
  return async (req, res, next) => {
  try {
    const auth = getAuth(req);
    const userId = applicationIdentity(auth as any);
    if (!auth.userId || !userId) { next(); return; }
    if ((await pool.query("SELECT 1 FROM clerk_account_cleanup WHERE clerk_user_id=$1", [auth.userId])).rowCount) {
      res.status(401).json({ message: "This app account was deleted. Sign out before creating a new account." }); return;
    }
    let [account] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    let wasCreated = false;
    if (!account) {
      const adminIds = (process.env.ADMIN_USER_IDS || "").split(",").map(v => v.trim()).filter(Boolean);
      if (process.env.REPL_OWNER_ID) adminIds.push(process.env.REPL_OWNER_ID);
      const adminEmails = (process.env.ADMIN_EMAILS || "").split(",").map(v => v.trim().toLowerCase()).filter(Boolean);
      const email = auth.sessionClaims?.email;
      const inserted = await db.transaction(async tx => {
        // Serialize first provisioning with account deletion. An old JWT that
        // raced the tombstone must not insert after deletion commits.
        await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${`account:${userId}`}))`);
        const blocked = await tx.execute(sql`SELECT 1 FROM clerk_account_cleanup WHERE clerk_user_id=${auth.userId}`);
        if (blocked.rowCount) return undefined;
        const [created] = await tx.insert(users).values({
          id: userId,
          isAdmin: adminIds.includes(userId) || (typeof email === "string" && adminEmails.includes(email.toLowerCase())),
        }).onConflictDoNothing().returning();
        return created;
      });
      wasCreated = !!inserted;
      account = inserted ?? (await db.select().from(users).where(eq(users.id, userId)).limit(1))[0];
    }
    if (!account) { res.status(403).json({ message: "App account access is unavailable." }); return; }
    const deletingOwnAccount = req.method === "DELETE" && req.path === "/api/auth/account";
    if (!deletingOwnAccount && !account.isAdmin && account.timeoutUntil && account.timeoutUntil.getTime() > Date.now()) {
      // Resolve every request against the database: an existing JWT cannot bypass
      // a timeout, and removing it restores access without replacing identities.
      res.set("Cache-Control", "no-store");
      res.status(403).json({ message: `Your account is in timeout until ${account.timeoutUntil.toISOString()}.`,
        code: "ACCOUNT_TIMEOUT", timeoutUntil: account.timeoutUntil.toISOString() });
      return;
    }
    req.dbUser = account;
    res.set("Cache-Control", "private, no-store");
    if (wasCreated) {
      // Preserve the existing admin new-user notice. Hold a writer lease until
      // its DB writes settle, even if this first request disconnects.
      const release = await acquireAccountLease(account.id, account.createdAt?.toISOString());
      try { await onNewAccount({ id: account.id, ...currentAccountIdentity(req) }); }
      catch { logger.warn("Could not send the new-account admin notice"); }
      finally { await release(); }
    }
    await guardAccountSession(req, res, next);
  } catch (error) {
    if (error instanceof AccountDeletionError) { res.status(error.status).json({ message: error.message }); return; }
    next(error);
  }
  };
}
export const resolveClerkAccount = createClerkAccountResolver();

export const requireAuth: RequestHandler = (req, res, next) => {
  res.set("Cache-Control", "no-store");
  if (!getAuth(req).userId || !req.dbUser) {
    res.status(401).json({ message: "Unauthorized" }); return;
  }
  next();
};

export function currentAccountIdentity(req: Request) {
  const claims = getAuth(req).sessionClaims;
  return {
    email: typeof claims?.email === "string" ? claims.email : null,
    firstName: typeof claims?.firstName === "string" ? claims.firstName : null,
    lastName: typeof claims?.lastName === "string" ? claims.lastName : null,
  };
}

export async function clerkIdForAccount(id: string): Promise<string | null> {
  if (id.startsWith("user_")) return id;
  const result = await clerkClient.users.getUserList({ externalId: [id], limit: 2 });
  return result.data.find(user => user.externalId === id)?.id ?? null;
}

let cleanupRunning = false;
export async function processClerkAccountCleanup() {
  if (cleanupRunning) return;
  cleanupRunning = true;
  try {
    const pending = (await pool.query("SELECT clerk_user_id FROM clerk_account_cleanup WHERE completed=false LIMIT 10")).rows;
    for (const row of pending) {
      try {
        try { await clerkClient.users.deleteUser(row.clerk_user_id); }
        catch (error: any) { if (error.status !== 404) throw error; }
        await pool.query("UPDATE clerk_account_cleanup SET completed=true WHERE clerk_user_id=$1", [row.clerk_user_id]);
      } catch { logger.warn("Clerk account removal will retry; no credentials logged."); }
    }
  } finally { cleanupRunning = false; }
}
