import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then((reg) => {
        console.log("[Lumina] Service worker registered:", reg.scope);
      })
      .catch((err) => {
        console.warn("[Lumina] Service worker registration failed:", err);
      });
  });
}
