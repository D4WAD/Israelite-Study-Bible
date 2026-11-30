import type { Express, RequestHandler } from "express";
import { authStorage } from "./storage";
import { isAuthenticated } from "./replitAuth";
import { AccountDeletionError } from "../../account-lifecycle";
import { processMediaCleanup } from "../../media-cleanup";

const isAdmin: RequestHandler = async (req: any, res, next) => {
  const userId = req.user?.claims?.sub;
  if (!userId) return res.status(401).json({ message: "Unauthorized" });
  const user = await authStorage.getUser(userId);
  if (!user?.isAdmin) return res.status(403).json({ message: "Forbidden" });
  next();
};

export function registerAuthRoutes(app: Express): void {
  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await authStorage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.patch("/api/auth/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { firstName, lastName, profileImageUrl } = req.body;

      if (profileImageUrl && typeof profileImageUrl === "string" && profileImageUrl.startsWith("data:")) {
        const base64Data = profileImageUrl.split(",")[1] || "";
        const decodedSize = Buffer.from(base64Data, "base64").length;
        if (decodedSize > 2 * 1024 * 1024) {
          return res.status(400).json({ message: "Image is too large. Please use an image under 2MB." });
        }
      }

      const user = await authStorage.updateProfile(userId, {
        firstName: firstName !== undefined ? String(firstName).trim() : undefined,
        lastName: lastName !== undefined ? String(lastName).trim() : undefined,
        profileImageUrl: profileImageUrl !== undefined ? profileImageUrl : undefined,
      });

      if (!user) return res.status(404).json({ message: "User not found" });
      res.json(user);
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

  app.delete("/api/admin/users/:userId", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const adminId = req.user.claims.sub;
      const { userId } = req.params;
      if (userId === adminId) {
        return res.status(400).json({ message: "You cannot delete your own admin account from here" });
      }
      const targetUser = await authStorage.getUser(userId);
      if (!targetUser) return res.status(404).json({ message: "User not found" });
      if (targetUser.isAdmin) return res.status(403).json({ message: "Cannot delete another admin account" });
      await authStorage.deleteUser(userId);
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
      const userId = req.user.claims.sub;
      const user = await authStorage.getUser(userId);
      if (!user) return res.status(404).json({ message: "User not found" });
      if (user.isAdmin) return res.status(400).json({ message: "Admin accounts cannot be self-deleted. Please contact another admin." });
      const result = await authStorage.deleteUser(userId);
      await new Promise<void>(resolve => req.session.destroy(() => resolve()));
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
