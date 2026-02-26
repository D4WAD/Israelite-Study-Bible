import { pgTable, text, serial, integer, timestamp, varchar, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export * from "./models/auth";

export const books = pgTable("books", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  testament: text("testament").notNull(), // 'OT', 'NT'
});

export const verses = pgTable("verses", {
  id: serial("id").primaryKey(),
  bookId: integer("book_id").notNull(),
  chapter: integer("chapter").notNull(),
  verse: integer("verse").notNull(),
  text: text("text").notNull(),
  originalText: text("original_text"),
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

export const highlights = pgTable("highlights", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id"),
  bookId: integer("book_id").notNull(),
  chapter: integer("chapter").notNull(),
  verse: integer("verse").notNull(),
  color: text("color").notNull(),
});

export const notes = pgTable("notes", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id"),
  bookId: integer("book_id").notNull(),
  chapter: integer("chapter").notNull(),
  verse: integer("verse").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const sharedPosts = pgTable("shared_posts", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  type: text("type").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  bookId: integer("book_id"),
  chapter: integer("chapter"),
  verse: integer("verse"),
  likes: integer("likes").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const postLikes = pgTable("post_likes", {
  id: serial("id").primaryKey(),
  postId: integer("post_id").notNull(),
  userId: varchar("user_id").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// === BASE SCHEMAS ===
export const insertBookSchema = createInsertSchema(books).omit({ id: true });
export const insertVerseSchema = createInsertSchema(verses).omit({ id: true });
export const insertStrongsSchema = createInsertSchema(strongs).omit({ id: true });
export const insertDictionarySchema = createInsertSchema(dictionary).omit({ id: true });
export const insertCrudensSchema = createInsertSchema(crudens).omit({ id: true });
export const insertHighlightSchema = createInsertSchema(highlights).omit({ id: true });
export const insertNoteSchema = createInsertSchema(notes).omit({ id: true, createdAt: true });
export const insertSharedPostSchema = createInsertSchema(sharedPosts).omit({ id: true, likes: true, createdAt: true });
export const insertPostLikeSchema = createInsertSchema(postLikes).omit({ id: true, createdAt: true });

// === EXPLICIT API CONTRACT TYPES ===
export type Book = typeof books.$inferSelect;
export type BookWithChapterCount = Book & { chapterCount: number };
export type Verse = typeof verses.$inferSelect;
export type StrongsEntry = typeof strongs.$inferSelect;
export type DictionaryEntry = typeof dictionary.$inferSelect;
export type CrudensEntry = typeof crudens.$inferSelect;

export type Highlight = typeof highlights.$inferSelect;
export type InsertHighlight = z.infer<typeof insertHighlightSchema>;
export type Note = typeof notes.$inferSelect;
export type InsertNote = z.infer<typeof insertNoteSchema>;
export type SharedPost = typeof sharedPosts.$inferSelect;
export type InsertSharedPost = z.infer<typeof insertSharedPostSchema>;
export type PostLike = typeof postLikes.$inferSelect;

export type SharedPostWithUser = SharedPost & {
  userName: string;
  userImage: string | null;
  userIsAdmin: boolean;
  bookName?: string;
  liked: boolean;
};

export type VerseWithBook = {
  verse: Verse;
  book: Book;
};
