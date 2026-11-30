import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { AppState, Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import * as Crypto from "expo-crypto";
import * as WebBrowser from "expo-web-browser";
import * as Linking from "expo-linking";
import Constants, { ExecutionEnvironment } from "expo-constants";
import { api, apiOrigin, ApiError, clearPrivateState, getSessionToken, onUnauthorized, sessionEpoch, setPrincipal, setSessionToken } from "./api";
import { nativePurchaseInProgress } from "./billing";
import { flushNativeRevocations, installationSecret, NATIVE_LEASE, queueNativeRevocation } from "./device-identity";
import "./native-files";
import "./native-notifications";

export interface NativeUser {
  id: string; createdAt: string; firstName: string | null; lastName: string | null;
  email: string | null; profileImageUrl: string | null; isAdmin: boolean; isPremium: boolean;
  billingStatus?: string; [key: string]: unknown;
}
interface AuthValue {
  user: NativeUser | null; isLoading: boolean; loading: boolean; isAuthenticated: boolean;
  ownerKey: string | null; offline: boolean; error: string | null;
  login: () => Promise<void>; logout: () => Promise<void>; refresh: () => Promise<void>; deleteAccount: () => Promise<void>;
}
const AuthContext = createContext<AuthValue | null>(null);
const SESSION = "isb.native.session";
const PENDING = "isb.native.signin";
const PROFILE = "isb.native.profile";
const keychain = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
const opaque = /^[A-Za-z0-9_-]{43}$/;
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
function encode(bytes: Uint8Array) {
  let value = "", bits = 0, buffer = 0;
  for (const byte of bytes) {
    buffer = (buffer << 8) | byte; bits += 8;
    while (bits >= 6) { bits -= 6; value += alphabet[(buffer >>> bits) & 63]; }
  }
  if (bits) value += alphabet[(buffer << (6 - bits)) & 63];
  return value;
}
const random = async () => encode(await Crypto.getRandomBytesAsync(32));
const owner = (user: NativeUser | null) => user ? `${user.id}:${user.createdAt}` : null;
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<NativeUser | null>(null);
  const [isLoading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const current = useRef<NativeUser | null>(null);
  const handling = useRef(false);
  const clearing = useRef<Promise<void> | null>(null);
  const operation = useRef(false);
  function assign(value: NativeUser | null) {
    current.current = value; setPrincipal(owner(value)); setUser(value);
  }
  async function clear() {
    if (clearing.current) return clearing.current;
    const work = (async () => {
      setSessionToken(null); assign(null); setOffline(false);
      let failure: unknown;
      if (Platform.OS !== "web") {
        try { await queueNativeRevocation(); } catch (e) { failure = e; }
        const removed = await Promise.allSettled([SESSION, PENDING, PROFILE, NATIVE_LEASE].map(key => SecureStore.deleteItemAsync(key)));
        if (removed.some(result => result.status === "rejected")) failure ??= new Error("A secure credential could not be removed.");
      }
      try { await clearPrivateState(); } catch (e) { failure ??= e; }
      if (failure) throw failure;
    })();
    clearing.current = work;
    try { await work; } finally { clearing.current = null; }
  }
  async function refresh() {
    const started = sessionEpoch();
    const credential = getSessionToken();
    const lease = Platform.OS === "web" ? null : await SecureStore.getItemAsync(NATIVE_LEASE);
    if (started !== sessionEpoch()) return;
    try {
      const value = await api<NativeUser>("/api/auth/user");
      if (started !== sessionEpoch()) return;
      if (!value.id || !value.createdAt) throw new Error("The server could not verify this account's identity.");
      if (current.current && owner(current.current) !== owner(value)) await clearPrivateState();
      assign(value); setOffline(false); setError(null);
      if (Platform.OS !== "web") {
        const cached = { id: value.id, createdAt: value.createdAt, firstName: value.firstName, lastName: value.lastName,
          email: value.email, profileImageUrl: value.profileImageUrl, isAdmin: false, isPremium: false };
        if (lease) await SecureStore.setItemAsync(PROFILE, JSON.stringify({ lease, user: cached }), keychain);
      }
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        if (started === sessionEpoch() && (current.current || getSessionToken())) await clear();
        return;
      }
      if (started !== sessionEpoch()) return;
      if (Platform.OS !== "web" && getSessionToken()) {
        const saved = await SecureStore.getItemAsync(PROFILE);
        if (saved && started === sessionEpoch() && credential === getSessionToken()) {
          const cached = JSON.parse(saved) as { lease?: string; user?: NativeUser };
          if (lease && cached.lease === lease && cached.user?.id && cached.user.createdAt) {
            assign({ ...cached.user, isAdmin: false, isPremium: false }); setOffline(true);
          }
        }
      }
      throw e;
    }
  }
  async function handleUrl(value: string) {
    const url = new URL(value);
    if (url.protocol !== "com.isb.app:" || url.hostname !== "auth" || url.port || url.username || url.password ||
        !["", "/"].includes(url.pathname) || url.hash || handling.current) return;
    const raw = await SecureStore.getItemAsync(PENDING);
    if (!raw) return;
    const pending = JSON.parse(raw) as { verifier: string; state: string; expires: number };
    const code = url.searchParams.get("code");
    if (pending.expires < Date.now() || pending.state !== url.searchParams.get("state") ||
        !opaque.test(pending.verifier) || !code || !opaque.test(code) || handling.current) return;
    handling.current = true;
    setLoading(true);
    try {
      await SecureStore.deleteItemAsync(PENDING);
      await flushNativeRevocations();
      const lease = await random();
      const result = await api<{ token: string }>("/api/native/exchange", {
        method: "POST", json: { code, verifier: pending.verifier, deviceSecret: await installationSecret(), lease },
      });
      if (!/^isb_native_[A-Za-z0-9_-]{43}$/.test(result.token)) throw new Error("The sign-in response was not valid.");
      await clearPrivateState();
      await SecureStore.deleteItemAsync(PROFILE);
      await SecureStore.setItemAsync(SESSION, result.token, keychain);
      await SecureStore.setItemAsync(NATIVE_LEASE, lease, keychain);
      setSessionToken(result.token);
      await refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Sign-in failed."); }
    finally { handling.current = false; setLoading(false); }
  }
  async function performLogout() {
    if (nativePurchaseInProgress()) throw new Error("Finish or cancel your purchase before signing out.");
    try { await api("/api/native/logout", { method: "POST" }); }
    catch { /* Offline sign-out still wipes this device; its non-secret lease is queued below. */ }
    await clear();
    await flushNativeRevocations().catch(() => {});
  }
  async function exclusive(action: () => Promise<void>) {
    if (operation.current || handling.current || clearing.current) throw new Error("Finish the sign-in or account action already in progress.");
    operation.current = true; setLoading(true); setError(null);
    try { await action(); } finally { operation.current = false; setLoading(false); }
  }
  const logout = () => exclusive(performLogout);
  const login = () => exclusive(async () => {
    if (nativePurchaseInProgress()) throw new Error("Finish or cancel your purchase before switching accounts.");
    if (Platform.OS === "web") { window.location.assign(`${apiOrigin()}/api/login`); return; }
    if (Constants.executionEnvironment === ExecutionEnvironment.StoreClient) {
      throw new Error("Secure sign-in uses this app's registered callback. Open a signed iPhone build; Expo Go cannot receive com.isb.app links.");
    }
    if (current.current || getSessionToken()) await performLogout();
    await flushNativeRevocations();
    const verifier = await random(), state = await random();
    const challenge = (await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, verifier, {
      encoding: Crypto.CryptoEncoding.BASE64,
    })).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    await SecureStore.setItemAsync(PENDING, JSON.stringify({ verifier, state, expires: Date.now() + 600_000 }), keychain);
    const result = await WebBrowser.openAuthSessionAsync(`${apiOrigin()}/api/native/login?challenge=${challenge}&state=${state}`,
      "com.isb.app://auth", { preferEphemeralSession: true });
    if (result.type === "success") await handleUrl(result.url);
    else await SecureStore.deleteItemAsync(PENDING);
  });
  const deleteAccount = () => exclusive(async () => {
    if (nativePurchaseInProgress()) throw new Error("Finish or cancel your purchase before deleting your account.");
    await api("/api/auth/account", { method: "DELETE", json: { confirm: true } });
    await clear();
    await flushNativeRevocations().catch(() => {});
  });
  useEffect(() => {
    let active = true;
    onUnauthorized(() => {
      if (getSessionToken() || current.current) void clear().catch(e => setError(e.message));
    });
    const listener = Platform.OS === "web" ? null : Linking.addEventListener("url", event => {
      void handleUrl(event.url).catch(e => setError(e.message));
    });
    void (async () => {
      try {
        if (Platform.OS !== "web") {
          await flushNativeRevocations().catch(() => {});
          const token = await SecureStore.getItemAsync(SESSION);
          if (token && /^isb_native_[A-Za-z0-9_-]{43}$/.test(token)) setSessionToken(token);
          else if (token || await SecureStore.getItemAsync(PROFILE)) await clear();
          const initial = await Linking.getInitialURL();
          if (initial?.startsWith("com.isb.app://auth")) { await handleUrl(initial); return; }
        }
        await refresh();
      } catch (e) { if (active) setError(e instanceof Error ? e.message : "Unable to restore your session."); }
      finally { if (active) setLoading(false); }
    })();
    const foreground = AppState.addEventListener("change", state => {
      if (state === "active") void flushNativeRevocations().then(() => {
        if (getSessionToken() || current.current) return refresh();
      }).catch(e => setError(e.message));
    });
    return () => { active = false; listener?.remove(); foreground.remove(); onUnauthorized(null); };
  }, []);
  return <AuthContext.Provider value={{ user, isLoading, loading: isLoading, isAuthenticated: !!user,
    ownerKey: owner(user), offline, error, login, logout, refresh, deleteAccount }}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("AuthProvider is missing.");
  return value;
}
