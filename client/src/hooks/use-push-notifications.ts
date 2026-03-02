import { useState, useEffect, useCallback } from "react";

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

async function getVapidKey(): Promise<string | null> {
  let vapidKey = import.meta.env.VITE_VAPID_PUBLIC_KEY;
  if (!vapidKey) {
    try {
      const res = await fetch("/api/push/vapid-key");
      const data = await res.json();
      vapidKey = data.publicKey;
    } catch {
      return null;
    }
  }
  return vapidKey || null;
}

async function ensureSubscription(vapidKey: string): Promise<boolean> {
  try {
    const registration = await navigator.serviceWorker.ready;
    let subscription = await registration.pushManager.getSubscription();

    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidKey),
      });
    }

    await fetch("/api/push/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subscription: subscription.toJSON() }),
    });

    return true;
  } catch {
    return false;
  }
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
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      setState(subscription ? "subscribed" : "unsubscribed");
    } catch {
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
        if (!vapidKey) return;

        const success = await ensureSubscription(vapidKey);
        if (success) {
          setState("subscribed");
          localStorage.setItem("isb-push-auto-subscribed", "true");
        }
      } catch {}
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
        await fetch("/api/push/unsubscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint: subscription.endpoint }),
        });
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
