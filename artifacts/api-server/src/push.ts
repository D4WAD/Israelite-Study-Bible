import webpush from "web-push";
import { storage } from "./storage";
import { sendNativePushToUser, sendNativePushToAll, nativeNotificationUserIds } from "./native-push";

const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY || "";
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY || "";

let configured = false;
try {
  if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
    webpush.setVapidDetails("mailto:isb@example.com", VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
    configured = true;
  }
} catch {
  console.error("[push] Invalid notification key configuration; push delivery is disabled.");
}
if (!configured) console.warn("[push] Notifications are unavailable until a valid VAPID key pair is configured.");

export function getPushPublicKey(): string | null {
  return configured ? VAPID_PUBLIC_KEY : null;
}

export async function notificationUserIds() {
  const browser = await storage.getAllPushSubscriptions();
  return [...new Set([...browser.map(sub => sub.userId), ...await nativeNotificationUserIds()])];
}

export async function sendPushToUser(userId: string, payload: { title: string; body: string; url?: string; icon?: string; tag?: string; ttl?: number; renotify?: boolean }) {
  const native = await sendNativePushToUser(userId, payload);
  const result = { configured: configured || native.configured, delivered: native.delivered, failed: native.failed };
  if (!configured) return result;

  const subs = await storage.getPushSubscriptions(userId);
  if (subs.length === 0) return result;

  const data = JSON.stringify({
    title: payload.title,
    body: payload.body,
    url: payload.url || "/notifications",
    icon: payload.icon || "/icon-192.png",
    tag: payload.tag,
    renotify: payload.renotify,
  });

  for (const sub of subs) {
    try {
      await webpush.sendNotification(
        {
          endpoint: sub.endpoint,
          keys: { p256dh: sub.p256dh, auth: sub.auth },
        },
        data,
        { TTL: payload.ttl ?? 86400, timeout: 10_000 }
      );
      result.delivered++;
    } catch (err: any) {
      if (err.statusCode === 410 || err.statusCode === 404) {
        await storage.deletePushSubscriptionByEndpoint(sub.endpoint);
      } else {
        result.failed++;
        console.error("[push] Delivery failed", { status: err.statusCode || "unknown" });
      }
    }
  }
  return result;
}

export async function sendPushToAll(payload: { title: string; body: string; url?: string; icon?: string }) {
  await sendNativePushToAll(payload);
  if (!configured) return;

  const allSubs = await storage.getAllPushSubscriptions();
  if (allSubs.length === 0) return;

  const data = JSON.stringify({
    title: payload.title,
    body: payload.body,
    url: payload.url || "/notifications",
    icon: payload.icon || "/icon-192.png",
  });

  const seen = new Set<string>();
  for (const sub of allSubs) {
    if (seen.has(sub.endpoint)) continue;
    seen.add(sub.endpoint);
    try {
      await webpush.sendNotification(
        {
          endpoint: sub.endpoint,
          keys: { p256dh: sub.p256dh, auth: sub.auth },
        },
        data
      );
    } catch (err: any) {
      if (err.statusCode === 410 || err.statusCode === 404) {
        await storage.deletePushSubscriptionByEndpoint(sub.endpoint);
      } else {
        console.error("[push] Delivery failed", { status: err.statusCode || "unknown" });
      }
    }
  }
}
