import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

export type BibleVersion = "isb" | "kjv" | "nlt" | "niv" | "esv" | "gnt";

interface VersionContextType {
  version: BibleVersion;
  setVersion: (v: BibleVersion) => void;
  label: string;
  displayBookName: (name: string) => string;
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
};

const VersionContext = createContext<VersionContextType>({
  version: "isb",
  setVersion: () => {},
  label: "ISB Edition",
  displayBookName: (n) => n,
});

export function VersionProvider({ children }: { children: ReactNode }) {
  const [version, setVersionState] = useState<BibleVersion>(() => {
    const saved = localStorage.getItem("isb-bible-version");
    if (saved === "kjv" || saved === "nlt" || saved === "niv" || saved === "esv" || saved === "gnt") return saved;
    return "isb";
  });

  const setVersion = useCallback((v: BibleVersion) => {
    setVersionState(v);
    localStorage.setItem("isb-bible-version", v);
  }, []);

  const label = VERSION_LABELS[version];

  const displayBookName = useCallback((name: string) => {
    if (version !== "isb") return stripTransliteration(name);
    return name;
  }, [version]);

  return (
    <VersionContext.Provider value={{ version, setVersion, label, displayBookName }}>
      {children}
    </VersionContext.Provider>
  );
}

export function useVersion() {
  return useContext(VersionContext);
}
