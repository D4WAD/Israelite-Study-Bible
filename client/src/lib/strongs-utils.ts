export interface ParsedDefinition {
  gloss: string;
  kjv: string | null;
  derivation: string | null;
}

export function parseDefinition(definition: string): ParsedDefinition {
  const kjvMatch = definition.match(/KJV:\s*([^\n]+)/);
  const derivMatch = definition.match(/Derivation:\s*([\s\S]+?)(?:\n[A-Z]|$)/);
  const kjvStart = definition.indexOf("\nKJV:");
  const gloss = (kjvStart >= 0 ? definition.slice(0, kjvStart) : definition)
    .replace(/Derivation:[\s\S]*/i, "")
    .trim();

  return {
    gloss,
    kjv: kjvMatch ? kjvMatch[1].trim() : null,
    derivation: derivMatch ? derivMatch[1].trim() : null,
  };
}

// ── Original language detection ──────────────────────────────────────────────

export type OriginalLanguage = "Hebrew" | "Aramaic" | "Greek";

/**
 * Determines the original language of a Strong's entry.
 * - G-numbers → Greek
 * - H-numbers with "(Aramaic)" in the definition → Aramaic
 * - H-numbers otherwise → Hebrew
 */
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
