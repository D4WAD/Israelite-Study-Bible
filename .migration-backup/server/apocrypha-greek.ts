import { createHash } from "node:crypto";
import { pool } from "./db";
import {
  APOCRYPHA_GREEK_BOOKS, normalizeGreekForm,
  type GreekReferenceSource, type GreekLexiconEntry, type GreekSourceVerse,
} from "../shared/apocrypha-greek";
import { parseStepGreekLexicon, parseSweteGreek, searchGreekLexicon } from "./apocrypha-greek-parser";

const STEP_REVISION = "5de0a47f35f0fc13dfe1430d104e5db8a4285f9c";
const SWETE_REVISION = "1d3efc3c63bd384a4f3f07ed37eef54b0d45ac33";
const STEP_URL = `https://raw.githubusercontent.com/STEPBible/STEPBible-Data/${STEP_REVISION}/Lexicons/TBESG%20-%20Translators%20Brief%20lexicon%20of%20Extended%20Strongs%20for%20Greek%20-%20STEPBible.org%20CC%20BY.txt`;
const SWETE_ROOT = `https://raw.githubusercontent.com/eliranwong/LXX-Swete-1930/${SWETE_REVISION}`;

type CachedReference<T> = { items: T[]; source: GreekReferenceSource };
const pending = new Map<string, Promise<CachedReference<any>>>();
let tableReady: Promise<unknown> | undefined;

// Fixed, pinned provider URLs only; no user-supplied URLs or runtime file paths.
async function fetchSource(url: string, maxBytes: number, expectedChecksum: string) {
  const response = await fetch(url, { signal: AbortSignal.timeout(60_000) });
  if (!response.ok || !response.body) throw new Error("Reference source could not be retrieved");
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > maxBytes) throw new Error("Reference source exceeds the size limit");
      chunks.push(value);
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
  const bytes = Buffer.concat(chunks);
  const checksum = createHash("sha256").update(bytes).digest("hex");
  if (checksum !== expectedChecksum) throw new Error("Reference source checksum does not match the verified revision");
  return { text: bytes.toString("utf8"), checksum };
}

async function cachedReference<T>(key: string, load: () => Promise<CachedReference<T>>): Promise<CachedReference<T>> {
  if (pending.has(key)) return pending.get(key)!;
  const promise = (async () => {
    tableReady ??= pool.query(`CREATE TABLE IF NOT EXISTS apocrypha_reference_cache (
      source_key text PRIMARY KEY, payload jsonb NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
    )`).catch(error => { tableReady = undefined; throw error; });
    await tableReady;
    const existing = await pool.query<{ payload: CachedReference<T> }>(
      "SELECT payload FROM apocrypha_reference_cache WHERE source_key = $1", [key],
    );
    if (existing.rows[0]) return existing.rows[0].payload;
    const data = await load();
    await pool.query(
      "INSERT INTO apocrypha_reference_cache (source_key, payload) VALUES ($1, $2::jsonb) ON CONFLICT (source_key) DO NOTHING",
      [key, JSON.stringify(data)],
    );
    return data;
  })();
  pending.set(key, promise);
  promise.catch(() => {
    // Bound retries on upstream failure; never serve an invented empty dataset.
    const timer = setTimeout(() => { if (pending.get(key) === promise) pending.delete(key); }, 30_000);
    timer.unref();
  });
  return promise;
}

export function loadApocryphaGreekLexicon() {
  return cachedReference<GreekLexiconEntry>(`step-tbesg-${STEP_REVISION}-parser1`, async () => {
    const raw = await fetchSource(STEP_URL, 6_000_000, "734a5b64a1152f67604bf09d32f15c0ba537151961752fcf168087b41b4d93ea");
    const entries = parseStepGreekLexicon(raw.text);
    if (entries.length !== 11_035 || !entries.some(entry => Number(entry.traditionalId.slice(1)) >= 20_000)) {
      throw new Error("STEPBible lexicon failed coverage validation");
    }
    return {
      items: entries,
      source: {
        title: "STEPBible Translators Brief Greek Lexicon (TBESG)",
        url: "https://stepbible.github.io/STEPBible-Data/",
        revision: STEP_REVISION, license: "CC BY 4.0",
        attribution: "Tyndale House, Cambridge and STEPBible.org. Abbott-Smith definitions, with Middle Liddell and STEPBible additions. Markup converted to plain text; source identifiers preserved.",
        checksums: [raw.checksum],
      },
    };
  });
}

export function loadApocryphaGreekText() {
  return cachedReference<GreekSourceVerse>(`swete-${SWETE_REVISION}-parser1`, async () => {
    const [refs, words] = await Promise.all([
      fetchSource(`${SWETE_ROOT}/00-Swete_versification.csv`, 2_000_000, "39f71aabe259e3878a6d98df02f56eca8d62b1712491601f3812c81c9a1d3c6b"),
      fetchSource(`${SWETE_ROOT}/01-Swete_word_with_punctuations.csv`, 20_000_000, "5cdeb6c993ff2883485b5c2006340bfd711a5d67b84f59aafac4e1caa4f6fbf4"),
    ]);
    const verses = parseSweteGreek(refs.text, words.text);
    if (verses.length !== 6_885 || !verses.some(verse => verse.book === "Wis" && verse.chapter === 1 && verse.verse === 1)) {
      throw new Error("Swete Greek text failed coverage validation");
    }
    return {
      items: verses,
      source: {
        title: "Swete, The Old Testament in Greek (1907–1912 editions; later reprints)",
        url: "https://github.com/eliranwong/LXX-Swete-1930",
        revision: SWETE_REVISION, license: "Digital dataset: GPL-3.0; underlying historical editions: public domain",
        attribution: "Henry Barclay Swete; digital text supplied by Pasquale Amicarelli, published by Eliran Wong. Apocrypha and related Greek sections extracted; source spelling and token IDs retained. Numbered blank slots omitted, without renumbering words.",
        checksums: [refs.checksum, words.checksum],
      },
    };
  });
}

export async function lookupApocryphaGreek(query: string) {
  const data = await loadApocryphaGreekLexicon();
  const matches = searchGreekLexicon(data.items, query);
  return { entries: matches.slice(0, 30), total: matches.length, source: data.source };
}

export async function apocryphaGreekChapter(book: string, chapter: number) {
  const data = await loadApocryphaGreekText();
  const verses = data.items.filter(verse => verse.book === book);
  return {
    verses: verses.filter(verse => verse.chapter === chapter),
    chapters: Array.from(new Set(verses.map(verse => verse.chapter))).sort((a, b) => a - b),
    source: data.source,
  };
}

export async function apocryphaGreekBooks() {
  const data = await loadApocryphaGreekText();
  return {
    books: Object.entries(APOCRYPHA_GREEK_BOOKS).map(([code, name]) => ({
      code, name,
      chapters: Array.from(new Set(data.items.filter(verse => verse.book === code).map(verse => verse.chapter))).sort((a, b) => a - b),
    })).filter(book => book.chapters.length),
    source: data.source,
  };
}

export async function apocryphaGreekOccurrences(word: string, offset = 0, book?: string) {
  const data = await loadApocryphaGreekText();
  const normalized = normalizeGreekForm(word);
  let totalTokens = 0;
  const matches = data.items.filter(verse => {
    if (book && verse.book !== book) return false;
    const count = verse.tokens.filter(token => normalizeGreekForm(token.text) === normalized).length;
    totalTokens += count;
    return count > 0;
  });
  return {
    results: matches.slice(offset, offset + 30),
    totalVerses: matches.length,
    totalTokens,
    nextOffset: offset + 30 < matches.length ? offset + 30 : null,
    source: data.source,
  };
}

export { APOCRYPHA_GREEK_BOOKS };
