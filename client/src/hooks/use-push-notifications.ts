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
    if (state !== "unsubscribed") return;
    const dismissed = localStorage.getItem("isb-push-opted-out");
    if (dismissed === "true") return;
    const autoSubscribed = localStorage.getItem("isb-push-auto-subscribed");
    if (autoSubscribed === "true") return;

    const timer = setTimeout(async () => {
      try {
        const permission = Notification.permission;
        if (permission === "denied") return;

        if (permission === "default") {
          const result = await Notification.requestPermission();
          if (result !== "granted") return;
        }

        let vapidKey = import.meta.env.VITE_VAPID_PUBLIC_KEY;
        if (!vapidKey) {
          try {
            const res = await fetch("/api/push/vapid-key");
            const data = await res.json();
            vapidKey = data.publicKey;
          } catch { return; }
        }
        if (!vapidKey) return;

        const registration = await navigator.serviceWorker.ready;
        const existing = await registration.pushManager.getSubscription();
        if (existing) {
          setState("subscribed");
          localStorage.setItem("isb-push-auto-subscribed", "true");
          return;
        }

        const subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidKey),
        });

        await fetch("/api/push/subscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ subscription: subscription.toJSON() }),
        });

        setState("subscribed");
        localStorage.setItem("isb-push-auto-subscribed", "true");
      } catch {
      }
    }, 2000);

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

      let vapidKey = import.meta.env.VITE_VAPID_PUBLIC_KEY;
      if (!vapidKey) {
        try {
          const res = await fetch("/api/push/vapid-key");
          const data = await res.json();
          vapidKey = data.publicKey;
        } catch {}
      }
      if (!vapidKey) {
        setError("Push notifications are not configured");
        setState("unsubscribed");
        return;
      }

      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidKey),
      });

      await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscription: subscription.toJSON() }),
      });

      localStorage.removeItem("isb-push-opted-out");
      localStorage.setItem("isb-push-auto-subscribed", "true");
      setState("subscribed");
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
