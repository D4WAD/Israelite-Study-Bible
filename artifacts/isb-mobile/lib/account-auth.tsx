import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { AppState, Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import { useAuth as useClerkAuth, useUser } from "@clerk/expo";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { api, clearPrivateState, setMobileTokenProvider, setPrincipal } from "./api";
import { nativePurchaseInProgress } from "./billing";
import "./native-files";
import { reconcileNativePushOwner } from "./native-notifications";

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
const AccountContext = createContext<AuthValue | null>(null);

// Clerk owns authentication. This layer only overlays server-authoritative app
// roles/generation and coordinates private files, audio, billing and push cleanup.
export function AccountProvider({ children }: { children: React.ReactNode }) {
  const clerk = useClerkAuth();
  const { user: identity } = useUser();
  const router = useRouter();
  const key = clerk.sessionId ?? "anonymous";
  const [readySession, setReadySession] = useState<string | null>(null);
  const [cleanupError, setCleanupError] = useState<string | null>(null);
  const work = useRef<Promise<unknown>>(Promise.resolve());
  const activeKey = useRef(key);
  activeKey.current = key;
  useEffect(() => {
    setMobileTokenProvider(() => clerk.getToken());
  }, [clerk.getToken]);
  useEffect(() => {
    let live = true;
    setPrincipal(null);
    work.current = work.current.catch(() => {}).then(async () => {
      // A provider mount/session refresh is NOT a sign-out. Keep consent until
      // the verified account generation is known, then reconcile its scope.
      await clearPrivateState("restore");
      await reconcileNativePushOwner(clerk.isLoaded && !clerk.isSignedIn ? null : undefined, () => live);
      // Erase retired OIDC credentials rather than accidentally reusing them.
      if (Platform.OS !== "web") await Promise.all([
        "isb.native.session", "isb.native.signin", "isb.native.profile",
        "isb.native.lease", "isb.native.pending-revocations",
      ].map(value => SecureStore.deleteItemAsync(value)));
      if (live) { setCleanupError(null); setReadySession(key); }
    }).catch(error => { if (live) setCleanupError(error instanceof Error ? error.message : "Private data cleanup failed."); });
    return () => { live = false; };
  }, [key, clerk.isLoaded, clerk.isSignedIn]);
  const profile = useQuery<NativeUser>({
    queryKey: ["/api/account", key],
    enabled: !!clerk.isLoaded && !!clerk.isSignedIn && readySession === key,
    retry: false, staleTime: 30_000,
    queryFn: async () => {
      const value = await api<NativeUser>("/api/account");
      if (activeKey.current !== key) throw new Error("Your account changed. Please try again.");
      if (!value.id || !value.createdAt) throw new Error("Your study account could not be verified.");
      await reconcileNativePushOwner(`${value.id}:${value.createdAt}`, () => activeKey.current === key);
      if (activeKey.current !== key) throw new Error("Your account changed. Please try again.");
      setPrincipal(`${value.id}:${value.createdAt}`);
      return value;
    },
  });
  const account = readySession === key && clerk.isSignedIn && !profile.isError ? profile.data ?? null : null;
  const user: NativeUser | null = account ? {
    ...account,
    firstName: identity?.firstName ?? account.firstName,
    lastName: identity?.lastName ?? account.lastName,
    email: identity?.primaryEmailAddress?.emailAddress ?? account.email,
    profileImageUrl: identity?.imageUrl ?? null,
  } : null;
  const ownerKey = user ? `${user.id}:${user.createdAt}` : null;
  useEffect(() => { setPrincipal(ownerKey); }, [ownerKey]);
  const refresh = async () => {
    if (!clerk.isLoaded || !clerk.isSignedIn || readySession !== key) return;
    await identity?.reload();
    if (Platform.OS !== "web") await clerk.getToken({ skipCache: true });
    const result = await profile.refetch();
    if (result.error) throw result.error;
  };
  useEffect(() => {
    const listener = AppState.addEventListener("change", state => {
      if (state === "active" && clerk.isSignedIn && readySession === key) void profile.refetch();
    });
    return () => listener.remove();
  }, [clerk.isSignedIn, readySession, key]);
  const logout = async () => {
    if (nativePurchaseInProgress()) throw new Error("Finish or cancel your purchase before signing out.");
    setReadySession(null);
    setPrincipal(null);
    await clearPrivateState();
    await clerk.signOut();
    router.replace("/");
  };
  const login = async () => {
    if (nativePurchaseInProgress()) throw new Error("Finish or cancel your purchase before signing in.");
    if (cleanupError) throw new Error(cleanupError);
    router.push("/sign-in");
  };
  const deleteAccount = async () => {
    if (nativePurchaseInProgress()) throw new Error("Finish or cancel your purchase before deleting your account.");
    await api("/api/auth/account", { method: "DELETE", json: { confirm: true } });
    setReadySession(null); setPrincipal(null);
    await clearPrivateState();
    await clerk.signOut().catch(() => {});
  };
  const isLoading = !cleanupError && (!clerk.isLoaded || readySession !== key || (!!clerk.isSignedIn && profile.isPending));
  const error = cleanupError ?? (profile.error instanceof Error ? profile.error.message : null);
  return <AccountContext.Provider value={{ user, ownerKey, isLoading, loading: isLoading,
    isAuthenticated: !!user, offline: false, error, login, logout, refresh, deleteAccount }}>{children}</AccountContext.Provider>;
}
export function useAuth() {
  const value = useContext(AccountContext);
  if (!value) throw new Error("AccountProvider is missing.");
  return value;
}
