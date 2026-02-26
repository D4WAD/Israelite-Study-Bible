export interface ParsedDefinition {
  gloss: string;
  englishUsage: string | null;
  derivation: string | null;
}

export function parseDefinition(definition: string): ParsedDefinition {
  const usageMatch = definition.match(/KJV:\s*([^\n]+)/);
  const derivMatch = definition.match(/Derivation:\s*([\s\S]+?)(?:\n[A-Z]|$)/);
  const usageStart = definition.indexOf("\nKJV:");
  const gloss = (usageStart >= 0 ? definition.slice(0, usageStart) : definition)
    .replace(/Derivation:[\s\S]*/i, "")
    .trim();

  return {
    gloss,
    englishUsage: usageMatch ? usageMatch[1].trim() : null,
    derivation: derivMatch ? derivMatch[1].trim() : null,
  };
}

export type OriginalLanguage = "Hebrew" | "Aramaic" | "Greek";

export function getLanguage(strongsNumber: string, definition: string): OriginalLanguage {
  if (strongsNumber.startsWith("G")) return "Greek";
  if (definition.includes("(Aramaic)")) return "Aramaic";
  return "Hebrew";
}

export const LANG_STYLES: Record<
  OriginalLanguage,
  { heroBg: string; badge: string; label: string }
> = {
  Hebrew: {
    heroBg: "bg-amber-50/60 dark:bg-amber-950/20",
    badge:
      "border-amber-600/40 text-amber-700 dark:text-amber-400 bg-amber-50/80 dark:bg-amber-900/30",
    label: "Hebrew",
  },
  Aramaic: {
    heroBg: "bg-violet-50/60 dark:bg-violet-950/20",
    badge:
      "border-violet-600/40 text-violet-700 dark:text-violet-400 bg-violet-50/80 dark:bg-violet-900/30",
    label: "Aramaic",
  },
  Greek: {
    heroBg: "bg-blue-50/60 dark:bg-blue-950/20",
    badge:
      "border-blue-600/40 text-blue-700 dark:text-blue-400 bg-blue-50/80 dark:bg-blue-900/30",
    label: "Greek",
  },
};
