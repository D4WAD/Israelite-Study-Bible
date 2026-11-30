import { customResponseFetch as fetch } from "@workspace/api-client-react";
import { useEffect, useRef } from "react";
import { useLocation } from "wouter";

const URL_TO_PANEL: Record<string, string> = {
  "/": "read",
  "/bible-ai": "bible-ai",
  "/search": "search",
  "/strongs": "strongs",
  "/dictionary": "dictionary",
  "/crudens": "crudens",
  "/kings": "kings",
  "/prophets": "prophets",
  "/maps": "maps",
  "/feasts": "feasts",
  "/laws": "laws",
  "/lashawan-qadash": "lashawan",
  "/name-translator": "translator",
  "/yahawashi": "yahawashi",
  "/clean-check": "clean-check",
  "/music": "music",
  "/community": "community",
  "/bookmarks": "bookmarks",
  "/notifications": "notifications",
  "/customize": "customize",
  "/admin": "admin",
};

export function usePageTracking() {
  const [location] = useLocation();
  const lastTracked = useRef("");

  useEffect(() => {
    const panelId = URL_TO_PANEL[location] || location.replace(/^\//, "") || "read";
    if (panelId === lastTracked.current) return;
    lastTracked.current = panelId;

    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ panelId }),
      credentials: "include",
    }).catch(() => {});
  }, [location]);
}
