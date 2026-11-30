import { Capacitor } from "@capacitor/core";
import { sha256 } from "@noble/hashes/sha2.js";

export const isNativeIOS = () => Capacitor.isNativePlatform() && Capacitor.getPlatform() === "ios";
let sessionToken: string | null = null;
let handlingLink = false;
const SESSION_KEY = "session";
const PENDING_KEY = "signin";
const rawFetch = window.fetch.bind(window);
const base64url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const random = () => base64url(crypto.getRandomValues(new Uint8Array(32)));

function apiOrigin() {
  const configured = import.meta.env.VITE_NATIVE_API_ORIGIN;
  if (!configured) throw new Error("The native backend address has not been configured.");
  const url = new URL(configured);
  if (url.protocol !== "https:" || url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
    throw new Error("The native backend must be an HTTPS origin.");
  }
  return url.origin;
}
async function storage() {
  const { SecureStorage } = await import("@aparajita/capacitor-secure-storage");
  return SecureStorage;
}
function notify(message?: string) {
  window.dispatchEvent(new CustomEvent("isb-native-auth", { detail: { message } }));
}
export async function clearNativeSession() {
  if (!isNativeIOS()) return;
  sessionToken = null;
  const store = await storage();
  await Promise.all([store.remove(SESSION_KEY), store.remove(PENDING_KEY)]);
  const { resetNativePurchases } = await import("./native-purchases");
  await resetNativePurchases();
  notify();
}
export async function startSignIn() {
  if (!isNativeIOS()) { window.location.assign("/api/login"); return; }
  try {
    const { nativePurchaseInProgress } = await import("./native-purchases");
    if (nativePurchaseInProgress()) throw new Error("Finish or cancel your purchase before signing in again.");
    const verifier = random();
    const state = random();
    await (await storage()).set(PENDING_KEY, { verifier, state, expires: Date.now() + 10 * 60_000 });
    const challenge = base64url(sha256(new TextEncoder().encode(verifier)));
    const { Browser } = await import("@capacitor/browser");
    await Browser.open({ url: `${apiOrigin()}/api/native/login?challenge=${challenge}&state=${state}` });
  } catch (error) { notify(error instanceof Error ? error.message : "Unable to start secure sign-in."); }
}
export async function signOut() {
  if (!isNativeIOS()) { window.location.assign("/api/logout"); return; }
  const { nativePurchaseInProgress } = await import("./native-purchases");
  if (nativePurchaseInProgress()) throw new Error("Finish or cancel your purchase before signing out.");
  const response = await fetch("/api/native/logout", { method: "POST" });
  if (!response.ok && response.status !== 401) throw new Error("Sign-out could not be confirmed. Please try again.");
  await clearNativeSession();
}
async function handleAuthLink(value: string) {
  const url = new URL(value);
  if (url.protocol !== "com.isb.app:" || url.hostname !== "auth" || handlingLink) return;
  const store = await storage();
  const pending = await store.get(PENDING_KEY) as { verifier?: string; state?: string; expires?: number } | null;
  if (!pending?.verifier || !pending.state || !pending.expires || pending.expires < Date.now() ||
      pending.state !== url.searchParams.get("state")) return;
  const code = url.searchParams.get("code");
  if (!code || !/^[A-Za-z0-9_-]{43}$/.test(code)) return;
  // Cold starts may deliver both appUrlOpen and getLaunchUrl. Claim the
  // exchange after the asynchronous Keychain read so only one can consume it.
  if (handlingLink) return;
  handlingLink = true;
  try {
    const response = await rawFetch(`${apiOrigin()}/api/native/exchange`, {
      method: "POST", headers: { "Content-Type": "application/json" }, credentials: "omit",
      body: JSON.stringify({ code, verifier: pending.verifier }),
    });
    if (!response.ok) throw new Error("Sign-in expired or could not be verified. Please sign in again.");
    const data = await response.json();
    if (typeof data.token !== "string" || !/^isb_native_[A-Za-z0-9_-]{43}$/.test(data.token)) {
      throw new Error("The server returned an invalid sign-in response.");
    }
    await store.set(SESSION_KEY, data.token);
    const { resetNativePurchases } = await import("./native-purchases");
    await resetNativePurchases();
    sessionToken = data.token;
    await store.remove(PENDING_KEY);
    const { Browser } = await import("@capacitor/browser");
    await Browser.close().catch(() => {});
    notify();
  } catch (error) {
    notify(error instanceof Error ? error.message : "Secure sign-in failed.");
  } finally { handlingLink = false; }
}

export async function initializeNative() {
  if (!isNativeIOS()) return;
  const origin = apiOrigin();
  const { KeychainAccess } = await import("@aparajita/capacitor-secure-storage");
  const store = await storage();
  await store.setKeyPrefix("isb-native_");
  await store.setSynchronize(false);
  await store.setDefaultKeychainAccess(KeychainAccess.whenUnlockedThisDeviceOnly);
  const token = await store.get(SESSION_KEY);
  sessionToken = typeof token === "string" && /^isb_native_[A-Za-z0-9_-]{43}$/.test(token) ? token : null;
  window.fetch = async (input, init) => {
    const requestUrl = new URL(input instanceof Request ? input.url : String(input), window.location.href);
    // Never attach a token to third-party URLs or arbitrary absolute origins.
    if (requestUrl.origin !== window.location.origin || !requestUrl.pathname.startsWith("/api/")) return rawFetch(input, init);
    const headers = new Headers(input instanceof Request ? input.headers : undefined);
    new Headers(init?.headers).forEach((value, key) => headers.set(key, value));
    if (sessionToken) headers.set("Authorization", `Bearer ${sessionToken}`);
    const target = origin + requestUrl.pathname + requestUrl.search;
    const request = input instanceof Request ? new Request(target, input) : target;
    const response = await rawFetch(request, { ...init, headers, credentials: "omit" });
    const method = init?.method ?? (input instanceof Request ? input.method : "GET");
    if (response.ok && method.toUpperCase() === "DELETE" && requestUrl.pathname === "/api/auth/account") {
      await clearNativeSession();
    }
    return response;
  };
  document.addEventListener("click", event => {
    const anchor = (event.target as Element | null)?.closest?.("a");
    if (!anchor) return;
    const url = new URL(anchor.href, window.location.href);
    if (url.origin === window.location.origin && url.pathname === "/api/login") {
      event.preventDefault();
      void startSignIn();
    }
  }, true);
  const { App } = await import("@capacitor/app");
  await App.addListener("appUrlOpen", ({ url }) => { void handleAuthLink(url).catch(() => notify("Unable to complete sign-in.")); });
  await App.addListener("appStateChange", ({ isActive }) => {
    if (isActive) window.dispatchEvent(new Event("focus"));
  });
  const launch = await App.getLaunchUrl();
  if (launch) await handleAuthLink(launch.url);
}
