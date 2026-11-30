import { customResponseFetch as fetch } from "@workspace/api-client-react";
import { createContext, useContext, useState, useCallback, useEffect } from "react";
import { BookOpen, BookText, Search, Library, BookMarked, Crown, Scroll, Globe, CalendarDays, ListChecks, Scale, Languages, Keyboard, Users, Bell, Bookmark, Sparkles, Bot, ScanLine, Radio, UsersRound, Feather, Hourglass, Type } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface PanelDef {
  id: string;
  title: string;
  shortTitle: string;
  url: string;
  icon: LucideIcon;
  fixed?: boolean;
}

export const ALL_PANELS: PanelDef[] = [
  { id: "read", title: "Read Bible", shortTitle: "Read", url: "/", icon: BookOpen, fixed: true },
  { id: "study-plan", title: "Bible Study Plan", shortTitle: "Study Plan", url: "/study-plan", icon: CalendarDays },
  { id: "study-progress", title: "Bible Study Progress", shortTitle: "Progress", url: "/study-progress", icon: ListChecks },
  { id: "bible-ai", title: "Bible AI", shortTitle: "Bible AI", url: "/bible-ai", icon: Bot },
  { id: "search", title: "Search", shortTitle: "Search", url: "/search", icon: Search },
  { id: "strongs", title: "Strong's Concordance", shortTitle: "Strong's", url: "/strongs", icon: BookText },
  { id: "dictionary", title: "Dictionary", shortTitle: "Dictionary", url: "/dictionary", icon: Library },
  { id: "crudens", title: "Cruden's Concordance", shortTitle: "Cruden's", url: "/crudens", icon: BookMarked },
  { id: "kings", title: "Kings of Yasharahla/Ephraim (Ahparyam) & Judah (Yahawadah)", shortTitle: "Kings", url: "/kings", icon: Crown },
  { id: "prophets", title: "Prophets of Scripture", shortTitle: "Prophets", url: "/prophets", icon: Scroll },
  { id: "maps", title: "Biblical Maps", shortTitle: "Maps", url: "/maps", icon: Globe },
  { id: "feasts", title: "Feast Days", shortTitle: "Feasts", url: "/feasts", icon: CalendarDays },
  { id: "laws", title: "Laws of Moses", shortTitle: "Laws", url: "/laws", icon: Scale },
  { id: "yahawashi", title: "Yahawashi", shortTitle: "Yahawashi", url: "/yahawashi", icon: Sparkles },
  { id: "disciples", title: "12 Disciples", shortTitle: "Disciples", url: "/disciples", icon: UsersRound },
  { id: "paul", title: "Saul/Paul (Sha'ahwala/Inayawa)", shortTitle: "Saul/Paul", url: "/paul", icon: Feather },
  { id: "david", title: "King David (Dawad)", shortTitle: "King David", url: "/david", icon: Crown },
  { id: "history", title: "Israelite History", shortTitle: "History", url: "/history", icon: Hourglass },
  { id: "lashawan", title: "Learn Lashawan Qadash", shortTitle: "Lashawan", url: "/lashawan-qadash", icon: Languages },
  { id: "original-translator", title: "Original-Text Translator", shortTitle: "Translator", url: "/translator", icon: Type },
  { id: "translator", title: "Study Keyboard", shortTitle: "Keyboard", url: "/name-translator", icon: Keyboard },
  { id: "bookmarks", title: "Notes & Bookmarks", shortTitle: "Notes", url: "/bookmarks", icon: Bookmark },
  { id: "clean-check", title: "Clean or Unclean?", shortTitle: "Clean?", url: "/clean-check", icon: ScanLine },
  { id: "music", title: "Truth Muzic Radio", shortTitle: "Music", url: "/music", icon: Radio },
  { id: "community", title: "Community", shortTitle: "Community", url: "/community", icon: Users },
  { id: "notifications", title: "Notifications", shortTitle: "Notifications", url: "/notifications", icon: Bell },
];

const DEFAULT_ORDER = ALL_PANELS.map((p) => p.id);

interface LayoutPrefs {
  order: string[];
  hidden: string[];
}

const STORAGE_KEY = "isb_layout";

function validatePrefs(parsed: LayoutPrefs): LayoutPrefs {
  if (!Array.isArray(parsed.order) || !Array.isArray(parsed.hidden)) {
    return { order: DEFAULT_ORDER, hidden: [] };
  }
  const knownIds = new Set(ALL_PANELS.map((p) => p.id));
  const validOrder = parsed.order.filter((id) => knownIds.has(id));
  const missing = DEFAULT_ORDER.filter((id) => !validOrder.includes(id));
  return {
    order: [...validOrder, ...missing],
    hidden: parsed.hidden.filter((id) => knownIds.has(id) && !ALL_PANELS.find((p) => p.id === id)?.fixed),
  };
}

function loadPrefs(): LayoutPrefs {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return { order: DEFAULT_ORDER, hidden: [] };
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return validatePrefs(JSON.parse(raw) as LayoutPrefs);
    }
  } catch {}
  return { order: DEFAULT_ORDER, hidden: [] };
}

function savePrefs(prefs: LayoutPrefs) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {}
}

interface LayoutContextValue {
  panels: PanelDef[];
  allPanels: PanelDef[];
  order: string[];
  hidden: Set<string>;
  moveUp: (id: string) => void;
  moveDown: (id: string) => void;
  toggleVisibility: (id: string) => void;
  resetLayout: () => void;
  isDefault: boolean;
}

const LayoutContext = createContext<LayoutContextValue | null>(null);

export function LayoutProvider({ children }: { children: React.ReactNode }) {
  const [prefs, setPrefs] = useState<LayoutPrefs>(loadPrefs);
  const [defaultLoaded, setDefaultLoaded] = useState(false);

  useEffect(() => {
    const hasLocalPrefs = !!localStorage.getItem(STORAGE_KEY);
    if (!hasLocalPrefs && !defaultLoaded) {
      fetch("/api/default-layout")
        .then((r) => r.json())
        .then((data) => {
          if (data && data.order) {
            const validated = validatePrefs(data);
            setPrefs(validated);
            savePrefs(validated);
          }
        })
        .catch(() => {})
        .finally(() => setDefaultLoaded(true));
    } else {
      setDefaultLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (defaultLoaded) savePrefs(prefs);
  }, [prefs, defaultLoaded]);

  const hiddenSet = new Set(prefs.hidden);

  const panels = prefs.order
    .filter((id) => !hiddenSet.has(id))
    .map((id) => ALL_PANELS.find((p) => p.id === id))
    .filter((p): p is PanelDef => p !== undefined);

  const moveUp = useCallback((id: string) => {
    setPrefs((prev) => {
      const idx = prev.order.indexOf(id);
      if (idx <= 0) return prev;
      const fixed = ALL_PANELS.find((p) => p.id === id)?.fixed;
      if (fixed) return prev;
      const prevItem = ALL_PANELS.find((p) => p.id === prev.order[idx - 1]);
      if (prevItem?.fixed) return prev;
      const newOrder = [...prev.order];
      [newOrder[idx - 1], newOrder[idx]] = [newOrder[idx], newOrder[idx - 1]];
      return { ...prev, order: newOrder };
    });
  }, []);

  const moveDown = useCallback((id: string) => {
    setPrefs((prev) => {
      const idx = prev.order.indexOf(id);
      if (idx < 0 || idx >= prev.order.length - 1) return prev;
      const panel = ALL_PANELS.find((p) => p.id === id);
      if (panel?.fixed) return prev;
      const nextItem = ALL_PANELS.find((p) => p.id === prev.order[idx + 1]);
      if (nextItem?.fixed) return prev;
      const newOrder = [...prev.order];
      [newOrder[idx], newOrder[idx + 1]] = [newOrder[idx + 1], newOrder[idx]];
      return { ...prev, order: newOrder };
    });
  }, []);

  const toggleVisibility = useCallback((id: string) => {
    const panel = ALL_PANELS.find((p) => p.id === id);
    if (panel?.fixed) return;
    setPrefs((prev) => {
      const isHidden = prev.hidden.includes(id);
      return {
        ...prev,
        hidden: isHidden ? prev.hidden.filter((h) => h !== id) : [...prev.hidden, id],
      };
    });
  }, []);

  const resetLayout = useCallback(() => {
    setPrefs({ order: DEFAULT_ORDER, hidden: [] });
  }, []);

  const isDefault =
    prefs.hidden.length === 0 &&
    prefs.order.every((id, i) => id === DEFAULT_ORDER[i]) &&
    prefs.order.length === DEFAULT_ORDER.length;

  return (
    <LayoutContext.Provider
      value={{ panels, allPanels: ALL_PANELS, order: prefs.order, hidden: hiddenSet, moveUp, moveDown, toggleVisibility, resetLayout, isDefault }}
    >
      {children}
    </LayoutContext.Provider>
  );
}

export function useLayout() {
  const ctx = useContext(LayoutContext);
  if (!ctx) throw new Error("useLayout must be used within LayoutProvider");
  return ctx;
}
