import type { ChapterStrongsResponse, VerseStrongsWord } from "./schema";

export type StrongsWordLocation = { verseNum: number; wordIndex: number };

// Resolve against current chapter data, not only the data available at tap time.
export function resolveTappedStrongsNumbers(
  chapter: ChapterStrongsResponse | undefined,
  location: StrongsWordLocation | null,
  snapshot?: string[],
): string[] | undefined {
  if (chapter && location) {
    return chapter.verses[location.verseNum]?.[location.wordIndex]?.strongsNumbers;
  }
  return snapshot;
}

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
