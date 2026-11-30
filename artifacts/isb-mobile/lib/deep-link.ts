import { parseScriptureRef } from './scripture';

export type ReaderTarget = { book: number; chapter: number; verse?: number };
const MAX_BOOK = 200, MAX_CHAPTER = 200, MAX_VERSE = 250;
const intIn = (v: string | null, min: number, max: number) => {
  if (v === null || !/^\d{1,3}$/.test(v)) return null;
  const n = Number(v);
  return n >= min && n <= max ? n : null;
};

/**
 * Pure, side-effect-free parser for reader links:
 *   com.isb.app://read?book=42&chapter=3&verse=16
 *   com.isb.app://read?book=John&chapter=3   (book name resolved locally)
 *   /read?..., /?book=...
 * Universal HTTPS links require separately configured Apple associated domains.
 * Anything malformed returns null (caller falls back to the reader home).
 */
export function parseReaderLink(input: string): ReaderTarget | null {
  if (typeof input !== 'string' || input.length > 512) return null;
  let path = input.trim();
  const scheme = path.match(/^([a-z][a-z0-9+.-]*):\/\/(.*)$/i);
  if (scheme) {
    if (scheme[1].toLowerCase() !== 'com.isb.app') return null;
    path = `/${scheme[2].replace(/^\/+/, '')}`;
  }
  const [rawPath, rawQuery = ''] = path.split('#')[0].split('?');
  const route = rawPath.replace(/\/+$/, '') || '/';
  if (!['/', '/read', '/index', '/(tabs)'].includes(route.toLowerCase())) return null;
  let params: URLSearchParams;
  try { params = new URLSearchParams(rawQuery); } catch { return null; }
  const bookRaw = params.get('book');
  if (!bookRaw) return null;
  let book = intIn(bookRaw, 1, MAX_BOOK);
  const chapter = intIn(params.get('chapter') ?? '1', 0, MAX_CHAPTER);
  if (chapter === null) return null;
  if (book === null) {
    const name = bookRaw.replace(/[^A-Za-z0-9 .]/g, '').slice(0, 40);
    const r = name ? parseScriptureRef(`${name} ${chapter || 1}`) : null;
    if (!r) return null;
    book = r.bookId;
  }
  const verseRaw = params.get('verse');
  const verse = verseRaw === null ? undefined : intIn(verseRaw, 1, MAX_VERSE);
  if (verse === null) return null;
  return { book, chapter, ...(verse ? { verse } : {}) };
}

export function readerPath(t: ReaderTarget) {
  return `/?book=${t.book}&chapter=${t.chapter}${t.verse ? `&verse=${t.verse}` : ''}`;
}
