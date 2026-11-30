export interface ParsedDefinition {
  gloss: string;
  englishUsage: string | null;
  derivation: string | null;
}

export function parseDefinition(definition: string): ParsedDefinition {
  const markerPattern = /(?:^|\n)(KJV|Derivation):\s*/gi;
  const markers = Array.from(definition.matchAll(markerPattern)).map((match) => ({
    name: match[1].toLowerCase(),
    markerStart: match.index ?? 0,
    contentStart: (match.index ?? 0) + match[0].length,
  }));
  const readSection = (name: string): string | null => {
    const markerIndex = markers.findIndex((marker) => marker.name === name);
    if (markerIndex < 0) return null;
    const marker = markers[markerIndex];
    const nextMarker = markers.slice(markerIndex + 1)
      .find((candidate) => candidate.markerStart > marker.markerStart);
    const value = definition.slice(marker.contentStart, nextMarker?.markerStart).trim();
    return value || null;
  };
  const firstMarker = markers.reduce(
    (earliest, marker) => Math.min(earliest, marker.markerStart),
    definition.length,
  );
  const gloss = definition.slice(0, firstMarker).trim();

  return {
    gloss,
    englishUsage: readSection("kjv"),
    derivation: readSection("derivation"),
  };
}

export type OriginalLanguage = "Hebrew" | "Aramaic" | "Greek";

export function getLanguage(
  strongsNumber: string,
  definition: string,
  language?: string | null,
): OriginalLanguage {
  if (language === "Hebrew" || language === "Aramaic" || language === "Greek") {
    return language;
  }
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
