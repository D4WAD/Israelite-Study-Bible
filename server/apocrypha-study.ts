import { pool } from "./db";
import { storage } from "./storage";
import { concordancePattern, normalizeConcordanceWord, type ApocryphaConcordanceResponse } from "../shared/apocrypha-study";

export async function getApocryphaConcordance(
  word: string,
  offset = 0,
  bookId?: number,
): Promise<ApocryphaConcordanceResponse> {
  const normalized = normalizeConcordanceWord(word);
  const pattern = concordancePattern(normalized);
  const parameters = [pattern, bookId ?? null];
  const from = `FROM verses v JOIN books b ON b.id = v.book_id
    WHERE b.testament = 'Apocrypha'
      AND replace(v.text, '’', '''') ~* $1
      AND ($2::integer IS NULL OR b.id = $2)`;
  const [count, matches, books, dictionary] = await Promise.all([
    pool.query<{ total: number }>(`SELECT count(*)::int AS total ${from}`, parameters),
    pool.query<ApocryphaConcordanceResponse["results"][number]>(
      `SELECT v.book_id AS "bookId", b.name AS "bookName", v.chapter, v.verse, v.text
       ${from} ORDER BY b.id, v.chapter, v.verse LIMIT 30 OFFSET $3`,
      [...parameters, offset],
    ),
    pool.query<{ id: number; name: string }>(
      "SELECT id, name FROM books WHERE testament = 'Apocrypha' ORDER BY id",
    ),
    storage.getDictionaryEntry(normalized),
  ]);
  const totalVerses = count.rows[0].total;
  return {
    word: normalized,
    totalVerses,
    nextOffset: offset + matches.rows.length < totalVerses ? offset + matches.rows.length : null,
    results: matches.rows,
    books: books.rows,
    dictionary: dictionary ? { word: dictionary.word, definition: dictionary.definition } : null,
    source: "Apocrypha English text stored in this app (ISB). English-word matches, not original-language lemma attestations.",
  };
}
