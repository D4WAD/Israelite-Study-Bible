import { useEffect, useState, type ComponentType } from "react";

type ModuleMap = Record<string, () => Promise<Record<string, unknown>>>;

const modules = import.meta.glob("./mockups/**/*.tsx") as ModuleMap;

function resolveComponent(
  module: Record<string, unknown>,
  name: string,
): ComponentType | undefined {
  const functions = Object.values(module).filter(
    (value) => typeof value === "function",
  ) as ComponentType[];

  return (
    (module.default as ComponentType) ||
    (module.Preview as ComponentType) ||
    (module[name] as ComponentType) ||
    functions[functions.length - 1]
  );
}

function getPreviewPath(): string | null {
  const path = window.location.hash.replace(/^#\/?/, "").replace(/\/$/, "");
  return path.length > 0 ? path : null;
}

function App() {
  const [previewPath, setPreviewPath] = useState<string | null>(getPreviewPath());
  const [Component, setComponent] = useState<ComponentType | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onHashChange = () => setPreviewPath(getPreviewPath());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setComponent(null);
    setError(null);

    if (!previewPath) return;

    const key = `./mockups/${previewPath}.tsx`;
    const loader = modules[key];
    if (!loader) {
      setError(`No component found at ${previewPath}.tsx`);
      return;
    }

    void loader()
      .then((module) => {
        if (cancelled) return;
        const name = previewPath.split("/").pop()!;
        const component = resolveComponent(module, name);
        if (!component) {
          setError(`No exported React component found in ${previewPath}.tsx`);
          return;
        }
        setComponent(() => component);
      })
      .catch((reason: unknown) => {
        if (!cancelled) {
          setError(reason instanceof Error ? reason.message : String(reason));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [previewPath]);

  if (error) {
    return <pre style={{ color: "#a53d2d", padding: "2rem" }}>{error}</pre>;
  }

  if (!previewPath) {
    return <main style={{ padding: "2rem" }}>Choose a design-system preview.</main>;
  }

  return Component ? <Component /> : null;
}

export default App;