import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);

if ("serviceWorker" in navigator) {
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
    navigator.serviceWorker.addEventListener("message", (event) => {
      if (event.data && event.data.type === "SW_ACTIVATED") {
        console.log("[ISB] New service worker activated:", event.data.cache);
      }
    });
  });
}
