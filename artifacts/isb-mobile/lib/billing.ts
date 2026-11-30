import { Platform } from "react-native";
import Constants, { ExecutionEnvironment } from "expo-constants";
import * as WebBrowser from "expo-web-browser";
import { api, registerSessionCleanup, sessionEpoch } from "./api";
import type { PurchasesPackage } from "react-native-purchases";

type BillingConfig = { enabled: boolean; appUserId: string; iosApiKey: string; entitlement: string; eligibleStoreIdentifiers: string[] };
export type VerifiedPurchase = { isPremium: boolean; storePremium: boolean; expiresAt: number | null };
let account: string | null = null;
let busy = false;
let generation = 0;
let initialization: Promise<unknown> = Promise.resolve();
export const nativePurchaseInProgress = () => busy;
export const purchasesAvailable = () => Platform.OS === "ios" && Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;
export function purchaseUnavailableReason() {
  return Platform.OS === "web"
    ? "Apple purchases are available in the signed iPhone app, not the browser preview."
    : "Use a signed iPhone build to purchase or restore. Expo Go previews do not verify StoreKit.";
}
async function sdk() {
  if (!purchasesAvailable()) throw new Error(purchaseUnavailableReason());
  const version = generation;
  const next = initialization.then(async () => {
    const config = await api<BillingConfig>("/api/billing/config");
    if (version !== generation) throw new Error("Your account changed. Try again.");
    if (!config.enabled || !config.iosApiKey?.startsWith("appl_")) throw new Error("Apple purchases are not configured yet.");
    const { default: Purchases, LOG_LEVEL } = await import("react-native-purchases");
    Purchases.setLogLevel(LOG_LEVEL.ERROR);
    if (!(await Purchases.isConfigured())) Purchases.configure({ apiKey: config.iosApiKey, appUserID: config.appUserId });
    else if (account !== config.appUserId) await Purchases.logIn(config.appUserId);
    if (version !== generation) throw new Error("Your account changed. Try again.");
    account = config.appUserId;
    return { Purchases, config, version };
  });
  initialization = next.catch(() => {});
  return next;
}
export async function annualOffering(): Promise<PurchasesPackage> {
  const { Purchases, config, version } = await sdk();
  const offerings = await Purchases.getOfferings();
  if (version !== generation) throw new Error("Your account changed. Try again.");
  const pkg = offerings.current?.availablePackages.find(item => item.identifier === "$rc_annual");
  if (!pkg || pkg.product.subscriptionPeriod !== "P1Y" || !config.eligibleStoreIdentifiers.includes(pkg.product.identifier)) {
    throw new Error("The annual Apple offering is unavailable. Try again later.");
  }
  return pkg;
}
async function verify(epoch: number): Promise<VerifiedPurchase> {
  for (let attempt = 0; attempt < 3; attempt++) {
    if (epoch !== sessionEpoch()) throw new Error("Sign in again and restore your purchase.");
    const status = await api<VerifiedPurchase>("/api/billing/sync", { method: "POST", json: {} });
    if (status.storePremium) return status;
    if (attempt < 2) await new Promise(resolve => setTimeout(resolve, 1200));
  }
  throw new Error("An active purchase has not been verified for this account. Try Restore Purchases. Sandbox review accounts also require server approval.");
}
export async function purchaseAnnual() {
  if (busy) throw new Error("Finish the purchase or restoration already in progress.");
  busy = true;
  const epoch = sessionEpoch();
  try {
    const pkg = await annualOffering();
    const { Purchases, config, version } = await sdk();
    await Purchases.purchasePackage(pkg);
    if (version !== generation || account !== config.appUserId) throw new Error("Your account changed. Sign in and restore.");
    return await verify(epoch);
  } finally { busy = false; }
}
export async function restoreAnnual() {
  if (busy) throw new Error("Finish the purchase or restoration already in progress.");
  busy = true;
  const epoch = sessionEpoch();
  try {
    const { Purchases, version } = await sdk();
    await Purchases.restorePurchases();
    if (version !== generation) throw new Error("Your account changed. Sign in and restore.");
    return await verify(epoch);
  } finally { busy = false; }
}
export async function resetNativePurchases() {
  generation++;
  account = null;
  await initialization;
  if (!purchasesAvailable()) return;
  const { default: Purchases } = await import("react-native-purchases");
  if (await Purchases.isConfigured()) {
    // A failed SDK logout must not permit cached identity to render: every
    // operation above must successfully log in to a server-selected identity.
    try { await Purchases.logOut(); } catch { /* Next operation requires logIn. */ }
  }
}
export async function manageAppleSubscriptions() {
  if (Platform.OS !== "ios") throw new Error("Manage Apple subscriptions on your iPhone.");
  await WebBrowser.openBrowserAsync("https://apps.apple.com/account/subscriptions");
}
registerSessionCleanup(resetNativePurchases);
