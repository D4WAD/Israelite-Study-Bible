import type { Express, RequestHandler } from "express";
import { authStorage } from "./storage";
import { requireAuth as isAuthenticated, currentAccountIdentity, clerkIdForAccount, processClerkAccountCleanup } from "../../clerk-auth";
import { clerkClient, getAuth } from "@clerk/express";
import { forgetClerkProfile } from "../../clerk-profiles";
import { AccountDeletionError } from "../../account-lifecycle";
import { processMediaCleanup } from "../../media-cleanup";
import { pool } from "../../db";
import { SetUserTimeoutBody } from "@workspace/api-zod";

const isAdmin: RequestHandler = async (req: any, res, next) => {
  const userId = req.dbUser?.id;
  if (!userId) return res.status(401).json({ message: "Unauthorized" });
  const user = await authStorage.getUser(userId);
  if (!user?.isAdmin) return res.status(403).json({ message: "Forbidden" });
  next();
};

export function registerAuthRoutes(app: Express, cleanup: () => unknown = processClerkAccountCleanup): void {
  app.get("/api/account", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const user = await authStorage.getUser(userId);
      res.json({ ...user, ...currentAccountIdentity(req), profileImageUrl: null });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.patch("/api/auth/profile", isAuthenticated, async (req: any, res) => {
    try {
      const { firstName, lastName, profileImageUrl } = req.body;
      const clerkId = getAuth(req).userId!;
      if ([firstName, lastName].some(value => value !== undefined && (typeof value !== "string" || value.length > 200))) {
        return res.status(400).json({ message: "Names must be text under 200 characters." });
      }
      let image: { mime: string; bytes: Buffer } | undefined;
      if (profileImageUrl) {
        const match = typeof profileImageUrl === "string" && /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=\r\n]+)$/.exec(profileImageUrl);
        if (!match) return res.status(400).json({ message: "Upload a PNG, JPEG, or WebP profile picture." });
        image = { mime: match[1], bytes: Buffer.from(match[2], "base64") };
        if (image.bytes.length > 2 * 1024 * 1024) return res.status(400).json({ message: "Profile pictures must be under 2MB." });
      }
      let identity = await clerkClient.users.updateUser(clerkId, {
        ...(firstName !== undefined ? { firstName: firstName.trim() } : {}),
        ...(lastName !== undefined ? { lastName: lastName.trim() } : {}),
      });
      if (image) identity = await clerkClient.users.updateUserProfileImage(clerkId, { file: new Blob([new Uint8Array(image.bytes)], { type: image.mime }) });
      else if (profileImageUrl === null || profileImageUrl === "") identity = await clerkClient.users.deleteUserProfileImage(clerkId);
      const account = await authStorage.getUser(req.dbUser.id);
      forgetClerkProfile(req.dbUser.id);
      res.json({ ...account, email: identity.primaryEmailAddress?.emailAddress ?? null,
        firstName: identity.firstName, lastName: identity.lastName, profileImageUrl: identity.imageUrl });
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  app.get("/api/admin/users", isAuthenticated, isAdmin, async (_req, res) => {
    try {
      const allUsers = await authStorage.getAllUsers();
      res.json(allUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.patch("/api/admin/users/:userId/premium", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { userId } = req.params;
      const { isPremium } = req.body;
      if (typeof isPremium !== "boolean") {
        return res.status(400).json({ message: "isPremium must be a boolean" });
      }
      const user = await authStorage.setPremiumStatus(userId, isPremium);
      if (!user) return res.status(404).json({ message: "User not found" });
      res.json(user);
    } catch (error) {
      console.error("Error updating premium status:", error);
      res.status(500).json({ message: "Failed to update premium status" });
    }
  });

  app.patch("/api/admin/users/:userId/timeout", isAuthenticated, isAdmin, async (req: any, res): Promise<void> => {
    const parsed = SetUserTimeoutBody.safeParse(req.body);
    if (!parsed.success) { res.status(400).json({ message: "Choose a valid timeout duration or remove the timeout." }); return; }
    const { userId } = req.params;
    if (userId === req.dbUser.id) { res.status(400).json({ message: "You cannot put your own account in timeout." }); return; }
    const result = await pool.query(
      `UPDATE users SET timeout_until = CASE WHEN $2::integer = 0 THEN NULL
        ELSE now() + $2::integer * interval '1 minute' END, updated_at=now()
        WHERE id=$1 AND is_admin=false RETURNING timeout_until`,
      [userId, parsed.data.durationMinutes]);
    if (!result.rowCount) {
      const target = await authStorage.getUser(userId);
      res.status(target ? 403 : 404).json({ message: target ? "Admin accounts cannot be put in timeout." : "User not found." }); return;
    }
    res.set("Cache-Control", "no-store").json({ timeoutUntil: result.rows[0].timeout_until?.toISOString() ?? null });
  });

  app.delete("/api/admin/users/:userId", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const adminId = req.dbUser.id;
      const { userId } = req.params;
      if (userId === adminId) {
        return res.status(400).json({ message: "You cannot delete your own admin account from here" });
      }
      const targetUser = await authStorage.getUser(userId);
      if (!targetUser) return res.status(404).json({ message: "User not found" });
      if (targetUser.isAdmin) return res.status(403).json({ message: "Cannot delete another admin account" });
      const clerkId = await clerkIdForAccount(userId);
      await authStorage.deleteUser(userId, clerkId ?? undefined);
      forgetClerkProfile(userId);
      void cleanup();
      res.json({ success: true });
    } catch (error) {
      if (error instanceof AccountDeletionError) return res.status(error.status).json({ message: error.message });
      console.error("Error deleting user:", error);
      res.status(500).json({ message: "Failed to delete user" });
    }
  });

  app.delete("/api/auth/account", isAuthenticated, async (req: any, res) => {
    try {
      // JSON confirmation is required; never accept a client-selected owner.
      if (req.body?.confirm !== true || Object.keys(req.body).some(key => key !== "confirm") || Object.keys(req.query).length) {
        return res.status(400).json({ message: "Please confirm permanent deletion of your own app account." });
      }
      const userId = req.dbUser.id;
      const user = await authStorage.getUser(userId);
      if (!user) return res.status(404).json({ message: "User not found" });
      if (user.isAdmin) return res.status(400).json({ message: "Admin accounts cannot be self-deleted. Please contact another admin." });
      const result = await authStorage.deleteUser(userId, getAuth(req).userId!);
      forgetClerkProfile(userId);
      void cleanup();
      res.clearCookie("connect.sid", { path: "/" });
      res.set("Cache-Control", "no-store").json({ success: true, ...result });
      // The durable queue survives failures, restarts, and redeploys.
      if (result.cleanupPending) void processMediaCleanup(5).catch(() => {});
    } catch (error) {
      if (error instanceof AccountDeletionError) return res.status(error.status).json({ message: error.message });
      console.error("Error deleting account:", error);
      res.status(500).json({ message: "Failed to delete account" });
    }
  });
}
