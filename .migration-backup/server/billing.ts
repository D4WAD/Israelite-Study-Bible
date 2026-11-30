import { ReplitConnectors } from "@replit/connectors-sdk";
import { billingCustomerId, verifiedAnnualAccess, type BillingIdentity } from "./billing-policy";

export class BillingUnavailable extends Error {
  constructor() { super("Purchase verification is temporarily unavailable. Please try again."); }
}
type Status = { active: boolean; expiresAt: number | null };
const statuses = new Map<string, { until: number; result: Status }>();
const pending = new Map<string, Promise<Status>>();
const unavailableUntil = new Map<string, number>();
let catalog: { until: number; productIds: string[]; storeIdentifiers: string[]; entitlementId: string } | undefined;
let catalogPending: Promise<NonNullable<typeof catalog>> | undefined;
let publicKey: { until: number; value: string } | undefined;

export function billingEnabled() {
  return !!(process.env.REVENUECAT_PROJECT_ID && process.env.REVENUECAT_APPLE_APP_STORE_APP_ID);
}
function base() { return `/v2/projects/${encodeURIComponent(process.env.REVENUECAT_PROJECT_ID!)}`; }
async function request(path: string) {
  try {
    const response = await new ReplitConnectors().proxy("revenuecat", path, { signal: AbortSignal.timeout(8000) });
    if (response.status === 404) return { items: [] };
    if (!response.ok) throw new BillingUnavailable();
    return await response.json();
  } catch { throw new BillingUnavailable(); }
}
async function list(path: string) {
  const items: any[] = [];
  let next: string | null = path + (path.includes("?") ? "&" : "?") + "limit=100";
  for (let page = 0; next && page < 20; page++) {
    if (!next.startsWith(base() + "/")) throw new BillingUnavailable();
    const response: { items: any[]; next_page?: string } = await request(next);
    if (!Array.isArray(response.items)) throw new BillingUnavailable();
    items.push(...response.items);
    next = response.next_page ?? null;
  }
  if (next) throw new BillingUnavailable();
  return items;
}
async function getCatalog(force = false) {
  if (!force && catalog && catalog.until > Date.now()) return catalog;
  if (catalogPending) return catalogPending;
  catalogPending = (async () => {
    const entitlements = await list(`${base()}/entitlements`);
    const entitlement = entitlements.find(item => item.lookup_key === "premium");
    if (!entitlement) throw new BillingUnavailable();
    const products = (await list(`${base()}/entitlements/${entitlement.id}/products`))
      .filter(item => item.app_id === process.env.REVENUECAT_APPLE_APP_STORE_APP_ID && item.type === "subscription");
    if (!products.length) throw new BillingUnavailable();
    return catalog = { until: Date.now() + 60_000, productIds: products.map(item => item.id),
      storeIdentifiers: products.map(item => item.store_identifier), entitlementId: entitlement.id };
  })();
  try { return await catalogPending; } finally { catalogPending = undefined; }
}
export function sandboxAllowed(customerId: string) {
  return process.env.NODE_ENV === "development" ||
    (process.env.REVENUECAT_SANDBOX_CUSTOMER_IDS ?? "").split(",").map(id => id.trim()).includes(customerId);
}

export async function getStorePremium(user: BillingIdentity, force = false): Promise<Status> {
  if (!billingEnabled()) return { active: false, expiresAt: null };
  const id = billingCustomerId(user);
  const cached = statuses.get(id);
  if (!force && cached && cached.until > Date.now()) return cached.result;
  if (!force && (unavailableUntil.get(id) ?? 0) > Date.now()) throw new BillingUnavailable();
  if (pending.has(id)) return pending.get(id)!;
  const lookup = (async () => {
    const config = await getCatalog(force);
    const path = `${base()}/customers/${encodeURIComponent(id)}`;
    const entitlements = await list(`${path}/active_entitlements`);
    let result: Status = { active: false, expiresAt: null };
    if (entitlements.some(item => item.entitlement_id === config.entitlementId)) {
      const allowSandbox = sandboxAllowed(id);
      const subscriptions = await list(`${path}/subscriptions${allowSandbox ? "" : "?environment=production"}`);
      result = verifiedAnnualAccess(subscriptions, entitlements, config.productIds, config.entitlementId, Date.now(), allowSandbox);
    }
    if (statuses.size >= 5000) statuses.delete(statuses.keys().next().value!);
    statuses.set(id, { result, until: Math.min(Date.now() + 30_000, result.expiresAt ?? Infinity) });
    return result;
  })();
  pending.set(id, lookup);
  try {
    const status = await lookup;
    unavailableUntil.delete(id);
    return status;
  } catch (error) {
    if (unavailableUntil.size >= 5000) unavailableUntil.delete(unavailableUntil.keys().next().value!);
    unavailableUntil.set(id, Date.now() + 10_000);
    throw error;
  } finally { pending.delete(id); }
}

export async function withStorePremium<T extends BillingIdentity & { isAdmin: boolean; isPremium: boolean }>(user: T): Promise<T> {
  if (user.isAdmin || user.isPremium || !billingEnabled()) return user;
  try { return { ...user, isPremium: (await getStorePremium(user)).active, billingStatus: "verified" }; }
  catch {
    // Core Bible/account features stay usable during a provider outage, but
    // unverified store access never becomes Premium.
    return { ...user, billingStatus: "unavailable" };
  }
}

export async function nativeBillingConfig(user: BillingIdentity) {
  if (!billingEnabled()) return { enabled: false as const };
  const config = await getCatalog();
  if (!publicKey || publicKey.until < Date.now()) {
    const keys = await list(`${base()}/apps/${encodeURIComponent(process.env.REVENUECAT_APPLE_APP_STORE_APP_ID!)}/public_api_keys`);
    const value = keys.map(item => item.key).find(key => typeof key === "string" && key.startsWith("appl_"));
    if (!value) throw new BillingUnavailable();
    publicKey = { value, until: Date.now() + 300_000 };
  }
  const appUserId = billingCustomerId(user);
  return { enabled: true as const, appUserId, iosApiKey: publicKey.value, entitlement: "premium",
    eligibleStoreIdentifiers: config.storeIdentifiers,
    sandboxAllowed: sandboxAllowed(appUserId) };
}
