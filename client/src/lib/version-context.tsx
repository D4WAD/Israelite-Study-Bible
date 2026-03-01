import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react";
import { useLanguage } from "@/lib/i18n";

export type BibleVersion = "isb" | "kjv" | "nlt" | "niv" | "esv" | "gnt" | "isb-es" | "rv1960" | "nvi-es" | "lbla";

interface VersionContextType {
  version: BibleVersion;
  setVersion: (v: BibleVersion) => void;
  label: string;
  displayBookName: (name: string) => string;
  isSpanish: boolean;
}

function stripTransliteration(name: string): string {
  return name.replace(/\s*\([^)]+\)\s*$/, "").trim();
}

const VERSION_LABELS: Record<BibleVersion, string> = {
  isb: "ISB Edition",
  kjv: "KJV with Apocrypha",
  nlt: "New Living Translation",
  niv: "New International Version",
  esv: "English Standard Version",
  gnt: "Good News Translation",
  "isb-es": "ISB Edición Española",
  rv1960: "Reina-Valera 1960",
  "nvi-es": "Nueva Versión Internacional",
  lbla: "La Biblia de las Américas",
};

const ENGLISH_VERSIONS: BibleVersion[] = ["isb", "kjv", "nlt", "niv", "esv", "gnt"];
const SPANISH_VERSIONS: BibleVersion[] = ["isb-es", "rv1960", "nvi-es", "lbla"];

const ALL_VALID_VERSIONS = new Set<string>([...ENGLISH_VERSIONS, ...SPANISH_VERSIONS]);

const VersionContext = createContext<VersionContextType>({
  version: "isb",
  setVersion: () => {},
  label: "ISB Edition",
  displayBookName: (n) => n,
  isSpanish: false,
});

export function VersionProvider({ children }: { children: ReactNode }) {
  const { language } = useLanguage();

  const [version, setVersionState] = useState<BibleVersion>(() => {
    const saved = localStorage.getItem("isb-bible-version");
    if (saved && ALL_VALID_VERSIONS.has(saved)) return saved as BibleVersion;
    return "isb";
  });

  useEffect(() => {
    const isCurrentSpanish = SPANISH_VERSIONS.includes(version);
    const isCurrentEnglish = ENGLISH_VERSIONS.includes(version);
    if (language === "es" && isCurrentEnglish) {
      const mapped: Record<string, BibleVersion> = { isb: "isb-es", kjv: "rv1960", nlt: "rv1960", niv: "nvi-es", esv: "lbla", gnt: "rv1960" };
      const newVersion = mapped[version] || "isb-es";
      setVersionState(newVersion);
      localStorage.setItem("isb-bible-version", newVersion);
    } else if (language === "en" && isCurrentSpanish) {
      const mapped: Record<string, BibleVersion> = { "isb-es": "isb", rv1960: "kjv", "nvi-es": "niv", lbla: "esv" };
      const newVersion = mapped[version] || "isb";
      setVersionState(newVersion);
      localStorage.setItem("isb-bible-version", newVersion);
    }
  }, [language]);

  const setVersion = useCallback((v: BibleVersion) => {
    setVersionState(v);
    localStorage.setItem("isb-bible-version", v);
  }, []);

  const label = VERSION_LABELS[version];
  const isSpanish = SPANISH_VERSIONS.includes(version);

  const displayBookName = useCallback((name: string) => {
    if (version !== "isb" && version !== "isb-es") return stripTransliteration(name);
    return name;
  }, [version]);

  return (
    <VersionContext.Provider value={{ version, setVersion, label, displayBookName, isSpanish }}>
      {children}
    </VersionContext.Provider>
  );
}

export { ENGLISH_VERSIONS, SPANISH_VERSIONS };

export function useVersion() {
  return useContext(VersionContext);
}
