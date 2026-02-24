import { pgTable, text, serial, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const books = pgTable("books", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  testament: text("testament").notNull(), // 'OT', 'NT', 'Apocrypha'
});

export const verses = pgTable("verses", {
  id: serial("id").primaryKey(),
  bookId: integer("book_id").notNull(),
  chapter: integer("chapter").notNull(),
  verse: integer("verse").notNull(),
  text: text("text").notNull(),
});

export const strongs = pgTable("strongs", {
  id: serial("id").primaryKey(),
  strongsNumber: text("strongs_number").notNull().unique(),
  originalWord: text("original_word").notNull(),
  definition: text("definition").notNull(),
  gloss: text("gloss"),
  partOfSpeech: text("part_of_speech"),
  pronunciation: text("pronunciation"),
  etymology: text("etymology"),
});

export const dictionary = pgTable("dictionary", {
  id: serial("id").primaryKey(),
  word: text("word").notNull().unique(),
  definition: text("definition").notNull(),
});

export const crudens = pgTable("crudens", {
  id: serial("id").primaryKey(),
  word: text("word").notNull().unique(),
  references: text("references").notNull(),
});

// === BASE SCHEMAS ===
export const insertBookSchema = createInsertSchema(books).omit({ id: true });
export const insertVerseSchema = createInsertSchema(verses).omit({ id: true });
export const insertStrongsSchema = createInsertSchema(strongs).omit({ id: true });
export const insertDictionarySchema = createInsertSchema(dictionary).omit({ id: true });
export const insertCrudensSchema = createInsertSchema(crudens).omit({ id: true });

// === EXPLICIT API CONTRACT TYPES ===
export type Book = typeof books.$inferSelect;
export type BookWithChapterCount = Book & { chapterCount: number };
export type Verse = typeof verses.$inferSelect;
export type StrongsEntry = typeof strongs.$inferSelect;
export type DictionaryEntry = typeof dictionary.$inferSelect;
export type CrudensEntry = typeof crudens.$inferSelect;

export type VerseWithBook = {
  verse: Verse;
  book: Book;
};
