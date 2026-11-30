import type { BibleVersion, SacredNameStyle, CustomSacredNames } from './prefs';

/* Types mirrored from lib/db/src/schema (legacy endpoints have no generated hooks). */
export interface Book { id: number; name: string; testament: string; chapterCount: number }
export interface Verse { id: number; bookId: number; chapter: number; verse: number; text: string; originalText?: string | null; redLetterWordIndices?: number[] }
export interface VerseWithBook { verse: Verse; book: { id: number; name: string; testament: string } }
export interface VerseSearchPage { results: VerseWithBook[]; nextOffset: number | null }
export interface StrongsWord {
  wordIndex: number; surface: string; sourceSurface: string; sourceTokenIndex: number | null; strongsNumbers: string[];
  entries: { strongsNumber: string; originalWord: string; gloss: string; language: 'Hebrew' | 'Aramaic' | 'Greek' }[];
}
export interface ChapterStrongs { source: { name: string; version: string; url: string; noticeUrl: string } | null; verses: Record<number, Record<number, StrongsWord>> }
export interface StrongsEntry {
  id: number; strongsNumber: string; originalWord: string; definition: string; gloss: string | null; partOfSpeech: string | null;
  pronunciation: string | null; etymology: string | null; geseniusDefinition: string | null; greekLexiconDefinition: string | null;
  language: string; definitionSource: string; definitionSourceVersion: string; definitionSourceUrl: string | null;
}
export interface StrongsUsage { totalVerseCount: number; books: { id: number; name: string; testament: string; verseCount: number }[]; translations: { text: string; count: number }[]; examples: VerseWithBook[] }
export interface DictionaryEntry { id: number; word: string; definition: string }
export interface CrudensEntry { id: number; word: string; references: string }
export interface Highlight { id: number; bookId: number; chapter: number; verse: number; color: string }
export interface Note { id: number; bookId: number; chapter: number; verse: number; content: string; createdAt: string | null; bookName?: string }
export interface Bookmark { id: number; bookId: number; chapter: number; verse: number | null; label: string | null; createdAt: string | null; bookName: string }
export interface Votd { book: string; chapter: number; verse: number; text: string }

export function chapterUrl(bookId: number, chapter: number, version: BibleVersion, style: SacredNameStyle, custom: CustomSacredNames) {
  let url = `/api/books/${bookId}/chapters/${chapter}?version=${version}`;
  if (style !== 'yahawah') url += `&nameStyle=${style}`;
  if (style === 'custom') {
    if (custom.god) url += `&cGod=${encodeURIComponent(custom.god)}`;
    if (custom.messiah) url += `&cMessiah=${encodeURIComponent(custom.messiah)}`;
    if (custom.elohim) url += `&cElohim=${encodeURIComponent(custom.elohim)}`;
    if (custom.israel) url += `&cIsrael=${encodeURIComponent(custom.israel)}`;
  }
  return url;
}
export function strongsChapterUrl(bookId: number, chapter: number, version: BibleVersion, style: SacredNameStyle, custom: CustomSacredNames) {
  let url = `/api/strongs/chapter?bookId=${bookId}&chapter=${chapter}&version=${version}`;
  if (version !== 'kjv' && style !== 'yahawah') url += `&nameStyle=${style}`;
  if (version !== 'kjv' && style === 'custom') {
    if (custom.god) url += `&cGod=${encodeURIComponent(custom.god)}`;
    if (custom.messiah) url += `&cMessiah=${encodeURIComponent(custom.messiah)}`;
    if (custom.elohim) url += `&cElohim=${encodeURIComponent(custom.elohim)}`;
    if (custom.israel) url += `&cIsrael=${encodeURIComponent(custom.israel)}`;
  }
  return url;
}

export const HIGHLIGHT_COLORS = ['yellow', 'green', 'blue', 'pink', 'orange', 'purple'] as const;
export type HighlightColor = typeof HIGHLIGHT_COLORS[number];
export function highlightKey(color: string) {
  const map: Record<string, 'hlYellow' | 'hlGreen' | 'hlBlue' | 'hlPink' | 'hlOrange' | 'hlPurple'> = {
    yellow: 'hlYellow', green: 'hlGreen', blue: 'hlBlue', pink: 'hlPink', orange: 'hlOrange', purple: 'hlPurple',
  };
  return map[color] ?? 'hlYellow';
}

/** Parse a study-plan reading href such as "/?book=1&chapter=2&verse=3". */
export function parseReaderHref(href: string | null) {
  if (!href) return null;
  const q = href.split('?')[1] ?? '';
  const params = new URLSearchParams(q);
  const book = Number(params.get('book')), chapter = Number(params.get('chapter'));
  if (!book || !Number.isFinite(chapter)) return null;
  return { book: String(book), chapter: String(chapter), ...(params.get('verse') ? { verse: params.get('verse')! } : {}) };
}

export function errorMessage(e: unknown) {
  if (!e) return 'Something went wrong.';
  const anyErr = e as { data?: { message?: string; error?: string }; message?: string };
  return anyErr.data?.message ?? anyErr.data?.error ?? anyErr.message ?? 'Something went wrong.';
}
