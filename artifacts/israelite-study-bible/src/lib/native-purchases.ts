import { customResponseFetch as fetch } from "@workspace/api-client-react";
import { isNativeIOS } from "./native-auth";

let account: string | null = null;
let busy = false;
let epoch = 0;
let initialization: Promise<unknown> = Promise.resolve();
export const nativePurchaseInProgress = () => busy;

async function sdk() {
  const version = epoch;
  const next = initialization.then(() => initializeSdk(version));
  initialization = next.catch(() => {});
  return next;
}
async function initializeSdk(version: number) {
  if (!isNativeIOS()) throw new Error("In-app purchases are available in the iPhone app, not this web page.");
  const { Purchases, LOG_LEVEL } = await import("@revenuecat/purchases-capacitor");
  const response = await fetch("/api/billing/config", { credentials: "include" });
  if (response.status === 401) throw new Error("Please sign in before managing purchases.");
  if (!response.ok) throw new Error("Purchases are temporarily unavailable. Please try again.");
  const config = await response.json();
  if (version !== epoch) throw new Error("Your account changed. Please try again.");
  if (!config.enabled) throw new Error("In-app purchases have not been configured yet.");
  await Purchases.setLogLevel({ level: LOG_LEVEL.ERROR });
  if (!(await Purchases.isConfigured()).isConfigured) {
    await Purchases.configure({ apiKey: config.iosApiKey, appUserID: config.appUserId });
  } else if (account !== config.appUserId) {
    await Purchases.logIn({ appUserID: config.appUserId });
  }
  account = config.appUserId;
  return { Purchases, id: config.appUserId, eligibleStoreIdentifiers: config.eligibleStoreIdentifiers as string[] };
}
export async function annualOffering() {
  const { Purchases, eligibleStoreIdentifiers } = await sdk();
  const offerings = await Purchases.getOfferings();
  const pkg = offerings.current?.availablePackages.find(item => item.identifier === "$rc_annual");
  if (!pkg || pkg.product.subscriptionPeriod !== "P1Y" || !eligibleStoreIdentifiers.includes(pkg.product.identifier)) {
    throw new Error("The annual subscription is not available from Apple yet. Please try again later.");
  }
  return pkg;
}
async function verifyAccess() {
  for (let attempt = 0; attempt < 3; attempt++) {
    const response = await fetch("/api/billing/sync", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: "{}", credentials: "include",
    });
    if (!response.ok) throw new Error(response.status === 401
      ? "Sign in again, then use Restore Purchases to verify your purchase."
      : "Your purchase could not be verified right now. Please try Restore Purchases again.");
    const data = await response.json();
    if (data.storePremium) return data as { isPremium: boolean; storePremium: boolean; expiresAt: number | null };
    if (attempt < 2) await new Promise(resolve => setTimeout(resolve, 1200));
  }
  throw new Error("No active annual purchase was verified for this account. If you just purchased, wait a moment and try Restore Purchases. TestFlight accounts must also be enabled for sandbox verification by the app owner.");
}
export async function purchaseAnnual() {
  if (busy) throw new Error("A purchase or restoration is already in progress.");
  busy = true;
  try {
    const pkg = await annualOffering();
    const { Purchases, id } = await sdk();
    await Purchases.purchasePackage({ aPackage: pkg });
    if (id !== account) throw new Error("Your account changed. Sign in again and restore your purchase.");
    return await verifyAccess();
  } finally { busy = false; }
}
export async function restoreAnnual() {
  if (busy) throw new Error("A purchase or restoration is already in progress.");
  busy = true;
  try {
    const { Purchases } = await sdk();
    await Purchases.restorePurchases();
    return await verifyAccess();
  } finally { busy = false; }
}
export async function resetNativePurchases() {
  epoch++;
  await initialization;
  account = null;
  if (!isNativeIOS()) return;
  try {
    const { Purchases } = await import("@revenuecat/purchases-capacitor");
    if ((await Purchases.isConfigured()).isConfigured) await Purchases.logOut();
  } catch { /* Local sign-out still removes the app session and changes SDK identity on the next sign-in. */ }
}
export async function manageAppleSubscriptions() {
  if (!isNativeIOS()) throw new Error("Manage Apple subscriptions from your iPhone.");
  const { Browser } = await import("@capacitor/browser");
  await Browser.open({ url: "https://apps.apple.com/account/subscriptions" });
}
