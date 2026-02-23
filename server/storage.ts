import { db } from "./db";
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
    return await db.select().from(strongs)
      .where(
        sql`${strongs.strongsNumber} ILIKE ${`%${query}%`} OR ${strongs.originalWord} ILIKE ${`%${query}%`} OR ${strongs.definition} ILIKE ${`%${query}%`}`
      )
      .limit(50);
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
