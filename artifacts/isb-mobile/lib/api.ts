import { Platform } from "react-native";
import { QueryClient } from "@tanstack/react-query";
import { ApiError, customFetch, setAuthTokenGetter, setBaseUrl } from "@workspace/api-client-react";
import { fetch as expoFetch } from "expo/fetch";
import type { SessionCleanupReason } from "./session-cleanup-policy";

export { ApiError };
export const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 }, mutations: { retry: false } },
});
let tokenProvider: () => Promise<string | null> = async () => null;
let epoch = 0;
let principal: string | null = null;
let unauthorized: (() => void) | null = null;
const cleanups = new Set<(reason: SessionCleanupReason) => Promise<void> | void>();

export function apiOrigin(): string {
  // API routes retain ownership on the Expo preview hostname too. Browser
  // preview therefore uses its own secure cookies, not a JavaScript token.
  if (Platform.OS === "web" && typeof window !== "undefined") return window.location.origin;
  const release = process.env.EXPO_PUBLIC_API_ORIGIN;
  const development = typeof __DEV__ !== "undefined" && __DEV__;
  if (!release && !development) throw new Error("This release is missing its published Bible backend address.");
  const domain = release || process.env.EXPO_PUBLIC_DOMAIN;
  if (!domain) throw new Error("The secure Bible backend address has not been configured.");
  const url = new URL(domain.startsWith("https://") ? domain : `https://${domain}`);
  if (url.protocol !== "https:" || url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
    throw new Error("The Bible backend must be a trusted HTTPS origin.");
  }
  return url.origin;
}
function configure() { setBaseUrl(apiOrigin()); }
if ((Platform.OS !== "web" && (process.env.EXPO_PUBLIC_API_ORIGIN || process.env.EXPO_PUBLIC_DOMAIN)) ||
    (Platform.OS === "web" && typeof window !== "undefined")) configure();
export function setMobileTokenProvider(getter: () => Promise<string | null>) {
  tokenProvider = getter;
  if (Platform.OS !== "web") setAuthTokenGetter(getter);
}
export function sessionEpoch() { return epoch; }
export function setPrincipal(value: string | null) { if (principal !== value) { principal = value; epoch++; } }
export function currentPrincipal() { return principal; }
export function onUnauthorized(handler: (() => void) | null) { unauthorized = handler; }
export function registerSessionCleanup(handler: (reason: SessionCleanupReason) => Promise<void> | void) {
  cleanups.add(handler);
  return () => { cleanups.delete(handler); };
}
export async function clearPrivateState(reason: SessionCleanupReason = "depart") {
  await queryClient.cancelQueries();
  queryClient.clear();
  const results = await Promise.allSettled([...cleanups].map(fn => fn(reason)));
  if (results.some(result => result.status === "rejected")) {
    throw new Error("Some private files could not be removed. Reopen the app before switching accounts.");
  }
}
function pathOnly(path: string) {
  if (!path.startsWith("/api/") || path.startsWith("//") || path.includes("\\")) {
    throw new Error("Only trusted Bible API paths are allowed.");
  }
  return path;
}
export type ApiOptions = RequestInit & { json?: unknown };
export async function api<T = any>(path: string, options: ApiOptions = {}): Promise<T> {
  configure();
  const start = epoch;
  const { json, ...init } = options;
  try {
    const data = await customFetch<T>(pathOnly(path), {
      ...init,
      ...(json !== undefined ? { body: JSON.stringify(json) } : {}),
      credentials: Platform.OS === "web" ? "include" : "omit",
      responseType: "json",
    });
    if (start !== epoch) {
      throw new Error("Your account changed. Please try again.");
    }
    return data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401 && start === epoch) unauthorized?.();
    throw error;
  }
}
export async function authenticatedFetch(path: string, options: RequestInit = {}) {
  const start = epoch;
  const headers = new Headers(options.headers);
  const token = Platform.OS === "web" ? null : await tokenProvider();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await expoFetch(`${apiOrigin()}${pathOnly(path)}`, {
    ...options, headers, credentials: Platform.OS === "web" ? "include" : "omit",
  });
  if (start !== epoch) { await response.body?.cancel().catch(() => {}); throw new Error("Your account changed. Please try again."); }
  return response;
}
