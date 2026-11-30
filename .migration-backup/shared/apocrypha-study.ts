export function normalizeConcordanceWord(value: string): string {
  return value.normalize("NFC")
    .replace(/[’‘]/g, "'")
    .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function concordancePattern(word: string): string {
  const normalized = normalizeConcordanceWord(word);
  if (!normalized || normalized.length > 80 || !/^[\p{L}\p{N}' -]+$/u.test(normalized)) {
    throw new Error("Enter a word or short phrase, up to 80 characters.");
  }
  // Parameterized SQL plus escaped regexp syntax: neither SQL nor regexp input
  // may be injected through a search. Exact words, not substring matches.
  const escaped = normalized.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "[[:space:]]+");
  return `\\m${escaped}\\M`;
}

export type ApocryphaConcordanceResponse = {
  word: string;
  totalVerses: number;
  nextOffset: number | null;
  source: string;
  results: {
    bookId: number;
    bookName: string;
    chapter: number;
    verse: number;
    text: string;
  }[];
  books: { id: number; name: string }[];
  dictionary: { word: string; definition: string } | null;
};
