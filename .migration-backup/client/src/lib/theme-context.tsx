import { createContext, useContext, useEffect, useState, useCallback } from "react";

type ThemeMode = "light" | "dark";

interface ThemeState {
  mode: ThemeMode;
  accentColor: string | null;
}

interface ThemeContextValue {
  mode: ThemeMode;
  accentColor: string | null;
  setMode: (mode: ThemeMode) => void;
  setAccentColor: (hex: string | null) => void;
  resetTheme: () => void;
}

const STORAGE_KEY = "isb_theme";

const DEFAULT_STATE: ThemeState = { mode: "light", accentColor: null };

function loadTheme(): ThemeState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch {}
  return DEFAULT_STATE;
}

function saveTheme(state: ThemeState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function hexToHSL(hex: string): { h: number; s: number; l: number } {
  hex = hex.replace("#", "");
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function hslString(h: number, s: number, l: number): string {
  return `${h} ${s}% ${l}%`;
}

function applyAccentColor(hex: string | null, mode: ThemeMode) {
  const root = document.documentElement;

  if (!hex) {
    root.style.removeProperty("--primary");
    root.style.removeProperty("--primary-foreground");
    root.style.removeProperty("--ring");
    root.style.removeProperty("--sidebar-primary");
    root.style.removeProperty("--sidebar-primary-foreground");
    root.style.removeProperty("--sidebar-ring");
    return;
  }

  const { h, s, l } = hexToHSL(hex);

  if (mode === "dark") {
    const lightened = Math.min(l + 15, 75);
    root.style.setProperty("--primary", hslString(h, s, lightened));
    root.style.setProperty("--primary-foreground", hslString(h, 15, 12));
    root.style.setProperty("--ring", hslString(h, s, lightened));
    root.style.setProperty("--sidebar-primary", hslString(h, s, lightened));
    root.style.setProperty("--sidebar-primary-foreground", hslString(h, 15, 12));
    root.style.setProperty("--sidebar-ring", hslString(h, s, lightened));
  } else {
    root.style.setProperty("--primary", hslString(h, s, Math.min(l, 50)));
    root.style.setProperty("--primary-foreground", hslString(h, 33, 96));
    root.style.setProperty("--ring", hslString(h, s, Math.min(l, 50)));
    root.style.setProperty("--sidebar-primary", hslString(h, s, Math.min(l, 50)));
    root.style.setProperty("--sidebar-primary-foreground", hslString(h, 33, 96));
    root.style.setProperty("--sidebar-ring", hslString(h, s, Math.min(l, 50)));
  }
}

function applyMode(mode: ThemeMode) {
  if (mode === "dark") {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ThemeState>(loadTheme);

  useEffect(() => {
    applyMode(state.mode);
    applyAccentColor(state.accentColor, state.mode);
    saveTheme(state);
  }, [state]);

  const setMode = useCallback((mode: ThemeMode) => {
    setState((prev) => ({ ...prev, mode }));
  }, []);

  const setAccentColor = useCallback((hex: string | null) => {
    setState((prev) => ({ ...prev, accentColor: hex }));
  }, []);

  const resetTheme = useCallback(() => {
    setState(DEFAULT_STATE);
  }, []);

  return (
    <ThemeContext.Provider value={{ mode: state.mode, accentColor: state.accentColor, setMode, setAccentColor, resetTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
