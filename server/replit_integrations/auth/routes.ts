import type { Express } from "express";
import { authStorage } from "./storage";
import { isAuthenticated } from "./replitAuth";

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
}
