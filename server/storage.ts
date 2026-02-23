import { db } from "./db";
import {
  books, verses, strongs, dictionary, crudens,
  type Book, type Verse, type StrongsEntry, type DictionaryEntry, type CrudensEntry, type VerseWithBook,
} from "@shared/schema";
import { eq, ilike, sql, and } from "drizzle-orm";

export interface IStorage {
  getBooks(): Promise<Book[]>;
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
  async getBooks(): Promise<Book[]> {
    return await db.select().from(books).orderBy(books.id);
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
