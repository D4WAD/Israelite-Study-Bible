import type { Express } from "express";
import rateLimit from "express-rate-limit";
import { authStorage } from "./replit_integrations/auth/storage";
import { isAuthenticated } from "./replit_integrations/auth/replitAuth";
import { billingEnabled, getStorePremium, nativeBillingConfig } from "./billing";

export function registerBillingRoutes(app: Express) {
  app.get("/api/billing/config", isAuthenticated, async (req, res) => {
    res.set("Cache-Control", "no-store");
    try {
      const user = await authStorage.getRawUser((req.user as any).claims.sub);
      if (!user) return res.sendStatus(401);
      res.json(await nativeBillingConfig(user));
    } catch {
      res.status(503).json({ message: "Purchases are temporarily unavailable. Please try again." });
    }
  });
  const limit = rateLimit({ windowMs: 60_000, limit: 15, standardHeaders: true, legacyHeaders: false });
  app.post("/api/billing/sync", isAuthenticated, limit, async (req, res) => {
    res.set("Cache-Control", "no-store");
    // No client-supplied identity, receipt status, or grant flag is trusted.
    if (Object.keys(req.body ?? {}).length || Object.keys(req.query).length) return res.sendStatus(400);
    try {
      const user = await authStorage.getRawUser((req.user as any).claims.sub);
      if (!user) return res.sendStatus(401);
      if (!billingEnabled()) return res.status(503).json({ message: "Purchases have not been configured yet." });
      const status = await getStorePremium(user, true);
      res.json({ isPremium: user.isAdmin || user.isPremium || status.active, storePremium: status.active,
        expiresAt: status.expiresAt });
    } catch {
      res.status(503).json({ message: "Purchase verification is temporarily unavailable. Your purchase has not been discarded; try Restore Purchases again." });
    }
  });
}
