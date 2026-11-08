import {
  APOCRYPHA_GREEK_BOOKS, normalizeGreekForm,
  type GreekLexiconEntry, type GreekSourceVerse,
} from "../shared/apocrypha-greek";

export function sourceTextToPlain(value: string): string {
  return value.replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, num) => String.fromCodePoint(Number(num)))
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}

export function parseStepGreekLexicon(text: string): GreekLexiconEntry[] {
  const result: GreekLexiconEntry[] = [];
  const ids = new Set<string>();
  for (const line of text.split(/\r?\n/)) {
    if (!/^G\d{4,5}\t/.test(line)) continue;
    const fields = line.split("\t");
    const [traditionalId, disambiguated, , headword, transliteration, morphology, gloss, ...definition] = fields;
    const id = disambiguated.match(/^G\d{4,5}[A-Za-z]*/)?.[0];
    if (!id || fields.length < 8 || !definition.length) {
      throw new Error("Malformed STEPBible lexicon record");
    }
    if (ids.has(id)) throw new Error("Duplicate STEPBible lexicon identifier");
    ids.add(id);
    result.push({
      id, traditionalId, headword, transliteration, morphology,
      gloss: sourceTextToPlain(gloss),
      definition: sourceTextToPlain(definition.join("\t")),
    });
  }
  return result;
}

export function parseSweteGreek(versification: string, words: string): GreekSourceVerse[] {
  const boundaries: { sourceId: number; book: string; chapter: number; verse: number }[] = [];
  for (const line of versification.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const match = line.match(/^(\d+)\t(\w+)\.(\d+):(\d+)\s*$/);
    if (!match) throw new Error("Malformed Swete reference");
    const sourceId = Number(match[1]);
    if (boundaries.length && sourceId <= boundaries[boundaries.length - 1].sourceId) {
      throw new Error("Swete source boundaries are not ordered");
    }
    boundaries.push({ sourceId, book: match[2], chapter: Number(match[3]), verse: Number(match[4]) });
  }
  if (!boundaries.length) throw new Error("Swete references are missing");
  const verses: GreekSourceVerse[] = [];
  let boundaryIndex = -1;
  let current: GreekSourceVerse | undefined;
  let previousId = 0;
  for (const line of words.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const match = line.match(/^(\d+)\t(.*)$/);
    if (!match) throw new Error("Malformed Swete token");
    const sourceId = Number(match[1]);
    if (sourceId !== previousId + 1) throw new Error("Swete token sequence is incomplete");
    previousId = sourceId;
    while (boundaryIndex + 1 < boundaries.length && boundaries[boundaryIndex + 1].sourceId <= sourceId) {
      const boundary = boundaries[++boundaryIndex];
      current = undefined;
      if (Object.hasOwn(APOCRYPHA_GREEK_BOOKS, boundary.book)) {
        current = { book: boundary.book, chapter: boundary.chapter, verse: boundary.verse, tokens: [] };
        verses.push(current);
      }
    }
    // The published source has numbered blank slots. Keep sequence validation,
    // but do not turn a blank slot into an invented word or a clickable token.
    if (match[2].trim()) current?.tokens.push({ sourceId, text: match[2] });
  }
  if (boundaryIndex !== boundaries.length - 1) {
    throw new Error("Swete source text is truncated");
  }
  return verses.filter(verse => verse.tokens.length > 0);
}

export function searchGreekLexicon(entries: GreekLexiconEntry[], query: string): GreekLexiconEntry[] {
  const normalized = normalizeGreekForm(query);
  const greek = /[\u0370-\u03ff\u1f00-\u1fff]/u.test(query);
  const id = query.toUpperCase().match(/^G0*(\d+)([A-Z]*)$/);
  const foldId = (value: string) => value.toUpperCase().replace(/^G0*(\d+)/, "G$1");
  const englishWord = query.trim().toLowerCase();
  const matches = entries.filter(entry => {
    if (id) return foldId(entry.id) === foldId(query) || foldId(entry.traditionalId) === foldId(query);
    if (greek) return entry.headword.split(/[,;]/).some(form => normalizeGreekForm(form) === normalized);
    return normalizeGreekForm(entry.transliteration) === normalized ||
      entry.gloss.toLowerCase().includes(englishWord) ||
      entry.definition.toLowerCase().includes(englishWord);
  });
  return matches.sort((left, right) => {
    const rank = (entry: GreekLexiconEntry) => entry.gloss.toLowerCase() === englishWord ? 0 :
      entry.gloss.toLowerCase().includes(englishWord) ? 1 : 2;
    return rank(left) - rank(right) || left.id.localeCompare(right.id);
  });
}
