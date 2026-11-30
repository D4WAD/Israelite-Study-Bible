import { pgTable, text, serial, integer, timestamp, varchar, boolean, jsonb, uniqueIndex, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./models/auth";

export * from "./models/auth";

// File inventory while an account exists, durable removal outbox afterwards.
// No FK: queued cleanup must survive deletion of its owner.
export const mediaFileCleanup = pgTable("media_file_cleanup", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id"),
  category: text("category").notNull(),
  filename: text("filename").notNull(),
  remote: boolean("remote").notNull().default(false),
  pending: boolean("pending").notNull().default(false),
  attempts: integer("attempts").notNull().default(0),
  lastError: text("last_error"),
  nextAttemptAt: timestamp("next_attempt_at", { withTimezone: true }).notNull().defaultNow(),
}, t => ({
  file: uniqueIndex("media_file_cleanup_file_unique").on(t.category, t.filename),
  pending: index("media_file_cleanup_pending_idx").on(t.pending, t.nextAttemptAt),
}));

// Separate daily check-ins from the self-paced plan's completed sessions.
export const studyPreferences = pgTable("study_preferences", {
  userId: varchar("user_id").primaryKey(),
  timezone: text("timezone").notNull(),
  remindersEnabled: boolean("reminders_enabled").notNull().default(true),
});

export const studyPositions = pgTable("study_positions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  planId: text("plan_id").notNull(),
  sessionId: text("session_id").notNull(),
}, t => ({ unique: uniqueIndex("study_position_user_plan_unique").on(t.userId, t.planId) }));

export const studySessions = pgTable("study_sessions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  planId: text("plan_id").notNull(),
  sessionId: text("session_id").notNull(),
  completedAt: timestamp("completed_at", { withTimezone: true }).notNull().defaultNow(),
}, t => ({ unique: uniqueIndex("study_session_user_plan_unique").on(t.userId, t.planId, t.sessionId) }));

export const studyCheckins = pgTable("study_checkins", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  planId: text("plan_id").notNull(),
  localDate: text("local_date").notNull(),
  completedAt: timestamp("completed_at", { withTimezone: true }).notNull().defaultNow(),
}, t => ({ unique: uniqueIndex("study_checkin_user_date_unique").on(t.userId, t.planId, t.localDate) }));

export const studyReminders = pgTable("study_reminders", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  planId: text("plan_id").notNull(),
  localDate: text("local_date").notNull(),
  slot: integer("slot").notNull(),
  notificationId: integer("notification_id"),
  pushFinished: boolean("push_finished").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, t => ({ unique: uniqueIndex("study_reminder_user_date_slot_unique").on(t.userId, t.planId, t.localDate, t.slot) }));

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
  geseniusDefinition: text("gesenius_definition"),
  greekLexiconDefinition: text("greek_lexicon_definition"),
  language: text("language").notNull().default("Hebrew"),
  definitionSource: text("definition_source").notNull().default("Strong's Exhaustive Concordance"),
  definitionSourceVersion: text("definition_source_version").notNull().default("bundled-v1"),
  definitionSourceUrl: text("definition_source_url"),
});

export const lexiconStudySummaries = pgTable("lexicon_study_summaries", {
  id: serial("id").primaryKey(),
  strongsNumber: text("strongs_number").notNull(),
  referenceWork: text("reference_work").notNull(),
  sourceVersion: text("source_version").notNull(),
  promptVersion: text("prompt_version").notNull(),
  sourceUrl: text("source_url").notNull(),
  sourcePart: text("source_part").notNull(),
  sourceExcerpt: text("source_excerpt").notNull(),
  sourceLineStart: integer("source_line_start").notNull(),
  sourceLineEnd: integer("source_line_end").notNull(),
  aiSummary: text("ai_summary").notNull(),
  biblicalUsageOutline: jsonb("biblical_usage_outline").$type<string[]>().notNull().default([]),
  confidence: text("confidence").notNull(),
  model: text("model").notNull(),
  generatedAt: timestamp("generated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
  sourceSummaryUnique: uniqueIndex("lexicon_study_summary_source_idx").on(
    table.strongsNumber,
    table.referenceWork,
    table.sourceVersion,
    table.promptVersion,
  ),
}));

export const lexiconStudyRateLimits = pgTable("lexicon_study_rate_limits", {
  requesterKey: text("requester_key").primaryKey(),
  windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
  requestCount: integer("request_count").notNull(),
});

export type VerseStrongsSourceToken = {
  surface: string;
  strongsNumbers: string[];
  originalWords: string[];
  morphology: string[];
};

export type VerseStrongsEntrySummary = {
  strongsNumber: string;
  originalWord: string;
  gloss: string;
  language: "Hebrew" | "Aramaic" | "Greek";
};

export type VerseStrongsWord = {
  wordIndex: number;
  surface: string;
  sourceSurface: string;
  sourceTokenIndex: number | null;
  strongsNumbers: string[];
  entries: VerseStrongsEntrySummary[];
};

export type ChapterStrongsMap = Record<number, Record<number, VerseStrongsWord>>;

export type ChapterStrongsResponse = {
  source: {
    name: string;
    version: string;
    url: string;
    noticeUrl: string;
  } | null;
  verses: ChapterStrongsMap;
};

export const verseStrongs = pgTable("verse_strongs", {
  id: serial("id").primaryKey(),
  bookId: integer("book_id").notNull(),
  chapter: integer("chapter").notNull(),
  verse: integer("verse").notNull(),
  sourceText: text("source_text").notNull(),
  tokens: jsonb("tokens").$type<VerseStrongsSourceToken[]>().notNull(),
  strongsNumbers: text("strongs_numbers").array().notNull().default([]),
  sourceName: text("source_name").notNull(),
  sourceVersion: text("source_version").notNull(),
  sourceUrl: text("source_url").notNull(),
}, (table) => ({
  verseUnique: uniqueIndex("verse_strongs_reference_unique").on(table.bookId, table.chapter, table.verse),
  chapterIndex: index("verse_strongs_chapter_idx").on(table.bookId, table.chapter),
}));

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
  mediaCreationId: integer("media_creation_id").unique().references(() => mediaCreations.id, { onDelete: "cascade" }),
  mediaKind: text("media_kind"),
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

export const postComments = pgTable("post_comments", {
  id: serial("id").primaryKey(),
  postId: integer("post_id").notNull(),
  userId: varchar("user_id").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPostCommentSchema = createInsertSchema(postComments).omit({ id: true, createdAt: true });

export const bookmarks = pgTable("bookmarks", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  bookId: integer("book_id").notNull(),
  chapter: integer("chapter").notNull(),
  verse: integer("verse"),
  label: text("label"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  fromUserId: varchar("from_user_id"),
  type: text("type").notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  noteId: integer("note_id"),
  read: boolean("read").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const conversations = pgTable("conversations", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id"),
  title: text("title").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  conversationId: integer("conversation_id").notNull(),
  role: text("role").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const bookIntroductions = pgTable("book_introductions", {
  id: serial("id").primaryKey(),
  bookId: integer("book_id").notNull().unique(),
  introduction: text("introduction").notNull(),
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
export const insertBookmarkSchema = createInsertSchema(bookmarks).omit({ id: true, createdAt: true });
export const insertNotificationSchema = createInsertSchema(notifications).omit({ id: true, read: true, createdAt: true });
export const insertConversationSchema = createInsertSchema(conversations).omit({ id: true, createdAt: true });
export const insertMessageSchema = createInsertSchema(messages).omit({ id: true, createdAt: true });

export const pageViews = pgTable("page_views", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id"),
  panelId: text("panel_id").notNull(),
  country: text("country"),
  region: text("region"),
  city: text("city"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPageViewSchema = createInsertSchema(pageViews).omit({ id: true, createdAt: true });

export const appSettings = pgTable("app_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

export const pageContent = pgTable("page_content", {
  id: serial("id").primaryKey(),
  pageId: text("page_id").notNull(),
  sectionId: text("section_id").notNull(),
  content: text("content").notNull(),
  userId: varchar("user_id"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertPageContentSchema = createInsertSchema(pageContent).omit({ id: true, updatedAt: true });

export const flags = pgTable("flags", {
  id: serial("id").primaryKey(),
  reporterId: varchar("reporter_id").notNull(),
  targetType: text("target_type").notNull(),
  targetId: integer("target_id").notNull(),
  reason: text("reason").notNull(),
  details: text("details"),
  status: text("status").default("pending").notNull(),
  resolvedBy: varchar("resolved_by"),
  resolvedAt: timestamp("resolved_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertFlagSchema = createInsertSchema(flags).omit({ id: true, status: true, resolvedBy: true, resolvedAt: true, createdAt: true });

export const customFeasts = pgTable("custom_feasts", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  name: text("name").notNull(),
  hebrewName: text("hebrew_name"),
  date: text("date").notNull(),
  endDate: text("end_date"),
  description: text("description"),
  type: text("type").default("custom").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertCustomFeastSchema = createInsertSchema(customFeasts).omit({ id: true, createdAt: true });

export const pushSubscriptions = pgTable("push_subscriptions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  endpoint: text("endpoint").notNull(),
  p256dh: text("p256dh").notNull(),
  auth: text("auth").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPushSubscriptionSchema = createInsertSchema(pushSubscriptions).omit({ id: true, createdAt: true });

// Native registrations are separate from browser VAPID subscriptions. The
// installation proof permits secure cleanup even after its session expires.
export const nativePushDevices = pgTable("native_push_devices", {
  installationHash: varchar("installation_hash", { length: 64 }).primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  accountGeneration: varchar("account_generation", { length: 40 }).notNull(),
  token: text("token").notNull().unique(),
  locale: varchar("locale", { length: 2 }).notNull().default("en"),
  lastTicket: text("last_ticket"),
  ticketAt: timestamp("ticket_at"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const historyEntries = pgTable("history_entries", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  year: text("year").notNull(),
  sortYear: integer("sort_year").notNull(),
  period: text("period"),
  description: text("description").notNull(),
  references: text("references"),
  imageUrl: text("image_url"),
  addedByUserId: text("added_by_user_id"),
  source: text("source"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertHistoryEntrySchema = createInsertSchema(historyEntries).omit({ id: true, createdAt: true });
export type HistoryEntry = typeof historyEntries.$inferSelect;
export type InsertHistoryEntry = z.infer<typeof insertHistoryEntrySchema>;

// === EXPLICIT API CONTRACT TYPES ===
export type Book = typeof books.$inferSelect;
export type BookIntroduction = typeof bookIntroductions.$inferSelect;
export type BookWithChapterCount = Book & { chapterCount: number };
export type Verse = typeof verses.$inferSelect & {
  redLetterWordIndices?: number[];
};
export type StrongsEntry = typeof strongs.$inferSelect;
export type DictionaryEntry = typeof dictionary.$inferSelect;
export type CrudensEntry = typeof crudens.$inferSelect;

export type Highlight = typeof highlights.$inferSelect;
export type InsertHighlight = z.infer<typeof insertHighlightSchema>;
export type Note = typeof notes.$inferSelect;
export type InsertNote = z.infer<typeof insertNoteSchema>;
export type SharedPost = typeof sharedPosts.$inferSelect;
export type InsertSharedPost = z.infer<typeof insertSharedPostSchema>;
export type Bookmark = typeof bookmarks.$inferSelect;
export type InsertBookmark = z.infer<typeof insertBookmarkSchema>;
export type BookmarkWithBook = Bookmark & { bookName: string };
export type PostLike = typeof postLikes.$inferSelect;
export type PostComment = typeof postComments.$inferSelect;
export type InsertPostComment = z.infer<typeof insertPostCommentSchema>;

export type PostCommentWithUser = PostComment & {
  userName: string;
  userImage: string | null;
  userIsAdmin: boolean;
};
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;

export type Conversation = typeof conversations.$inferSelect;
export type Message = typeof messages.$inferSelect;

export type NotificationWithUser = Notification & {
  fromUserName: string | null;
  fromUserImage: string | null;
  fromUserIsAdmin: boolean;
};

export type SharedPostWithUser = SharedPost & {
  userName: string;
  userImage: string | null;
  userIsAdmin: boolean;
  bookName?: string;
  liked: boolean;
  commentCount: number;
};

export type Flag = typeof flags.$inferSelect;
export type InsertFlag = z.infer<typeof insertFlagSchema>;

export type FlagWithDetails = Flag & {
  reporterName: string;
  reporterImage: string | null;
  targetContent: string | null;
  targetUserName: string | null;
};

export type CustomFeast = typeof customFeasts.$inferSelect;
export type InsertCustomFeast = z.infer<typeof insertCustomFeastSchema>;

export type PushSubscription = typeof pushSubscriptions.$inferSelect;
export type InsertPushSubscription = z.infer<typeof insertPushSubscriptionSchema>;

export type PageContent = typeof pageContent.$inferSelect;
export type InsertPageContent = z.infer<typeof insertPageContentSchema>;

export const namePronunciations = pgTable("name_pronunciations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  pronunciation: text("pronunciation").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export type NamePronunciation = typeof namePronunciations.$inferSelect;

export const nameReplacements = pgTable("name_replacements", {
  id: serial("id").primaryKey(),
  oldName: text("old_name").notNull(),
  newName: text("new_name").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export type NameReplacement = typeof nameReplacements.$inferSelect;

export const crossReferences = pgTable("cross_references", {
  id: serial("id").primaryKey(),
  sourceBookId: integer("source_book_id").notNull(),
  sourceChapter: integer("source_chapter").notNull(),
  sourceVerse: integer("source_verse").notNull(),
  references: jsonb("references").notNull().$type<CrossRef[]>(),
});

export type CrossRef = {
  book: string;
  chapter: number;
  verseStart: number;
  verseEnd?: number;
};

export type CrossReference = typeof crossReferences.$inferSelect;

export type VerseWithBook = {
  verse: Verse;
  book: Book;
};

export type VerseSearchPage = {
  results: VerseWithBook[];
  nextOffset: number | null;
};

export type StrongsUsageResponse = {
  totalVerseCount: number;
  books: Array<{
    id: number;
    name: string;
    testament: string;
    verseCount: number;
  }>;
  translations: Array<{
    text: string;
    count: number;
  }>;
  examples: VerseWithBook[];
};

export const videoClips = pgTable("video_clips", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  sourceUrl: text("source_url").notNull(),
  title: text("title").notNull().default(""),
  startSec: integer("start_sec").notNull(),
  endSec: integer("end_sec").notNull(),
  mode: text("mode").notNull(), // 'manual' | 'ai'
  status: text("status").notNull().default("pending"), // pending | processing | ready | error
  error: text("error"),
  filePath: text("file_path"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertVideoClipSchema = createInsertSchema(videoClips).omit({
  id: true,
  createdAt: true,
  status: true,
  error: true,
  filePath: true,
});
export type InsertVideoClip = z.infer<typeof insertVideoClipSchema>;
export type VideoClip = typeof videoClips.$inferSelect;

export const mediaCreations = pgTable("media_creations", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  kind: text("kind").notNull(), // 'image' | 'video'
  prompt: text("prompt").notNull(),
  title: text("title").notNull().default(""),
  inputFiles: jsonb("input_files").$type<string[]>().default([]), // uploaded source file names
  status: text("status").notNull().default("pending"), // pending | processing | ready | error
  error: text("error"),
  filePath: text("file_path"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertMediaCreationSchema = createInsertSchema(mediaCreations).omit({
  id: true,
  createdAt: true,
  status: true,
  error: true,
  filePath: true,
});
export type InsertMediaCreation = z.infer<typeof insertMediaCreationSchema>;
export type MediaCreation = typeof mediaCreations.$inferSelect;
