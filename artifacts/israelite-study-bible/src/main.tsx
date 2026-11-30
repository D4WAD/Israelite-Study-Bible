import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { initializeNative, isNativeIOS } from "./lib/native-auth";
import { queryClient } from "./lib/queryClient";
import { toast } from "./hooks/use-toast";

const root = createRoot(document.getElementById("root")!);
// One listener for the application, not one for every useAuth() consumer.
window.addEventListener("isb-native-auth", event => {
  const message = (event as CustomEvent).detail?.message;
  if (message) toast({ title: "Sign-in", description: message, variant: "destructive" });
  else void queryClient.resetQueries();
});
initializeNative().then(() => root.render(<App />)).catch(() => {
  root.render(<main role="alert" style={{ padding: "2rem" }}>Secure app initialization failed. Close the app and try again. If this continues, contact support.</main>);
});

const EXPECTED_SW_CACHE = "isb-v31-2026-11-30-native-purchases";

if (!isNativeIOS() && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then((reg) => {
        console.log("[ISB] Service worker registered:", reg.scope);

        // Force an update check on every load so new builds activate fast.
        reg.update().catch(() => {});

        // When a brand-new SW takes control, reload the page once so the
        // user immediately sees the freshly published app instead of
        // whatever HTML/JS the old SW had cached.
        let didReload = false;
        navigator.serviceWorker.addEventListener("controllerchange", () => {
          if (didReload) return;
          didReload = true;
          window.location.reload();
        });

        // If a waiting worker is found, tell it to take over right away.
        if (reg.waiting) {
          reg.waiting.postMessage({ type: "SKIP_WAITING" });
        }
        reg.addEventListener("updatefound", () => {
          const installing = reg.installing;
          if (!installing) return;
          installing.addEventListener("statechange", () => {
            if (installing.state === "installed" && navigator.serviceWorker.controller) {
              installing.postMessage({ type: "SKIP_WAITING" });
            }
          });
        });
      })
      .catch((err) => {
        console.warn("[ISB] Service worker registration failed:", err);
      });

    // The active SW also messages clients on activate so we can refresh
    // any cached image/HTML in this tab without waiting for a manual reload.
    // The SW itself owns cache eviction (its own `activate` handler deletes
    // any cache key that doesn't start with the current version), so we just
    // record what we've seen and trigger a one-time soft reload to pick up
    // the freshly activated bundle.
    navigator.serviceWorker.addEventListener("message", (event) => {
      if (event.data && event.data.type === "SW_ACTIVATED") {
        console.log("[ISB] New service worker activated:", event.data.cache);
        const seenKey = "isb-sw-cache-seen";
        const seen = localStorage.getItem(seenKey);
        if (seen !== event.data.cache && event.data.cache === EXPECTED_SW_CACHE) {
          localStorage.setItem(seenKey, event.data.cache);
          window.location.reload();
        }
      }
    });
  });
}
