import { useEffect, useRef, useCallback } from "react";
import { useLocation } from "wouter";

const scrollPositions = new Map<string, number>();

export function useScrollMemory() {
  const [location] = useLocation();
  const mainRef = useRef<HTMLElement | null>(null);
  const locationRef = useRef<string>(location);
  const prevLocationRef = useRef<string>(location);

  const setMainRef = useCallback((node: HTMLElement | null) => {
    if (mainRef.current) {
      mainRef.current.removeEventListener("scroll", handleScroll);
    }
    mainRef.current = node;
    if (node) {
      node.addEventListener("scroll", handleScroll, { passive: true });
    }
  }, []);

  const handleScroll = () => {
    if (mainRef.current) {
      scrollPositions.set(locationRef.current, mainRef.current.scrollTop);
    }
  };

  useEffect(() => {
    const el = mainRef.current;

    if (prevLocationRef.current !== location && el) {
      scrollPositions.set(prevLocationRef.current, el.scrollTop);
    }

    prevLocationRef.current = location;
    locationRef.current = location;

    if (!el) return;

    const saved = scrollPositions.get(location);
    if (saved !== undefined && saved > 0) {
      const restore = () => {
        if (mainRef.current) mainRef.current.scrollTop = saved;
      };
      const timers = [
        window.setTimeout(restore, 0),
        window.setTimeout(restore, 50),
        window.setTimeout(restore, 150),
      ];
      return () => timers.forEach(clearTimeout);
    } else {
      el.scrollTop = 0;
    }
  }, [location]);

  useEffect(() => {
    return () => {
      if (mainRef.current) {
        mainRef.current.removeEventListener("scroll", handleScroll);
      }
    };
  }, []);

  return { setMainRef };
}
