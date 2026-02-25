import { db, pool } from "./db";
import {
  books, verses, strongs, dictionary, crudens,
  type BookWithChapterCount, type Verse, type StrongsEntry, type DictionaryEntry, type CrudensEntry, type VerseWithBook,
} from "@shared/schema";
import { eq, ilike, sql, and, count } from "drizzle-orm";

export interface IStorage {
  getBooks(): Promise<BookWithChapterCount[]>;
  getChapter(bookId: number, chapter: number): Promise<Verse[]>;
  searchVerses(query: string): Promise<VerseWithBook[]>;
  getStrongsEntry(strongsNumber: string): Promise<StrongsEntry | undefined>;
  searchStrongs(query: string): Promise<StrongsEntry[]>;
  getStrongsVerses(strongsNumber: string): Promise<VerseWithBook[]>;
  getDictionaryEntry(word: string): Promise<DictionaryEntry | undefined>;
  searchDictionary(query: string): Promise<DictionaryEntry[]>;
  getCrudensEntry(word: string): Promise<CrudensEntry | undefined>;
  searchCrudens(query: string): Promise<CrudensEntry[]>;
}

export class DatabaseStorage implements IStorage {
  async getBooks(): Promise<BookWithChapterCount[]> {
    const rows = await db.execute(sql`
      SELECT b.id, b.name, b.testament,
             COUNT(DISTINCT v.chapter)::int AS "chapterCount"
      FROM books b
      LEFT JOIN verses v ON v.book_id = b.id
      GROUP BY b.id, b.name, b.testament
      ORDER BY
        CASE b.testament
          WHEN 'OT'         THEN 1
          WHEN 'Apocrypha'  THEN 2
          WHEN 'NT'         THEN 3
          ELSE 4
        END,
        b.id
    `);
    return rows.rows as BookWithChapterCount[];
  }

  async getChapter(bookId: number, chapter: number): Promise<Verse[]> {
    return await db.select().from(verses)
      .where(and(eq(verses.bookId, bookId), eq(verses.chapter, chapter)))
      .orderBy(verses.verse);
  }

  async searchVerses(query: string): Promise<VerseWithBook[]> {
    const results = await db.select({
      verse: verses,
      book: books,
    })
      .from(verses)
      .innerJoin(books, eq(verses.bookId, books.id))
      .where(ilike(verses.text, `%${query}%`))
      .limit(50);
    return results;
  }

  async getStrongsEntry(strongsNumber: string): Promise<StrongsEntry | undefined> {
    const [entry] = await db.select().from(strongs)
      .where(eq(strongs.strongsNumber, strongsNumber));
    return entry;
  }

  async searchStrongs(query: string): Promise<StrongsEntry[]> {
    const q = query.toLowerCase();
    let stem = query;
    if (q.endsWith("ies") && q.length > 4)    stem = query.slice(0, -3) + "y";
    else if (q.endsWith("es") && q.length > 3) stem = query.slice(0, -2);
    else if (q.endsWith("s")  && q.length > 3) stem = query.slice(0, -1);

    const escRe = (s: string) => s.replace(/[\\^$.|?*+(){}[\]]/g, "\\$&");
    const eq = escRe(query);
    const es = escRe(stem);

    // KJV-field patterns
    const kjvExact     = `(?i)KJV:[^\\n]*\\y${eq}\\y`;
    const kjvStem      = `(?i)KJV:[^\\n]*\\y${es}\\y`;
    // Phrase-match: word preceded by a lowercase letter + space (embedded in multi-word phrase)
    const kjvPhraseQ   = `(?i)KJV:[^\\n]*[a-z] ${eq}\\y`;
    const kjvPhraseS   = `(?i)KJV:[^\\n]*[a-z] ${es}\\y`;
    // Idiomatic-match: word appears right after [idiom] tag (no comma between)
    const kjvIdiomQ    = `(?i)\\[idiom\\][^\\n,]*\\y${eq}\\y`;
    const kjvIdiomS    = `(?i)\\[idiom\\][^\\n,]*\\y${es}\\y`;
    // Compound-form match: word immediately followed by "(-" indicating it's the root
    // translation with inflected/compound derivatives listed, e.g. many(-ifold, times)
    const kjvCompoundQ = `(?i)KJV:[^\\n]*\\y${eq}\\(-`;
    const kjvCompoundS = `(?i)KJV:[^\\n]*\\y${es}\\(-`;

    // Pronoun POS values — deprioritised for content-word searches
    const pronounPos = `('p','dp','np','pronoun')`;

    const result = await pool.query<StrongsEntry>(
      `SELECT id, strongs_number AS "strongsNumber", original_word AS "originalWord",
              definition, gloss, part_of_speech AS "partOfSpeech",
              pronunciation, etymology
       FROM strongs
       WHERE  strongs_number ILIKE $1
           OR original_word  ILIKE $1
           OR definition     ILIKE $1
           OR definition     ILIKE $2
       ORDER BY
         CASE
           -- Tier 1: Strong's number match
           WHEN strongs_number ILIKE $1 THEN 1
           -- Tier 2: KJV exact, has compound derivatives word(-…), standalone, not pronoun
           --         (marks it as the true root translation, e.g. many(-ifold, times))
           WHEN definition ~ $3 AND definition ~ $9
            AND NOT definition ~ $5 AND NOT definition ~ $6
            AND COALESCE(part_of_speech,'') NOT IN ${pronounPos}      THEN 2
           -- Tier 3: KJV exact, standalone (not phrase/idiom), not a pronoun
           WHEN definition ~ $3
            AND NOT definition ~ $5 AND NOT definition ~ $6
            AND COALESCE(part_of_speech,'') NOT IN ${pronounPos}      THEN 3
           -- Tier 4: KJV exact, phrase/idiom, not a pronoun
           WHEN definition ~ $3
            AND COALESCE(part_of_speech,'') NOT IN ${pronounPos}      THEN 4
           -- Tier 5: KJV exact, pronoun
           WHEN definition ~ $3                                        THEN 5
           -- Tier 6: KJV stem, has compound derivatives, standalone, not pronoun
           WHEN definition ~ $4 AND definition ~ $10
            AND NOT definition ~ $7 AND NOT definition ~ $8
            AND COALESCE(part_of_speech,'') NOT IN ${pronounPos}      THEN 6
           -- Tier 7: KJV stem, standalone (not phrase/idiom), not a pronoun
           WHEN definition ~ $4
            AND NOT definition ~ $7 AND NOT definition ~ $8
            AND COALESCE(part_of_speech,'') NOT IN ${pronounPos}      THEN 7
           -- Tier 8: KJV stem, phrase/idiom, not a pronoun
           WHEN definition ~ $4
            AND COALESCE(part_of_speech,'') NOT IN ${pronounPos}      THEN 8
           -- Tier 9: KJV stem, pronoun
           WHEN definition ~ $4                                        THEN 9
           WHEN gloss      ILIKE $1                                    THEN 10
           WHEN gloss      ILIKE $2                                    THEN 11
           WHEN definition ILIKE $1                                    THEN 12
           ELSE 13
         END,
         strongs_number
       LIMIT 50`,
      [`%${query}%`, `%${stem}%`, kjvExact, kjvStem,
       kjvPhraseQ, kjvIdiomQ, kjvPhraseS, kjvIdiomS,
       kjvCompoundQ, kjvCompoundS]
    );
    return result.rows;
  }

  async getStrongsVerses(strongsNumber: string): Promise<VerseWithBook[]> {
    const [entry] = await db.select().from(strongs)
      .where(eq(strongs.strongsNumber, strongsNumber));
    if (!entry) return [];

    const kjvMatch = entry.definition.match(/KJV:\s*([^\n]+)/i);
    if (!kjvMatch) return [];

    const kjvLine = kjvMatch[1];
    const words = kjvLine
      .replace(/\([^)]*\)/g, " ")
      .replace(/\[[^\]]*\]/g, " ")
      .split(/[,;.]+/)
      .map(s => s.trim())
      .filter(s => s.length > 0)
      .flatMap(phrase => {
        const parts = phrase.split(/\s+/).filter(w => /^[a-zA-Z'-]+$/.test(w) && w.length > 1);
        return parts;
      });

    const uniqueWords = [...new Set(words.map(w => w.toLowerCase()))];
    if (uniqueWords.length === 0) return [];

    const skipWords = new Set([
      "the", "of", "to", "in", "for", "and", "or", "be", "is", "it",
      "an", "as", "at", "by", "on", "up", "so", "if", "no", "do",
      "own", "one", "but", "not", "all", "may", "can", "has", "had",
      "was", "are", "did", "his", "her", "its", "our", "thy", "my",
      "who", "how", "any", "out", "yet", "too", "nor", "per", "let",
      "also", "been", "each", "from", "have", "into", "more", "most",
      "much", "only", "over", "some", "such", "than", "that", "them",
      "then", "they", "this", "very", "well", "what", "when", "will",
      "with", "your", "self", "make", "like"
    ]);

    const meaningfulWords = uniqueWords.filter(w => !skipWords.has(w));
    const searchWords = meaningfulWords.length > 0 ? meaningfulWords : uniqueWords.slice(0, 3);

    if (searchWords.length === 0) return [];

    const isOT = strongsNumber.startsWith("H");
    const testamentCondition = isOT ? "b.testament IN ('OT','Apocrypha')" : "b.testament = 'NT'";

    const wordConditions = searchWords.map((_, i) => `v.text ~* $${i + 1}`).join(" OR ");
    const params = searchWords.map(w => `\\m${w.replace(/[\\^$.|?*+(){}[\]]/g, "\\$&")}\\M`);

    const result = await pool.query(
      `SELECT v.id, v.book_id AS "bookId", v.chapter, v.verse, v.text,
              b.id AS "bid", b.name, b.testament
       FROM verses v
       JOIN books b ON b.id = v.book_id
       WHERE ${testamentCondition}
         AND (${wordConditions})
       ORDER BY v.book_id, v.chapter, v.verse
       LIMIT 200`,
      params
    );

    return result.rows.map((r: any) => ({
      verse: { id: r.id, bookId: r.bookId, chapter: r.chapter, verse: r.verse, text: r.text },
      book: { id: r.bid, name: r.name, testament: r.testament },
    }));
  }

  async getDictionaryEntry(word: string): Promise<DictionaryEntry | undefined> {
    const [entry] = await db.select().from(dictionary)
      .where(ilike(dictionary.word, word));
    return entry;
  }

  async searchDictionary(query: string): Promise<DictionaryEntry[]> {
    return await db.select().from(dictionary)
      .where(
        sql`${dictionary.word} ILIKE ${`%${query}%`} OR ${dictionary.definition} ILIKE ${`%${query}%`}`
      )
      .limit(50);
  }

  async getCrudensEntry(word: string): Promise<CrudensEntry | undefined> {
    const [entry] = await db.select().from(crudens)
      .where(ilike(crudens.word, word));
    return entry;
  }

  async searchCrudens(query: string): Promise<CrudensEntry[]> {
    return await db.select().from(crudens)
      .where(
        sql`${crudens.word} ILIKE ${`%${query}%`} OR ${crudens.references} ILIKE ${`%${query}%`}`
      )
      .limit(50);
  }
}

export const storage = new DatabaseStorage();
