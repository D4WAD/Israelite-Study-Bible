import { customResponseFetch as fetch } from "@workspace/api-client-react";
import { useState, useEffect, useCallback } from "react";
import { registerPushSubscription } from "@/lib/push-subscription";

async function getVapidKey(): Promise<string | null> {
  // Always use the current server key, not a stale build-time key after rotation.
  const res = await fetch("/api/push/vapid-key", { cache: "no-store" });
  if (!res.ok) throw new Error("Push notifications are not configured. Please contact the app administrator.");
  const data = await res.json();
  return data.publicKey || null;
}

async function ensureSubscription(vapidKey: string): Promise<boolean> {
  const registration = await navigator.serviceWorker.ready;
  await registerPushSubscription(registration.pushManager, vapidKey, async subscription => {
    const response = await fetch("/api/push/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subscription }),
    });
    if (!response.ok) throw new Error("Could not register this device for notifications. Please try again.");
  });
  return true;
}

type PushState = "unsupported" | "denied" | "prompt" | "subscribed" | "unsubscribed" | "loading";

export function usePushNotifications() {
  const [state, setState] = useState<PushState>("loading");
  const [error, setError] = useState<string | null>(null);

  const checkState = useCallback(async () => {
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      setState("unsupported");
      return;
    }

    const permission = Notification.permission;
    if (permission === "denied") {
      setState("denied");
      return;
    }

    try {
      if (permission !== "granted" || localStorage.getItem("isb-push-opted-out") === "true") {
        setState("unsubscribed");
        return;
      }
      const key = await getVapidKey();
      if (!key) throw new Error("Push notifications are not configured. Please contact the app administrator.");
      await ensureSubscription(key);
      setError(null);
      setState("subscribed");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not check notification registration.");
      setState("unsubscribed");
    }
  }, []);

  useEffect(() => {
    checkState();
  }, [checkState]);

  useEffect(() => {
    if (state !== "unsubscribed" && state !== "subscribed") return;
    if (state === "unsubscribed") {
      const optedOut = localStorage.getItem("isb-push-opted-out");
      if (optedOut === "true") return;
    }

    const timer = setTimeout(async () => {
      try {
        const permission = Notification.permission;
        if (permission === "denied") return;

        if (permission === "default") {
          const alreadyPrompted = localStorage.getItem("isb-push-auto-subscribed");
          if (alreadyPrompted === "true") return;
          const result = await Notification.requestPermission();
          if (result !== "granted") {
            localStorage.setItem("isb-push-auto-subscribed", "true");
            return;
          }
        }

        const vapidKey = await getVapidKey();
        if (!vapidKey) throw new Error("Push notifications are not configured. Please contact the app administrator.");

        const success = await ensureSubscription(vapidKey);
        if (success) {
          setError(null);
          setState("subscribed");
          localStorage.setItem("isb-push-auto-subscribed", "true");
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not register notifications.");
        setState("unsubscribed");
      }
    }, state === "subscribed" ? 5000 : 1500);

    return () => clearTimeout(timer);
  }, [state]);

  const subscribe = useCallback(async () => {
    setError(null);
    setState("loading");

    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setState("denied");
        return;
      }

      const vapidKey = await getVapidKey();
      if (!vapidKey) {
        setError("Push notifications are not configured");
        setState("unsubscribed");
        return;
      }

      const success = await ensureSubscription(vapidKey);
      if (success) {
        localStorage.removeItem("isb-push-opted-out");
        localStorage.setItem("isb-push-auto-subscribed", "true");
        setState("subscribed");
      } else {
        throw new Error("Failed to subscribe");
      }
    } catch (err: any) {
      console.error("Push subscribe error:", err);
      setError(err.message || "Failed to enable notifications");
      setState("unsubscribed");
    }
  }, []);

  const unsubscribe = useCallback(async () => {
    setError(null);
    setState("loading");

    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        const response = await fetch("/api/push/unsubscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint: subscription.endpoint }),
        });
        if (!response.ok) throw new Error("Could not disable notifications. Please try again.");
        await subscription.unsubscribe();
      }
      localStorage.setItem("isb-push-opted-out", "true");
      setState("unsubscribed");
    } catch (err: any) {
      console.error("Push unsubscribe error:", err);
      setError(err.message || "Failed to disable notifications");
      await checkState();
    }
  }, [checkState]);

  return { state, error, subscribe, unsubscribe };
}
