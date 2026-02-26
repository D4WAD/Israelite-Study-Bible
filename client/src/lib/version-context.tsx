import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

type BibleVersion = "isb" | "kjv";

interface VersionContextType {
  version: BibleVersion;
  setVersion: (v: BibleVersion) => void;
  toggleVersion: () => void;
  label: string;
  displayBookName: (name: string) => string;
}

function stripTransliteration(name: string): string {
  return name.replace(/\s*\([^)]+\)\s*$/, "").trim();
}

const VersionContext = createContext<VersionContextType>({
  version: "isb",
  setVersion: () => {},
  toggleVersion: () => {},
  label: "ISB Edition",
  displayBookName: (n) => n,
});

export function VersionProvider({ children }: { children: ReactNode }) {
  const [version, setVersionState] = useState<BibleVersion>(() => {
    const saved = localStorage.getItem("isb-bible-version");
    return saved === "kjv" ? "kjv" : "isb";
  });

  const setVersion = useCallback((v: BibleVersion) => {
    setVersionState(v);
    localStorage.setItem("isb-bible-version", v);
  }, []);

  const toggleVersion = useCallback(() => {
    setVersion(version === "isb" ? "kjv" : "isb");
  }, [version, setVersion]);

  const label = version === "isb" ? "ISB Edition" : "KJV";

  const displayBookName = useCallback((name: string) => {
    if (version === "kjv") return stripTransliteration(name);
    return name;
  }, [version]);

  return (
    <VersionContext.Provider value={{ version, setVersion, toggleVersion, label, displayBookName }}>
      {children}
    </VersionContext.Provider>
  );
}

export function useVersion() {
  return useContext(VersionContext);
}
