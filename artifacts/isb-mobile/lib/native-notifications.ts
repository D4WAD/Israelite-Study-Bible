import { Platform } from "react-native";
import Constants, { ExecutionEnvironment } from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import * as Crypto from "expo-crypto";
import * as SecureStore from "expo-secure-store";
import { forgetNativePush, nativePushStatus, registerNativePush, testNativePush } from "@workspace/api-client-react";
import { apiOrigin, currentPrincipal, registerSessionCleanup, sessionEpoch } from "./api";
import { installationSecret } from "./device-identity";
import { createPushOwnershipLifecycle } from "./notification-ownership";

const STATE = "isb.native.notifications";
const UNLINKS = "isb.native.pending-unlinks";
const keychain = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
type Saved = { ownerScope: string; locale: "en" | "es" };
export type NativePushState = { supported: boolean; permission: string; registered: boolean; reason?: string };
const ownerScope = (owner: string) => Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, owner);
let registering: Promise<NativePushState> | null = null;
let lastScope: string | null = null;
let initialResponseRead = false;
let unlinkEdits: Promise<unknown> = Promise.resolve();
let unlinkFlight: Promise<void> | undefined;
function editUnlinks(change: (scopes: string[]) => string[]) {
  const next = unlinkEdits.then(async () => {
    const previous: string[] = JSON.parse(await SecureStore.getItemAsync(UNLINKS) ?? "[]");
    await SecureStore.setItemAsync(UNLINKS, JSON.stringify(change(previous)), keychain);
  });
  unlinkEdits = next.catch(() => {});
  return next;
}
function unavailable() {
  if (Platform.OS === "web") return "Native push notifications require the signed iPhone app, not browser notifications.";
  if (!Device.isDevice) return "Test notification delivery on a physical iPhone.";
  if (Constants.executionEnvironment === ExecutionEnvironment.StoreClient) return "Push delivery requires a signed iPhone build; Expo Go does not verify app-specific APNs delivery.";
  return null;
}
function projectId() {
  const id = Constants.easConfig?.projectId ?? Constants.expoConfig?.extra?.eas?.projectId;
  if (typeof id !== "string" || !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id)) {
    throw new Error("Push notifications are not configured for this release. The publisher must connect the Expo project and Apple push credentials.");
  }
  return id;
}
async function flushUnlinks() {
  if (Platform.OS === "web") return;
  if (unlinkFlight) return unlinkFlight;
  const work = (async () => {
    await unlinkEdits;
    const pending: string[] = JSON.parse(await SecureStore.getItemAsync(UNLINKS) ?? "[]");
    if (!pending.length) return;
    const deviceSecret = await installationSecret();
    for (const scope of pending) await forgetNativePush({ deviceSecret, ownerScope: scope }, { credentials: "omit" });
    await editUnlinks(latest => latest.filter(scope => !pending.includes(scope)));
  })();
  unlinkFlight = work;
  try { await work; } finally { unlinkFlight = undefined; }
}
export async function nativePushState(): Promise<NativePushState> {
  const reason = unavailable();
  if (reason) return { supported: false, permission: "unavailable", registered: false, reason };
  const permission = await Notifications.getPermissionsAsync();
  if (!currentPrincipal()) return { supported: true, permission: permission.status, registered: false, reason: "Sign in to connect notifications to your account." };
  try {
    apiOrigin();
    const epoch = sessionEpoch(), owner = currentPrincipal()!;
    const scope = await ownerScope(owner);
    const state = await nativePushStatus({ deviceSecret: await installationSecret() }, { credentials: "omit" });
    if (epoch !== sessionEpoch()) return { supported: true, permission: permission.status, registered: false };
    return { supported: true, permission: permission.status, registered: permission.granted && state.registered && state.ownerScope === scope };
  } catch {
    return { supported: true, permission: permission.status, registered: false, reason: "This device's server registration could not be verified. Reconnect and try again." };
  }
}
export function enableNativePush(locale: "en" | "es" = "en"): Promise<NativePushState> {
  if (registering) return registering;
  registering = (async () => {
    const reason = unavailable();
    if (reason) throw new Error(reason);
    if (!currentPrincipal()) throw new Error("Sign in before enabling notifications.");
    apiOrigin();
    const epoch = sessionEpoch(), owner = currentPrincipal()!;
    const scope = await ownerScope(owner);
    lastScope = scope;
    await flushUnlinks();
    const id = projectId();
    let permission = await Notifications.getPermissionsAsync();
    if (!permission.granted) permission = await Notifications.requestPermissionsAsync({
      ios: { allowAlert: true, allowBadge: true, allowSound: true },
    });
    if (!permission.granted) throw new Error("Notifications were not allowed. You can enable them later in iPhone Settings.");
    if (Platform.OS === "android") await Notifications.setNotificationChannelAsync("default", {
      name: "Bible study", importance: Notifications.AndroidImportance.DEFAULT,
    });
    const token = await Notifications.getExpoPushTokenAsync({ projectId: id });
    if (epoch !== sessionEpoch()) throw new Error("Your account changed. Enable notifications again.");
    const result = await registerNativePush({ deviceSecret: await installationSecret(), token: token.data, locale }, { credentials: "omit" });
    if (epoch !== sessionEpoch() || result.ownerScope !== scope || !result.registered) {
      throw new Error("Notification registration could not be verified for this account.");
    }
    await SecureStore.setItemAsync(STATE, JSON.stringify({ ownerScope: scope, locale } satisfies Saved), keychain);
    return { supported: true, permission: permission.status, registered: true };
  })().finally(() => { registering = null; });
  return registering;
}
export async function disableNativePush() {
  if (Platform.OS === "web") return;
  await registering?.catch(() => {});
  const saved: Saved | null = JSON.parse(await SecureStore.getItemAsync(STATE) ?? "null");
  const scope = saved?.ownerScope ?? lastScope;
  if (scope) {
    await editUnlinks(pending => [...new Set([...pending, scope])].slice(-24));
  }
  await SecureStore.deleteItemAsync(STATE); lastScope = null;
  await Notifications.setBadgeCountAsync(0).catch(() => {});
  // Offline cleanup retains only a scoped, non-authenticating unlink request.
  await flushUnlinks().catch(() => {});
}
export async function sendNativeTestPush() {
  const state = await nativePushState();
  if (!state.registered) throw new Error(state.reason ?? "Enable notifications for this device first.");
  return testNativePush({ deviceSecret: await installationSecret() }, { credentials: "omit" });
}
export async function reconnectNativePush() {
  if (unavailable() || !currentPrincipal()) return;
  await flushUnlinks();
  const saved: Saved | null = JSON.parse(await SecureStore.getItemAsync(STATE) ?? "null");
  const scope = await ownerScope(currentPrincipal()!);
  if (saved?.ownerScope === scope && (await Notifications.getPermissionsAsync()).granted) await enableNativePush(saved.locale);
}
export type NativeNotificationRoute = "/" | "/study-plan" | "/notifications" | "/feasts";
export function attachNativeNotificationRouting(navigate: (route: NativeNotificationRoute) => void) {
  if (Platform.OS === "web" || !currentPrincipal()) return () => {};
  const handle = async (response: Notifications.NotificationResponse) => {
    const owner = currentPrincipal(), epoch = sessionEpoch();
    if (!owner) return;
    const data = response.notification.request.content.data;
    if (data?.ownerScope !== await ownerScope(owner) || epoch !== sessionEpoch()) return;
    const route = data?.route;
    navigate(route === "/" || route === "/feasts" || route === "/study-plan" ? route : "/notifications");
  };
  const listener = Notifications.addNotificationResponseReceivedListener(response => { void handle(response); });
  if (!initialResponseRead) {
    initialResponseRead = true;
    void Notifications.getLastNotificationResponseAsync().then(response => { if (response) return handle(response); });
  }
  return () => listener.remove();
}
if (Platform.OS !== "web") {
  Notifications.setNotificationHandler({ handleNotification: async notification => {
    const owner = currentPrincipal();
    const allowed = !!owner && notification.request.content.data?.ownerScope === await ownerScope(owner);
    return { shouldShowBanner: allowed, shouldShowList: allowed, shouldPlaySound: allowed, shouldSetBadge: false };
  } });
}
const ownership = createPushOwnershipLifecycle({
  readScope: async () => {
    if (Platform.OS === "web") return null;
    const saved: Saved | null = JSON.parse(await SecureStore.getItemAsync(STATE) ?? "null");
    return saved?.ownerScope ?? lastScope;
  },
  scopeForOwner: ownerScope,
  disable: disableNativePush,
});
export const reconcileNativePushOwner = ownership.restoreOwner;
registerSessionCleanup(ownership.cleanup);
