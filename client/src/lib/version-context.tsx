import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

type BibleVersion = "isb" | "kjv";

interface VersionContextType {
  version: BibleVersion;
  setVersion: (v: BibleVersion) => void;
  toggleVersion: () => void;
  label: string;
}

const VersionContext = createContext<VersionContextType>({
  version: "isb",
  setVersion: () => {},
  toggleVersion: () => {},
  label: "ISB Edition",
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

  return (
    <VersionContext.Provider value={{ version, setVersion, toggleVersion, label }}>
      {children}
    </VersionContext.Provider>
  );
}

export function useVersion() {
  return useContext(VersionContext);
}
