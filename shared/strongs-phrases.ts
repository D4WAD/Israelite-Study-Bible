import type { VerseStrongsWord } from "./schema";

export type StrongsPhraseSelection = {
  text: string;
  wordIndices: number[];
  strongsNumbers: string[];
  sourceSurface: string;
  sourceTokenIndex: number;
};

export function splitVerseWords(text: string): string[] {
  return text.match(/\S+/g) ?? [];
}

export function resolveStrongsPhrase(
  verseWords: Record<number, VerseStrongsWord> | undefined,
  tappedWordIndex: number,
  displayWords: string[],
): StrongsPhraseSelection | null {
  const tapped = verseWords?.[tappedWordIndex];
  if (!tapped || tapped.sourceTokenIndex === null) return null;

  const wordIndices = Object.values(verseWords || {})
    .filter((word) => word.sourceTokenIndex === tapped.sourceTokenIndex)
    .map((word) => word.wordIndex)
    .sort((left, right) => left - right);

  if (wordIndices.length < 2) return null;

  return {
    text: wordIndices.map((wordIndex) => displayWords[wordIndex]).join(" "),
    wordIndices,
    strongsNumbers: tapped.strongsNumbers,
    sourceSurface: tapped.sourceSurface,
    sourceTokenIndex: tapped.sourceTokenIndex,
  };
}
