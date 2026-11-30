import { Platform } from "react-native";
import * as Crypto from "expo-crypto";
import * as SecureStore from "expo-secure-store";
import { revokeNativeSession } from "@workspace/api-client-react";
import { apiOrigin } from "./api";

const DEVICE = "isb.native.installation";
const REVOKE = "isb.native.pending-revocations";
export const NATIVE_LEASE = "isb.native.lease";
const options = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
let identity: Promise<string> | undefined;
let edits: Promise<unknown> = Promise.resolve();
function editQueue(change: (leases: string[]) => string[]) {
  const next = edits.then(async () => {
    const previous: string[] = JSON.parse(await SecureStore.getItemAsync(REVOKE) ?? "[]");
    await SecureStore.setItemAsync(REVOKE, JSON.stringify(change(previous)), options);
  });
  edits = next.catch(() => {});
  return next;
}
export function installationSecret(): Promise<string> {
  if (Platform.OS === "web") throw new Error("Native device identity is unavailable on the web.");
  return identity ??= (async () => {
    const saved = await SecureStore.getItemAsync(DEVICE);
    if (saved && /^[a-f0-9]{64}$/.test(saved)) return saved;
    const secret = Array.from(await Crypto.getRandomBytesAsync(32), value => value.toString(16).padStart(2, "0")).join("");
    await SecureStore.setItemAsync(DEVICE, secret, options);
    return secret;
  })().catch(error => { identity = undefined; throw error; });
}
export async function queueNativeRevocation() {
  if (Platform.OS === "web") return;
  const lease = await SecureStore.getItemAsync(NATIVE_LEASE);
  if (!lease || !/^[A-Za-z0-9_-]{43}$/.test(lease)) return;
  // These are non-authenticating lease IDs, never bearer credentials.
  await editQueue(previous => [...new Set([...previous, lease])].slice(-24));
}
let flushing: Promise<void> | undefined;
export async function flushNativeRevocations() {
  if (Platform.OS === "web") return;
  if (flushing) return flushing;
  const work = (async () => {
    const pending: string[] = JSON.parse(await SecureStore.getItemAsync(REVOKE) ?? "[]");
    if (!pending.length) return;
    apiOrigin();
    const deviceSecret = await installationSecret();
    for (const lease of pending) await revokeNativeSession({ deviceSecret, lease }, { credentials: "omit" });
    // Keep any lease queued while the network requests were running.
    await editQueue(latest => latest.filter(lease => !pending.includes(lease)));
  })();
  flushing = work;
  try { await work; } finally { flushing = undefined; }
}
