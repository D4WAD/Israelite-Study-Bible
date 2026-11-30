export const APOCRYPHA_GREEK_BOOKS: Record<string, string> = {
  "1Es": "1 Esdras", Wis: "Wisdom of Solomon", Sir: "Sirach",
  Sip: "Sirach — prologue", Jdt: "Judith", Tob: "Tobit",
  Tbs: "Tobit — alternate source text", Bar: "Baruch",
  Epj: "Letter of Jeremiah", Sus: "Susanna", Sut: "Susanna — alternate source text",
  Bel: "Bel and the Dragon", Bet: "Bel and the Dragon — alternate source text",
  "1Ma": "1 Maccabees", "2Ma": "2 Maccabees", "3Ma": "3 Maccabees", "4Ma": "4 Maccabees",
  Est: "Greek Esther (includes additions)", Dan: "Greek Daniel (includes additions)",
  Dat: "Greek Daniel — alternate source text", Ode: "Odes (includes prayers)",
};

export type GreekLexiconEntry = {
  id: string;
  traditionalId: string;
  headword: string;
  transliteration: string;
  morphology: string;
  gloss: string;
  definition: string;
};
export type GreekSourceVerse = {
  book: string;
  chapter: number;
  verse: number;
  tokens: { sourceId: number; text: string }[];
};
export type GreekReferenceSource = {
  title: string;
  url: string;
  license: string;
  revision: string;
  attribution: string;
  checksums: string[];
};
export type GreekLexiconResponse = { entries: GreekLexiconEntry[]; source: GreekReferenceSource; total: number };
export type GreekChapterResponse = {
  verses: GreekSourceVerse[];
  chapters: number[];
  source: GreekReferenceSource;
};
export type GreekOccurrenceResponse = {
  results: GreekSourceVerse[];
  totalVerses: number;
  totalTokens: number;
  nextOffset: number | null;
  source: GreekReferenceSource;
};

// Case/accent-insensitive form lookup only. This is deliberately NOT stemming
// or lemmatization: an inflected form must not be silently assigned a headword.
export function normalizeGreekForm(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u0344\u0346-\u036f]/gu, "").toLowerCase()
    .replace(/ς/g, "σ").replace(/^[^\p{L}\p{M}]+|[^\p{L}\p{M}]+$/gu, "").trim();
}
