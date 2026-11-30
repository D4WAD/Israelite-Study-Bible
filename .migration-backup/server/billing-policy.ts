import { createHash } from "node:crypto";

export type BillingIdentity = { id: string; createdAt: Date | string | null };
export function billingCustomerId(user: BillingIdentity) {
  const generation = user.createdAt ? new Date(user.createdAt).toISOString() : "legacy";
  // Stable across sessions/key rotation, different after account deletion.
  return `isb_${createHash("sha256").update(JSON.stringify([user.id, generation])).digest("hex")}`;
}

export function verifiedAnnualAccess(
  subscriptions: any[], entitlements: any[], productId: string | string[], entitlementId: string,
  now = Date.now(), allowSandbox = false,
) {
  const products = new Set(Array.isArray(productId) ? productId : [productId]);
  const active = entitlements.find(item => item.entitlement_id === entitlementId &&
    (item.expires_at === null || (typeof item.expires_at === "number" && Number.isFinite(item.expires_at))));
  if (!active) return { active: false, expiresAt: null as number | null };
  const paid = subscriptions.some(item => products.has(item.product_id) && item.store === "app_store" &&
    item.gives_access === true &&
    (active.expires_at === null || active.expires_at > now || item.status === "in_grace_period") &&
    (item.environment === "production" || (allowSandbox && item.environment === "sandbox")));
  return { active: paid, expiresAt: paid && active.expires_at > now ? active.expires_at as number : null };
}
