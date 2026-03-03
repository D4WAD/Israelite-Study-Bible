import { useState, useEffect, useCallback } from "react";
import { apiRequest } from "@/lib/queryClient";

export type LocationData = {
  lat: number;
  lng: number;
};

export type LocationState = "disabled" | "loading" | "enabled" | "denied" | "unsupported";

export function useLocation() {
  const [state, setState] = useState<LocationState>("disabled");
  const [location, setLocation] = useState<LocationData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!("geolocation" in navigator)) {
      setState("unsupported");
      return;
    }

    const enabled = localStorage.getItem("isb-location-enabled");
    const storedLat = localStorage.getItem("isb-location-lat");
    const storedLng = localStorage.getItem("isb-location-lng");

    if (enabled === "true" && storedLat && storedLng) {
      const lat = parseFloat(storedLat);
      const lng = parseFloat(storedLng);
      if (!isNaN(lat) && !isNaN(lng)) {
        setLocation({ lat, lng });
        setState("enabled");
      }
    }
  }, []);

  const saveToServer = useCallback(async (lat: number, lng: number) => {
    try {
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      await apiRequest("POST", "/api/user-location", { lat, lng, timezone });
    } catch {}
  }, []);

  const enable = useCallback(async () => {
    if (!("geolocation" in navigator)) {
      setState("unsupported");
      return;
    }

    setState("loading");
    setError(null);

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: false,
          timeout: 15000,
          maximumAge: 300000,
        });
      });

      const lat = position.coords.latitude;
      const lng = position.coords.longitude;

      localStorage.setItem("isb-location-enabled", "true");
      localStorage.setItem("isb-location-lat", String(lat));
      localStorage.setItem("isb-location-lng", String(lng));

      setLocation({ lat, lng });
      setState("enabled");

      saveToServer(lat, lng);
    } catch (err: any) {
      if (err.code === 1) {
        setState("denied");
        setError("Location permission denied");
      } else {
        setState("disabled");
        setError("Could not get location");
      }
    }
  }, [saveToServer]);

  const disable = useCallback(() => {
    localStorage.removeItem("isb-location-enabled");
    localStorage.removeItem("isb-location-lat");
    localStorage.removeItem("isb-location-lng");
    setLocation(null);
    setState("disabled");
    setError(null);

    apiRequest("POST", "/api/user-location", { lat: null, lng: null }).catch(() => {});
  }, []);

  const refresh = useCallback(async () => {
    if (state !== "enabled") return;
    setState("loading");

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: false,
          timeout: 15000,
          maximumAge: 0,
        });
      });

      const lat = position.coords.latitude;
      const lng = position.coords.longitude;

      localStorage.setItem("isb-location-lat", String(lat));
      localStorage.setItem("isb-location-lng", String(lng));

      setLocation({ lat, lng });
      setState("enabled");

      saveToServer(lat, lng);
    } catch {
      setState("enabled");
    }
  }, [state, saveToServer]);

  return { state, location, error, enable, disable, refresh };
}
