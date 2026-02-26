import { createContext, useContext, useCallback, type ReactNode } from "react";

interface VersionContextType {
  version: "isb";
  label: string;
  displayBookName: (name: string) => string;
}

const VersionContext = createContext<VersionContextType>({
  version: "isb",
  label: "ISB Edition",
  displayBookName: (n) => n,
});

export function VersionProvider({ children }: { children: ReactNode }) {
  const displayBookName = useCallback((name: string) => name, []);

  return (
    <VersionContext.Provider value={{ version: "isb", label: "ISB Edition", displayBookName }}>
      {children}
    </VersionContext.Provider>
  );
}

export function useVersion() {
  return useContext(VersionContext);
}
