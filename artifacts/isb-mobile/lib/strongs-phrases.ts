import type { ChapterStrongs, StrongsWord } from '@/lib/data';

/* Pure port of the website's shared/strongs-phrases.ts. Word indices come from whitespace tokens (\S+), the same
 * tokenization the server uses for StrongsWord.wordIndex. Phrases are grouped by sourceTokenIndex only. */
export type StrongsWordLocation = { verseNum: number; wordIndex: number };
export type StrongsPhraseSelection = { text: string; wordIndices: number[]; strongsNumbers: string[]; sourceSurface: string; sourceTokenIndex: number };

export function splitVerseWords(text: string): string[] {
  return text.match(/\S+/g) ?? [];
}

export function resolveTappedStrongsNumbers(chapter: ChapterStrongs | undefined, location: StrongsWordLocation | null, snapshot?: string[]) {
  if (chapter && location) return chapter.verses[location.verseNum]?.[location.wordIndex]?.strongsNumbers;
  return snapshot;
}

export function resolveStrongsPhrase(verseWords: Record<number, StrongsWord> | undefined, tappedWordIndex: number, displayWords: string[]): StrongsPhraseSelection | null {
  const tapped = verseWords?.[tappedWordIndex];
  if (!tapped || typeof tapped.sourceTokenIndex !== 'number' || !Number.isSafeInteger(tapped.sourceTokenIndex) || tapped.sourceTokenIndex < 0) return null;
  const wordIndices = Object.values(verseWords || {})
    .filter(w => w.sourceTokenIndex === tapped.sourceTokenIndex)
    .map(w => w.wordIndex)
    .sort((a, b) => a - b);
  if (wordIndices.length < 2) return null;
  return { text: wordIndices.map(i => displayWords[i]).join(' '), wordIndices, strongsNumbers: tapped.strongsNumbers, sourceSurface: tapped.sourceSurface, sourceTokenIndex: tapped.sourceTokenIndex };
}

/** Interlinear cells: contiguous display words that share one sourceTokenIndex render as a single source token. */
export type InterlinearCell = { start: number; end: number; words: string[]; tag?: StrongsWord };
export function interlinearCells(words: string[], tags: Record<number, StrongsWord> | undefined): InterlinearCell[] {
  const out: InterlinearCell[] = [];
  for (let i = 0; i < words.length; i++) {
    const tag = tags?.[i];
    let end = i;
    if (tag && typeof tag.sourceTokenIndex === 'number' && Number.isSafeInteger(tag.sourceTokenIndex) && tag.sourceTokenIndex >= 0) {
      while (end + 1 < words.length && tags?.[end + 1]?.sourceTokenIndex === tag.sourceTokenIndex) end++;
    }
    out.push({ start: i, end, words: words.slice(i, end + 1), tag });
    i = end;
  }
  return out;
}
