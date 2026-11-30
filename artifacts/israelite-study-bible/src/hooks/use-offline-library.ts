import { customResponseFetch as fetch } from "@workspace/api-client-react";
import { useCallback, useEffect, useState } from "react";

export type OfflineLibraryStatus = {
  state: "unsupported" | "not-installed" | "downloading" | "partial" | "installed" | "installed-with-errors" | "error";
  completed: number;
  total: number;
  failed: number;
  error?: string;
  revision?: string;
  finishedAt?: string;
};
export type OfflineLibraryPlan = {
  requestCount: number;
  itemCount: number;
  scope: {
    books: number;
    chapters: number;
    strongsEntries: number;
    dictionaryEntries: number;
    crudensEntries: number;
    bibleVersions: string[];
  };
};

const initialStatus: OfflineLibraryStatus = {
  state: "not-installed",
  completed: 0,
  total: 0,
  failed: 0,
};

function requestId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function useOfflineLibrary(assetUrls: string[]) {
  const [status, setStatus] = useState<OfflineLibraryStatus>(
    "serviceWorker" in navigator ? initialStatus : { ...initialStatus, state: "unsupported" },
  );
  const [online, setOnline] = useState(navigator.onLine);
  const [storage, setStorage] = useState<{ usage?: number; quota?: number }>({});
  const [plan, setPlan] = useState<OfflineLibraryPlan | null>(null);
  const [persistent, setPersistent] = useState(false);

  const refreshStorage = useCallback(async () => {
    if (!navigator.storage?.estimate) return;
    try {
      setStorage(await navigator.storage.estimate());
      setPersistent(await navigator.storage.persisted?.() ?? false);
    } catch {
      // Some browsers deny storage estimates in private browsing.
    }
  }, []);

  const send = useCallback(async (type: string, extra: Record<string, unknown> = {}) => {
    if (!("serviceWorker" in navigator)) return;
    const registration = await navigator.serviceWorker.ready;
    const worker = navigator.serviceWorker.controller || registration.active;
    worker?.postMessage({ type, requestId: requestId(), ...extra });
  }, []);

  const refresh = useCallback(() => {
    void send("OFFLINE_LIBRARY_STATUS");
    void refreshStorage();
  }, [refreshStorage, send]);

  useEffect(() => {
    const handleOnline = () => setOnline(navigator.onLine);
    const handleMessage = (event: MessageEvent) => {
      const data = event.data;
      if (!data || !["OFFLINE_LIBRARY_STATUS", "OFFLINE_LIBRARY_PROGRESS", "OFFLINE_LIBRARY_RESULT"].includes(data.type)) return;
      setStatus((previous) => ({
        ...previous,
        state: data.state || previous.state,
        completed: data.completed ?? previous.completed,
        total: data.total ?? previous.total,
        failed: data.failed ?? previous.failed,
        error: data.error,
        revision: data.revision ?? previous.revision,
        finishedAt: data.finishedAt ?? previous.finishedAt,
      }));
      if (data.type === "OFFLINE_LIBRARY_RESULT") void refreshStorage();
    };
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOnline);
    navigator.serviceWorker?.addEventListener("message", handleMessage);
    refresh();
    fetch("/api/offline-library/manifest")
      .then((response) => response.ok ? response.json() : null)
      .then((data) => data && setPlan(data))
      .catch(() => {});
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOnline);
      navigator.serviceWorker?.removeEventListener("message", handleMessage);
    };
  }, [refresh, refreshStorage]);

  return {
    status,
    online,
    storage,
    persistent,
    plan,
    start: async () => {
      // Ask from the user's button press, where browsers can grant protection
      // against automatic eviction. A refusal does not prevent downloading.
      try {
        setPersistent(await navigator.storage?.persist?.() ?? false);
      } catch {}
      const loadedShellAssets = performance
        .getEntriesByType("resource")
        .map((entry) => entry.name)
        .filter((url) => {
          const parsed = new URL(url, window.location.href);
          return parsed.origin === window.location.origin && /\.(?:js|css)(?:$|\?)/.test(parsed.pathname);
        })
        .map((url) => new URL(url, window.location.href).pathname);
      return send("OFFLINE_LIBRARY_START", {
        assetUrls: [...new Set([...assetUrls, ...loadedShellAssets])],
        refreshExisting: status.state === "installed",
      });
    },
    cancel: () => send("OFFLINE_LIBRARY_CANCEL"),
    remove: () => send("OFFLINE_LIBRARY_REMOVE"),
    refresh,
  };
}
