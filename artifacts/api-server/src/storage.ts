import { db, pool } from "./db";
import { withDisplayProfiles } from "./clerk-profiles";
import { getVerifiedRedLetterWordIndices } from "./red-letter-data";
import { H433_ELOAH_VERSES } from "./sacred-names-migration";
import {
  books, verses, strongs, dictionary, crudens, highlights, notes, sharedPosts, postLikes, postComments, bookmarks, notifications, pageViews, appSettings, flags, customFeasts, pushSubscriptions, pageContent, nameReplacements, namePronunciations, crossReferences, bookIntroductions, historyEntries, videoClips,
  type Book, type BookIntroduction, type BookWithChapterCount, type Verse, type StrongsEntry, type DictionaryEntry, type CrudensEntry, type VerseSearchPage, type VerseWithBook, type CrossReference, type CrossRef,
  type Highlight, type InsertHighlight, type Note, type InsertNote,
  type SharedPost, type InsertSharedPost, type SharedPostWithUser,
  type PostComment, type InsertPostComment, type PostCommentWithUser,
  type Bookmark, type InsertBookmark, type BookmarkWithBook,
  type Notification, type InsertNotification, type NotificationWithUser,
  type Flag, type InsertFlag, type FlagWithDetails,
  type CustomFeast, type InsertCustomFeast,
  type HistoryEntry, type InsertHistoryEntry,
  type PushSubscription, type InsertPushSubscription,
  type NameReplacement,
  type NamePronunciation,
  type VideoClip, type InsertVideoClip,
  type ChapterStrongsMap, type ChapterStrongsResponse, type VerseStrongsSourceToken,
  type StrongsUsageResponse,
  mediaCreations, type MediaCreation, type InsertMediaCreation,
} from "@workspace/db";
import { splitVerseWords } from "@shared/strongs-phrases";
import { eq, ilike, sql, and, count, desc, isNull } from "drizzle-orm";
import OpenAI from "openai";
import {
  getSacredNameStrongsNumbers,
  pickStrongsForTestament,
} from "@shared/sacred-name-strongs";

const APOCRYPHA_BOOK_IDS = new Set([67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82]);
const SPANISH_VERSIONS = new Set(["isb-es", "rv1960", "nvi-es", "lbla"]);

const apocryphaTranslationCache = new Map<string, Verse[]>();

async function translateVersesToSpanish(englishVerses: Verse[], bookId: number, chapter: number): Promise<Verse[]> {
  const cacheKey = `${bookId}_${chapter}`;
  const cached = apocryphaTranslationCache.get(cacheKey);
  if (cached) return cached;

  if (englishVerses.length === 0) return [];

  try {
    const translateOpenai = new OpenAI({
      apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
      baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
    });

    const batchSize = 15;
    const translatedVerses: Verse[] = [];

    for (let i = 0; i < englishVerses.length; i += batchSize) {
      const batch = englishVerses.slice(i, i + batchSize);
      const numberedText = batch.map(v => `[${v.verse}] ${v.text.replace(/^#\s*/, "")}`).join("\n");

      const completion = await translateOpenai.chat.completions.create({
        model: "gpt-5-mini",
        messages: [
          {
            role: "system",
            content: `You are a biblical Scripture translator specializing in the Deuterocanonical/Apocrypha books. Translate the following Bible verses from English to Spanish. Maintain the solemn, reverent tone appropriate for Scripture. Keep verse numbers in [brackets] exactly as given. Keep proper nouns (names of people and places) in their standard Spanish biblical forms. When referring to the divine name, always use "Jehová (Yahawah)" instead of just "Jehová" or "the LORD". Return ONLY the translated verses, one per line, preserving the [number] format.`,
          },
          { role: "user", content: numberedText },
        ],
        max_completion_tokens: 4000,
        reasoning_effort: "minimal",
      });

      const translated = completion.choices[0]?.message?.content || "";
      const lines = translated.split("\n").filter(l => l.trim());

      for (const line of lines) {
        const match = line.match(/^\[(\d+)\]\s*(.*)/);
        if (match) {
          const verseNum = parseInt(match[1]);
          const original = batch.find(v => v.verse === verseNum);
          if (original) {
            translatedVerses.push({
              ...original,
              text: match[2].trim(),
              originalText: original.text,
            });
          }
        }
      }

      for (const v of batch) {
        if (!translatedVerses.find(tv => tv.verse === v.verse && tv.bookId === v.bookId)) {
          translatedVerses.push(v);
        }
      }
    }

    translatedVerses.sort((a, b) => a.verse - b.verse);

    apocryphaTranslationCache.set(cacheKey, translatedVerses);
    if (apocryphaTranslationCache.size > 2000) {
      const firstKey = apocryphaTranslationCache.keys().next().value;
      if (firstKey) apocryphaTranslationCache.delete(firstKey);
    }

    return translatedVerses;
  } catch (error) {
    console.error("Apocrypha translation error:", error);
    return englishVerses;
  }
}

function cleanApiVerseText(text: string): string {
  return text
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<sup>.*?<\/sup>/gi, "")
    .replace(/<S>\d+<\/S>/gi, "")
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function reverseSacredNames(text: string): string {
  let t = text;
  t = t.replace(/Joshua \(Yahawashi\)/g, "Joshua");
  t = t.replace(/Ezra \(Izara\)/g, "Ezra");
  t = t.replace(/Nehemiah \(Nachamayah\)/g, "Nehemiah");
  t = t.replace(/Esther \(Asathar\)/g, "Esther");
  t = t.replace(/Job \(Ayawab\)/g, "Job");
  t = t.replace(/David \(Dawad\)/g, "David");
  t = t.replace(/Psalm \(Zamayar\)/g, "Psalm");
  t = t.replace(/Ephraim \(Ahparyam\)/g, "Ephraim");
  t = t.replace(/Judah \(Yahawadah\)/g, "Judah");
  t = t.replace(/Yasharahlites/g, "Israelites");
  t = t.replace(/Yasharahlite/g, "Israelite");
  t = t.replace(/Yasharahla/g, "Israel");
  t = t.replace(/YAHAWASHI/g, "JESUS");
  t = t.replace(/Yahawashi/g, "Jesus");
  t = t.replace(/HaMashiach/g, "Christ");
  t = t.replace(/\bYahawah ahlahayam\b/g, "the LORD God");
  t = t.replace(/\bthe Lord Yahawah\b/g, "the Lord GOD");
  t = t.replace(/\bYahawah thy God\b/g, "the LORD thy God");
  t = t.replace(/\bYahawah your God\b/g, "the LORD your God");
  t = t.replace(/\bYahawah my God\b/g, "the LORD my God");
  t = t.replace(/\bYahawah our God\b/g, "the LORD our God");
  t = t.replace(/\bYahawah his God\b/g, "the LORD his God");
  t = t.replace(/\bYahawah their God\b/g, "the LORD their God");
  t = t.replace(/\bYahawah\b/g, "the LORD");
  return t;
}

function withVerifiedRedLetters(
  verse: Verse,
  displayText: string,
  canonicalKjvText: string,
): Verse {
  const redLetterWordIndices = getVerifiedRedLetterWordIndices(
    verse.bookId,
    verse.chapter,
    verse.verse,
    canonicalKjvText,
    displayText,
  );
  return {
    ...verse,
    text: displayText,
    ...(redLetterWordIndices.length > 0 ? { redLetterWordIndices } : {}),
  };
}

function isH433Verse(bookId: number, chapter: number, verse: number): boolean {
  return H433_ELOAH_VERSES.some(v => v.bookId === bookId && v.chapter === chapter && v.verse === verse);
}

function applySpanishSacredNames(text: string, bookId?: number, chapter?: number, verse?: number): string {
  let t = text;
  const useEloah = bookId !== undefined && chapter !== undefined && verse !== undefined && isH433Verse(bookId, chapter, verse);
  const godName = useEloah ? "Ahlawah" : "Ahlahayam";
  t = t.replace(/\bJesucristo\b/g, "Yahawashi HaMashiach (Jesucristo)");
  t = t.replace(/\bJesús\b/g, "Yahawashi (Jesús)");
  t = t.replace(/\bJESÚS\b/g, "YAHAWASHI (JESÚS)");
  t = t.replace(/\bCristo\b/g, "HaMashiach (Cristo)");
  t = t.replace(/\bel SEÑOR Dios\b/g, `Yahawah Dios (${godName})`);
  t = t.replace(/\bel SEÑOR tu Dios\b/g, `Yahawah tu Dios (${godName})`);
  t = t.replace(/\bel SEÑOR su Dios\b/g, `Yahawah su Dios (${godName})`);
  t = t.replace(/\bel SEÑOR nuestro Dios\b/g, `Yahawah nuestro Dios (${godName})`);
  t = t.replace(/\bel SEÑOR mi Dios\b/g, `Yahawah mi Dios (${godName})`);
  t = t.replace(/\bel SEÑOR vuestro Dios\b/g, `Yahawah vuestro Dios (${godName})`);
  t = t.replace(/\bSEÑOR\b/g, "Yahawah");
  t = t.replace(/\bJehová\b/g, "Yahawah");
  t = t.replace(/\bDios\b(?! \(Ahlahayam\)| \(Ahlawah\))/g, `Dios (${godName})`);
  t = t.replace(/\bIsrael\b/g, "Yasharahla (Israel)");
  t = t.replace(/\bisraelitas\b/g, "Yasharahlitas (israelitas)");
  t = t.replace(/\bisraelita\b/g, "Yasharahlita (israelita)");
  t = t.replace(/\bJosué\b/g, "Yahawashi (Josué)");
  t = t.replace(/\bMoisés\b/g, "Mashah (Moisés)");
  t = t.replace(/\bAbraham\b/g, "Abaraham");
  t = t.replace(/\bAbram\b/g, "Abaram");
  t = t.replace(/\bIsaac\b/g, "Yatazachaq (Isaac)");
  t = t.replace(/\bJacob\b/g, "Yaiqab (Jacob)");
  t = t.replace(/\bDavid\b/g, "Dawad (David)");
  t = t.replace(/\bJudá\b/g, "Yahawadah (Judá)");
  t = t.replace(/\bEfraín\b/g, "Ahparyam (Efraín)");
  t = t.replace(/\bNoé\b/g, "Nach (Noé)");
  t = t.replace(/\bEva\b/g, "Chawah (Eva)");
  t = t.replace(/\bJuan\b/g, "Yawachanan (Juan)");
  t = t.replace(/\bEsdras\b/g, "Izara (Esdras)");
  t = t.replace(/\bNehemías\b/g, "Nachamayah (Nehemías)");
  t = t.replace(/\bEster\b/g, "Asathar (Ester)");
  t = t.replace(/\bJob\b/g, "Ayawab (Job)");
  t = t.replace(/\bEnoc\b/g, "Chanawak (Enoc)");
  t = t.replace(/\bCaín\b/g, "Qayan (Caín)");
  t = t.replace(/\bAbel\b/g, "Habal (Abel)");
  t = t.replace(/\bSet\b/g, "Shath (Set)");
  t = t.replace(/\bSem\b/g, "Sham (Sem)");
  t = t.replace(/\bCam\b/g, "Chaim (Cam)");
  t = t.replace(/\bEdom\b/g, "Ahdawam (Edom)");
  t = t.replace(/Dios \(Ahlahayam\) Dios \(Ahlahayam\)/g, "Dios (Ahlahayam)");
  t = t.replace(/Dios \(Ahlawah\) Dios \(Ahlawah\)/g, "Dios (Ahlawah)");
  return t;
}

// Translation-faithful text for verses a source API omits, keyed by
// `${translationCode}:${bookId}:${chapter}` -> { verseNumber: text }.
// GNTD omits Sirach 26:19-27 (expanded Greek "GII" text); this is the GNT's
// own wording for those verses.
const TRANSLATION_SUPPLEMENTAL_VERSES = new Map<string, Record<number, string>>([
  ["GNTD:73:26", {
    19: "My child, stay healthy while you are young, and don't give your strength to strangers.",
    20: "Search the whole land for a fertile field, and plant it with your own seed, trusting your own good stock.",
    21: "Then your children will survive and grow up confident of their good family.",
    22: "A prostitute is like spit; a married woman who has affairs brings death to her lovers.",
    23: "A lawless man will get a godless wife, as he deserves, but a man who honors the Lord will have a devout wife.",
    24: "A shameless wife enjoys making a disgrace of herself, but a modest wife will act modestly even alone with her husband.",
    25: "A self-willed woman is a bitch, but a woman with a sense of decency honors the Lord.",
    26: "A wife who honors her husband will seem wise to everyone; but if she dishonors him by her overbearing attitude, everyone will know that she is ungodly. Fortunate is the husband of a good wife, because he will live twice as long.",
    27: "A loud-mouthed, talkative woman is like a trumpet sounding the signal for attack, and any man who has such a wife will spend his life at war.",
  }],
]);

const DB_BOOK_TO_GNT_API = new Map<number, number>([
  [1,1],[2,2],[3,3],[4,4],[5,5],[6,6],[7,7],[8,8],[9,9],[10,10],
  [11,11],[12,12],[13,13],[14,14],[15,15],[16,16],[17,17],[18,18],[19,19],[20,20],
  [21,21],[66,22],[22,23],[23,24],[24,25],[25,26],[26,27],[27,28],[28,29],[29,30],
  [30,31],[31,32],[32,33],[33,34],[34,35],[35,36],[36,37],[37,38],[38,39],
  [39,40],[40,41],[41,42],[42,43],[43,44],[44,45],[45,46],[46,47],[47,48],[48,49],
  [49,50],[50,51],[51,52],[52,53],[53,54],[54,55],[55,56],[56,57],[57,58],[58,59],
  [59,60],[60,61],[61,62],[62,63],[63,64],[64,65],[65,66],
  [67,67],[68,77],[69,68],[70,69],[71,81],[72,70],[73,71],[74,73],
  [75,82],[76,78],[77,79],[78,83],[79,74],[80,75],
]);

function normaliseAlignmentWord(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/^[^a-zA-Z]+|[^a-zA-Z]+$/g, "")
    .toLowerCase();
}

export function orderContextualStrongsEntries<T extends {
  strongsNumber: string;
  gloss?: string | null;
  definition?: string | null;
}>(sourceSurface: string, entries: T[]): T[] {
  const sourceWord = normaliseAlignmentWord(splitVerseWords(sourceSurface).at(-1) || sourceSurface);
  if (!sourceWord || entries.length < 2) return entries;

  const startsWithSourceWord = (entry: T) => {
    const lexicalLead = entry.gloss || entry.definition || "";
    const firstWord = lexicalLead.match(/[A-Za-z]+/)?.[0] || "";
    return normaliseAlignmentWord(firstWord) === sourceWord;
  };

  return entries
    .map((entry, index) => ({ entry, index, isWholeWordEntry: startsWithSourceWord(entry) }))
    .sort((left, right) =>
      Number(right.isWholeWordEntry) - Number(left.isWholeWordEntry) ||
      left.index - right.index
    )
    .map(({ entry }) => entry);
}

export function alignVerseStrongs(
  displayText: string,
  sourceTokens: VerseStrongsSourceToken[],
  testament: string,
): Map<number, { sourceSurface: string; sourceTokenIndex: number | null; strongsNumbers: string[] }> {
  const displayWords = splitVerseWords(displayText).map((surface, wordIndex) => ({
    surface,
    wordIndex,
    normalised: normaliseAlignmentWord(surface),
  })).filter((word) => word.normalised);
  const sourceWords = sourceTokens.flatMap((token, sourceTokenIndex) =>
    splitVerseWords(token.surface).map((surface) => ({
      normalised: normaliseAlignmentWord(surface),
      token,
      sourceTokenIndex,
    })).filter((word) => word.normalised),
  );

  const sourceCount = sourceWords.length;
  const displayCount = displayWords.length;
  const lcs = Array.from(
    { length: sourceCount + 1 },
    () => new Uint16Array(displayCount + 1),
  );
  for (let sourceIndex = sourceCount - 1; sourceIndex >= 0; sourceIndex--) {
    for (let displayIndex = displayCount - 1; displayIndex >= 0; displayIndex--) {
      lcs[sourceIndex][displayIndex] =
        sourceWords[sourceIndex].normalised === displayWords[displayIndex].normalised
          ? lcs[sourceIndex + 1][displayIndex + 1] + 1
          : Math.max(lcs[sourceIndex + 1][displayIndex], lcs[sourceIndex][displayIndex + 1]);
    }
  }

  const result = new Map<number, {
    sourceSurface: string;
    sourceTokenIndex: number | null;
    strongsNumbers: string[];
  }>();
  let sourceIndex = 0;
  let displayIndex = 0;
  while (sourceIndex < sourceCount && displayIndex < displayCount) {
    if (sourceWords[sourceIndex].normalised === displayWords[displayIndex].normalised) {
      const token = sourceWords[sourceIndex].token;
      result.set(displayWords[displayIndex].wordIndex, {
        sourceSurface: token.surface,
        sourceTokenIndex: sourceWords[sourceIndex].sourceTokenIndex,
        strongsNumbers: token.strongsNumbers,
      });
      sourceIndex++;
      displayIndex++;
    } else if (lcs[sourceIndex + 1][displayIndex] >= lcs[sourceIndex][displayIndex + 1]) {
      sourceIndex++;
    } else {
      displayIndex++;
    }
  }

  for (const word of displayWords) {
    if (result.has(word.wordIndex)) continue;
    const sacredNumbers = getSacredNameStrongsNumbers(word.surface);
    if (!sacredNumbers?.length) continue;
    const strongsNumber = pickStrongsForTestament(sacredNumbers, testament);
    if (!strongsNumber) continue;
    result.set(word.wordIndex, {
      sourceSurface: "Explicit sacred-name mapping",
      sourceTokenIndex: null,
      strongsNumbers: [strongsNumber],
    });
  }
  return result;
}

export interface IStorage {
  getBooks(): Promise<BookWithChapterCount[]>;
  updateBookName(bookId: number, name: string): Promise<Book>;
  getBookIntroduction(bookId: number): Promise<BookIntroduction | undefined>;
  updateBookIntroduction(bookId: number, introduction: string): Promise<BookIntroduction>;
  getChapter(bookId: number, chapter: number, version?: string): Promise<Verse[]>;
  searchVerses(query: string, offset?: number, limit?: number): Promise<VerseSearchPage>;
  getGntChapter(bookId: number, chapter: number): Promise<Verse[]>;
  getStrongsEntry(strongsNumber: string): Promise<StrongsEntry | undefined>;
  searchStrongs(query: string): Promise<StrongsEntry[]>;
  getChapterStrongs(
    bookId: number,
    chapter: number,
    displayTexts?: ReadonlyMap<number, string>,
  ): Promise<ChapterStrongsResponse>;
  getStrongsVerses(strongsNumber: string): Promise<VerseWithBook[]>;
  getStrongsUsage(strongsNumber: string): Promise<StrongsUsageResponse>;
  updateGeseniusDefinition(strongsNumber: string, definition: string): Promise<void>;
  updateGreekLexiconDefinition(strongsNumber: string, definition: string): Promise<void>;
  getDictionaryEntry(word: string): Promise<DictionaryEntry | undefined>;
  searchDictionary(query: string): Promise<DictionaryEntry[]>;
  getCrudensEntry(word: string): Promise<CrudensEntry | undefined>;
  searchCrudens(query: string): Promise<CrudensEntry[]>;
  getHighlights(bookId: number, chapter: number, userId?: string): Promise<Highlight[]>;
  getAllHighlights(userId?: string): Promise<(Highlight & { bookName: string })[]>;
  setHighlight(data: InsertHighlight): Promise<Highlight>;
  removeHighlight(bookId: number, chapter: number, verse: number, userId?: string): Promise<void>;
  getNotes(bookId: number, chapter: number, userId?: string): Promise<Note[]>;
  getAllNotes(userId?: string): Promise<(Note & { bookName: string })[]>;
  addNote(data: InsertNote): Promise<Note>;
  updateNote(id: number, content: string, userId?: string): Promise<Note | undefined>;
  deleteNote(id: number, userId?: string): Promise<void>;
  getSharedPosts(currentUserId?: string): Promise<SharedPostWithUser[]>;
  createSharedPost(data: InsertSharedPost): Promise<SharedPost>;
  deleteSharedPost(id: number, userId: string, isAdmin?: boolean): Promise<void>;
  toggleLike(postId: number, userId: string): Promise<{ liked: boolean; likes: number }>;
  getComments(postId: number): Promise<PostCommentWithUser[]>;
  addComment(data: InsertPostComment): Promise<PostComment>;
  deleteComment(id: number, userId: string, isAdmin?: boolean): Promise<void>;
  logPageView(data: { userId?: string; panelId: string; country?: string; region?: string; city?: string }): Promise<void>;
  getAnalytics(): Promise<{
    panelStats: { panel_id: string; views: number }[];
    totalViews: number;
    uniqueUsers: number;
    dailyViews: { date: string; views: number }[];
    countryStats: { country: string; views: number; unique_users: number }[];
    regionStats: { country: string; region: string; views: number; unique_users: number }[];
  }>;
  setAppSetting(key: string, value: string): Promise<void>;
  getAppSetting(key: string): Promise<string | null>;
  createFlag(data: InsertFlag): Promise<Flag>;
  getFlags(status?: string): Promise<FlagWithDetails[]>;
  resolveFlag(id: number, adminUserId: string, action: "dismissed" | "removed"): Promise<Flag | undefined>;
  getFlagCount(): Promise<number>;
  hasUserFlagged(reporterId: string, targetType: string, targetId: number): Promise<boolean>;
  notifyAdminsOfBlockedContent(userId: string, contentType: string, blockedText: string): Promise<void>;
  getHistoryEntries(): Promise<HistoryEntry[]>;
  getHistoryEntry(id: number): Promise<HistoryEntry | undefined>;
  createHistoryEntry(data: InsertHistoryEntry): Promise<HistoryEntry>;
  updateHistoryEntry(id: number, data: Partial<InsertHistoryEntry>): Promise<HistoryEntry | undefined>;
  deleteHistoryEntry(id: number): Promise<void>;
  getCustomFeasts(userId: string): Promise<CustomFeast[]>;
  createCustomFeast(data: InsertCustomFeast): Promise<CustomFeast>;
  updateCustomFeast(id: number, userId: string, data: Partial<Pick<InsertCustomFeast, "name" | "hebrewName" | "date" | "endDate" | "description">>): Promise<CustomFeast>;
  deleteCustomFeast(id: number, userId: string): Promise<void>;
  savePushSubscription(data: InsertPushSubscription): Promise<PushSubscription>;
  deletePushSubscription(userId: string, endpoint: string): Promise<void>;
  getPushSubscriptions(userId: string): Promise<PushSubscription[]>;
  getAllPushSubscriptions(): Promise<PushSubscription[]>;
  deletePushSubscriptionByEndpoint(endpoint: string): Promise<void>;
  getPageContent(pageId: string, userId?: string): Promise<Record<string, string>>;
  setPageContent(pageId: string, sectionId: string, content: string, userId?: string | null): Promise<void>;
  deletePageContent(pageId: string, sectionId: string, userId?: string | null): Promise<void>;
  updateVerseText(verseId: number, text: string): Promise<Verse | undefined>;
  replaceAllInVerses(find: string, replace: string): Promise<number>;
  saveNameReplacement(oldName: string, newName: string): Promise<void>;
  getNameReplacements(): Promise<NameReplacement[]>;
  getNamePronunciations(): Promise<NamePronunciation[]>;
  setNamePronunciation(name: string, pronunciation: string): Promise<NamePronunciation>;
  deleteNamePronunciation(name: string): Promise<void>;
  getCrossReferences(bookId: number, chapter: number): Promise<CrossReference[]>;
  getCrossReferencesForVerse(bookId: number, chapter: number, verse: number): Promise<CrossReference | undefined>;
  saveCrossReferences(bookId: number, chapter: number, verse: number, refs: CrossRef[]): Promise<CrossReference>;
  addCrossReference(bookId: number, chapter: number, verse: number, ref: CrossRef): Promise<CrossReference>;
  removeCrossReference(bookId: number, chapter: number, verse: number, refIndex: number): Promise<CrossReference | null>;
  createVideoClip(clip: InsertVideoClip): Promise<VideoClip>;
  getVideoClipsByUser(userId: string): Promise<VideoClip[]>;
  getVideoClip(id: number): Promise<VideoClip | undefined>;
  deleteVideoClip(id: number): Promise<void>;
  createMediaCreation(item: InsertMediaCreation): Promise<MediaCreation>;
  getMediaCreations(userId: string): Promise<MediaCreation[]>;
  getMediaCreation(id: number): Promise<MediaCreation | undefined>;
  deleteMediaCreation(id: number): Promise<void>;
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
        CASE
          WHEN b.id = 66 THEN 21.5
          ELSE b.id::float
        END
    `);
    return rows.rows as BookWithChapterCount[];
  }

  async updateBookName(bookId: number, name: string): Promise<Book> {
    const [updated] = await db.update(books).set({ name }).where(eq(books.id, bookId)).returning();
    if (!updated) throw new Error("Book not found");
    return updated;
  }

  async getBookIntroduction(bookId: number): Promise<BookIntroduction | undefined> {
    const [row] = await db.select().from(bookIntroductions).where(eq(bookIntroductions.bookId, bookId));
    return row;
  }

  async updateBookIntroduction(bookId: number, introduction: string): Promise<BookIntroduction> {
    const [existing] = await db.select().from(bookIntroductions).where(eq(bookIntroductions.bookId, bookId));
    if (existing) {
      const [updated] = await db.update(bookIntroductions).set({ introduction }).where(eq(bookIntroductions.bookId, bookId)).returning();
      return updated;
    } else {
      const [created] = await db.insert(bookIntroductions).values({ bookId, introduction }).returning();
      return created;
    }
  }

  private stripParagraphMarker(text: string): string {
    return text.replace(/^#\s*/, "");
  }

  async getChapter(bookId: number, chapter: number, version?: string): Promise<Verse[]> {
    if (version && SPANISH_VERSIONS.has(version) && APOCRYPHA_BOOK_IDS.has(bookId)) {
      const englishRows = await db.select().from(verses)
        .where(and(eq(verses.bookId, bookId), eq(verses.chapter, chapter)))
        .orderBy(verses.verse);
      if (englishRows.length === 0) return [];
      const translated = await translateVersesToSpanish(englishRows, bookId, chapter);
      if (version === "isb-es") {
        return translated.map(r => ({ ...r, text: applySpanishSacredNames(r.text, bookId, chapter, r.verse) }));
      }
      return translated;
    }
    if (version === "isb-es") {
      const rows = await this.getApiChapter(bookId, chapter, "RV1960");
      return rows.map(r => ({ ...r, text: applySpanishSacredNames(r.text, bookId, chapter, r.verse) }));
    }
    if (version === "rv1960") {
      return this.getApiChapter(bookId, chapter, "RV1960");
    }
    if (version === "nvi-es") {
      return this.getApiChapter(bookId, chapter, "NVI");
    }
    if (version === "lbla") {
      return this.getApiChapter(bookId, chapter, "LBLA");
    }
    if (version === "gnt") {
      return this.getGntChapter(bookId, chapter);
    }
    if (version === "nlt") {
      return this.getApiChapter(bookId, chapter, "NLT");
    }
    if (version === "niv") {
      return this.getApiChapter(bookId, chapter, "NIV");
    }
    if (version === "esv") {
      return this.getApiChapter(bookId, chapter, "ESV");
    }
    if (version === "ts2009") {
      const rows = await this.getApiChapter(bookId, chapter, "TS2009");
      return rows.map(r => ({
        ...r,
        text: r.text.replace(/יהושע/g, "Yahusha").replace(/יהוה/g, "Yahuah"),
      }));
    }
    if (version === "lexicon") {
      const rows = await db.select().from(verses)
        .where(and(eq(verses.bookId, bookId), eq(verses.chapter, chapter)))
        .orderBy(verses.verse);
      return rows.map(r => withVerifiedRedLetters(
        r,
        this.stripParagraphMarker(r.text),
        this.stripParagraphMarker(r.originalText ?? reverseSacredNames(r.text)),
      ));
    }
    if (version === "kjv") {
      const rows = await db.select().from(verses)
        .where(and(eq(verses.bookId, bookId), eq(verses.chapter, chapter)))
        .orderBy(verses.verse);
      return rows.map(r => {
        const text = this.stripParagraphMarker(r.originalText ?? reverseSacredNames(r.text));
        return {
          ...withVerifiedRedLetters(r, text, text),
          originalText: null,
        };
      });
    }
    const rows = await db.select().from(verses)
      .where(and(eq(verses.bookId, bookId), eq(verses.chapter, chapter)))
      .orderBy(verses.verse);
    return rows.map(r => withVerifiedRedLetters(
      r,
      this.stripParagraphMarker(r.text),
      this.stripParagraphMarker(r.originalText ?? reverseSacredNames(r.text)),
    ));
  }

  async getGntChapter(bookId: number, chapter: number): Promise<Verse[]> {
    return this.getApiChapter(bookId, chapter, "GNTD");
  }

  async getApiChapter(bookId: number, chapter: number, translationCode: string): Promise<Verse[]> {
    const apiBookId = DB_BOOK_TO_GNT_API.get(bookId);
    if (!apiBookId) {
      return [];
    }
    try {
      const resp = await fetch(`https://bolls.life/get-chapter/${translationCode}/${apiBookId}/${chapter}/`);
      if (!resp.ok) return [];
      const data = await resp.json();
      if (!Array.isArray(data) || data.length === 0) return [];
      let rows: Verse[] = data.map((item: any, idx: number) => ({
        id: idx + 1,
        bookId,
        chapter,
        verse: item.verse,
        text: cleanApiVerseText(item.text || ""),
      } as Verse));
      rows = await this.fillMissingApocryphaVerses(rows, bookId, chapter, translationCode);
      return rows;
    } catch {
      return [];
    }
  }

  // Some external translations omit verses in the Apocrypha (e.g. GNT skips
  // Sirach 26:19-27). Fill gaps from the locally stored English text so the
  // full 82-book canon is always readable. Where the translation's own wording
  // exists for the omitted verses (see TRANSLATION_SUPPLEMENTAL_VERSES), that
  // text is used instead to preserve translation integrity.
  private async fillMissingApocryphaVerses(rows: Verse[], bookId: number, chapter: number, translationCode: string): Promise<Verse[]> {
    const ENGLISH_CODES = new Set(["GNTD", "NLT", "NIV", "ESV", "TS2009"]);
    if (!ENGLISH_CODES.has(translationCode)) return rows;
    try {
      const [book] = await db.select().from(books).where(eq(books.id, bookId));
      if (book?.testament !== "Apocrypha") return rows;
      const localRows = await db.select().from(verses)
        .where(and(eq(verses.bookId, bookId), eq(verses.chapter, chapter)))
        .orderBy(verses.verse);
      const present = new Set(rows.map(r => r.verse));
      const overrides = TRANSLATION_SUPPLEMENTAL_VERSES.get(`${translationCode}:${bookId}:${chapter}`);
      const fillers = localRows
        .filter(lv => !present.has(lv.verse))
        .map(lv => ({
          ...lv,
          text: overrides?.[lv.verse] ?? lv.originalText ?? reverseSacredNames(lv.text),
          originalText: null,
        } as Verse));
      if (fillers.length === 0) return rows;
      const merged = [...rows, ...fillers].sort((a, b) => a.verse - b.verse);
      return merged.map((r, idx) => ({ ...r, id: idx + 1 }));
    } catch {
      return rows;
    }
  }

  async searchVerses(query: string, offset = 0, limit = 50): Promise<VerseSearchPage> {
    const pageSize = Math.min(Math.max(limit, 1), 100);
    const result = await pool.query(
      `SELECT v.id, v.book_id AS "bookId", v.chapter, v.verse, v.text,
              b.id AS bid, b.name, b.testament
       FROM verses v
       JOIN books b ON b.id = v.book_id
       WHERE v.text ILIKE $1
       ORDER BY
         CASE b.testament
           WHEN 'OT' THEN 1
           WHEN 'Apocrypha' THEN 2
           WHEN 'NT' THEN 3
           ELSE 4
         END,
         CASE WHEN b.id = 66 THEN 21.5 ELSE b.id::float END,
         v.chapter,
         v.verse
        LIMIT $2 OFFSET $3`,
      [`%${query}%`, pageSize + 1, offset]
    );
    const hasMore = result.rows.length > pageSize;
    return {
      results: result.rows.slice(0, pageSize).map((r: any) => ({
        verse: { id: r.id, bookId: r.bookId, chapter: r.chapter, verse: r.verse, text: this.stripParagraphMarker(r.text), originalText: null },
        book: { id: r.bid, name: r.name, testament: r.testament },
      })),
      nextOffset: hasMore ? offset + pageSize : null,
    };
  }

  async getStrongsEntry(strongsNumber: string): Promise<StrongsEntry | undefined> {
    const [entry] = await db.select().from(strongs)
      .where(eq(strongs.strongsNumber, strongsNumber));
    return entry;
  }

  async updateGeseniusDefinition(strongsNumber: string, definition: string): Promise<void> {
    await db.update(strongs)
      .set({ geseniusDefinition: definition })
      .where(eq(strongs.strongsNumber, strongsNumber));
  }

  async updateGreekLexiconDefinition(strongsNumber: string, definition: string): Promise<void> {
    await db.update(strongs)
      .set({ greekLexiconDefinition: definition })
      .where(eq(strongs.strongsNumber, strongsNumber));
  }

  async searchStrongs(query: string): Promise<StrongsEntry[]> {
    const q = query.toLowerCase();
    let stem = query;
    if (q.endsWith("ies") && q.length > 4)    stem = query.slice(0, -3) + "y";
    else if (q.endsWith("es") && q.length > 3) stem = query.slice(0, -2);
    else if (q.endsWith("s")  && q.length > 3) stem = query.slice(0, -1);
    else if (q.endsWith("ed") && q.length > 4) {
      stem = query.slice(0, -2).replace(/([b-df-hj-np-tv-z])\1$/i, "$1");
    } else if (q.endsWith("ing") && q.length > 5) {
      stem = query.slice(0, -3).replace(/([b-df-hj-np-tv-z])\1$/i, "$1");
    }

    const escRe = (s: string) => s.replace(/[\\^$.|?*+(){}[\]]/g, "\\$&");
    const eq = escRe(query);
    const es = escRe(stem) + (stem !== query && /(?:ed|ing)$/.test(q) ? "e?" : "");

    const usageExact     = `(?i)KJV:[^\\n]*\\y${eq}\\y`;
    const usageStem      = `(?i)KJV:[^\\n]*\\y${es}\\y`;
    const usagePhraseQ   = `(?i)KJV:[^\\n]*[a-z] ${eq}\\y`;
    const usagePhraseS   = `(?i)KJV:[^\\n]*[a-z] ${es}\\y`;
    const usageIdiomQ    = `(?i)\\[idiom\\][^\\n,]*\\y${eq}\\y`;
    const usageIdiomS    = `(?i)\\[idiom\\][^\\n,]*\\y${es}\\y`;
    const usageCompoundQ = `(?i)KJV:[^\\n]*\\y${eq}\\(-`;
    const usageCompoundS = `(?i)KJV:[^\\n]*\\y${es}\\(-`;

    // Pronoun POS values — deprioritised for content-word searches
    const pronounPos = `('p','dp','np','pronoun')`;

    const result = await pool.query<StrongsEntry>(
      `SELECT id, strongs_number AS "strongsNumber", original_word AS "originalWord",
              definition, gloss, part_of_speech AS "partOfSpeech",
               pronunciation, etymology,
               gesenius_definition AS "geseniusDefinition",
               greek_lexicon_definition AS "greekLexiconDefinition",
               language,
               definition_source AS "definitionSource",
               definition_source_version AS "definitionSourceVersion",
               definition_source_url AS "definitionSourceUrl"
       FROM strongs
       WHERE  strongs_number ILIKE $1
           OR original_word  ILIKE $1
           OR definition     ILIKE $1
           OR definition     ILIKE $2
       ORDER BY
         CASE
           WHEN strongs_number ILIKE $1 THEN 1
           WHEN definition ~ $3 AND definition ~ $9
            AND NOT definition ~ $5 AND NOT definition ~ $6
            AND COALESCE(part_of_speech,'') NOT IN ${pronounPos}      THEN 2
           WHEN definition ~ $3
            AND NOT definition ~ $5 AND NOT definition ~ $6
            AND COALESCE(part_of_speech,'') NOT IN ${pronounPos}      THEN 3
           WHEN definition ~ $3
            AND COALESCE(part_of_speech,'') NOT IN ${pronounPos}      THEN 4
           WHEN definition ~ $3                                        THEN 5
           WHEN definition ~ $4 AND definition ~ $10
            AND NOT definition ~ $7 AND NOT definition ~ $8
            AND COALESCE(part_of_speech,'') NOT IN ${pronounPos}      THEN 6
           WHEN definition ~ $4
            AND NOT definition ~ $7 AND NOT definition ~ $8
            AND COALESCE(part_of_speech,'') NOT IN ${pronounPos}      THEN 7
           WHEN definition ~ $4
            AND COALESCE(part_of_speech,'') NOT IN ${pronounPos}      THEN 8
           WHEN definition ~ $4                                        THEN 9
           WHEN gloss      ILIKE $1                                    THEN 10
           WHEN gloss      ILIKE $2                                    THEN 11
           WHEN definition ILIKE $1                                    THEN 12
           ELSE 13
         END,
         strongs_number
       LIMIT 50`,
      [`%${query}%`, `%${stem}%`, usageExact, usageStem,
       usagePhraseQ, usageIdiomQ, usagePhraseS, usageIdiomS,
       usageCompoundQ, usageCompoundS]
    );
    return result.rows;
  }

  async getChapterStrongs(
    bookId: number,
    chapter: number,
    displayTexts?: ReadonlyMap<number, string>,
  ): Promise<ChapterStrongsResponse> {
    const sourceRows = await pool.query<{
      verse: number;
      testament: string;
      text: string;
      tokens: VerseStrongsSourceToken[];
      sourceName: string;
      sourceVersion: string;
      sourceUrl: string;
    }>(
      `SELECT vs.verse, b.testament, v.text, vs.tokens,
              vs.source_name AS "sourceName",
              vs.source_version AS "sourceVersion",
              vs.source_url AS "sourceUrl"
         FROM verse_strongs vs
         JOIN books b ON b.id = vs.book_id
         JOIN verses v
           ON v.book_id = vs.book_id
          AND v.chapter = vs.chapter
          AND v.verse = vs.verse
        WHERE vs.book_id = $1 AND vs.chapter = $2
        ORDER BY vs.verse`,
      [bookId, chapter],
    );
    if (sourceRows.rows.length === 0) return { source: null, verses: {} };

    const alignedByVerse = new Map<number, Map<number, {
      sourceSurface: string;
      sourceTokenIndex: number | null;
      strongsNumbers: string[];
    }>>();
    const allNumbers = new Set<string>();

    for (const row of sourceRows.rows) {
      const displayText = displayTexts?.get(row.verse) ?? row.text;
      const aligned = alignVerseStrongs(displayText, row.tokens, row.testament);
      alignedByVerse.set(row.verse, aligned);
      aligned.forEach((item) => {
        item.strongsNumbers.forEach((number) => allNumbers.add(number));
      });
    }

    const entryRows = allNumbers.size > 0
      ? await pool.query<{
          strongsNumber: string;
          originalWord: string;
          gloss: string;
          language: "Hebrew" | "Aramaic" | "Greek";
        }>(
          `SELECT strongs_number AS "strongsNumber",
                  original_word AS "originalWord",
                  COALESCE(gloss, split_part(definition, E'\\n', 1)) AS gloss,
                  language
             FROM strongs
            WHERE strongs_number = ANY($1)`,
          [Array.from(allNumbers)],
        )
      : { rows: [] };
    const entriesByNumber = new Map(entryRows.rows.map((entry) => [entry.strongsNumber, entry]));

    const result: ChapterStrongsMap = {};
    for (const row of sourceRows.rows) {
      const aligned = alignedByVerse.get(row.verse);
      if (!aligned) continue;
      const verseResult: ChapterStrongsMap[number] = {};
      const displayWords = splitVerseWords(displayTexts?.get(row.verse) ?? row.text);
      aligned.forEach((item, wordIndex) => {
        const entries = orderContextualStrongsEntries(item.sourceSurface, item.strongsNumbers
          .map((number) => entriesByNumber.get(number))
          .filter((entry): entry is NonNullable<typeof entry> => !!entry));
        if (entries.length === 0) return;
        verseResult[wordIndex] = {
          wordIndex,
          surface: displayWords[wordIndex] || "",
          sourceSurface: item.sourceSurface,
          sourceTokenIndex: item.sourceTokenIndex,
          strongsNumbers: entries.map((entry) => entry.strongsNumber),
          entries,
        };
      });
      result[row.verse] = verseResult;
    }
    const first = sourceRows.rows[0];
    return {
      source: {
        name: first.sourceName,
        version: first.sourceVersion,
        url: first.sourceUrl,
        noticeUrl: "/api/strongs/source",
      },
      verses: result,
    };
  }

  async getStrongsVerses(strongsNumber: string): Promise<VerseWithBook[]> {
    const result = await pool.query(
      `SELECT v.id, v.book_id AS "bookId", v.chapter, v.verse, v.text,
              b.id AS "bid", b.name, b.testament
       FROM verse_strongs vs
       JOIN verses v
         ON v.book_id = vs.book_id
        AND v.chapter = vs.chapter
        AND v.verse = vs.verse
       JOIN books b ON b.id = v.book_id
       WHERE vs.strongs_numbers @> ARRAY[$1]::text[]
       GROUP BY v.id, v.book_id, v.chapter, v.verse, v.text, b.id, b.name, b.testament
       ORDER BY v.book_id, v.chapter, v.verse
       LIMIT 200`,
      [strongsNumber],
    );

    return result.rows.map((r: any) => ({
      verse: { id: r.id, bookId: r.bookId, chapter: r.chapter, verse: r.verse, text: this.stripParagraphMarker(r.text), originalText: null },
      book: { id: r.bid, name: r.name, testament: r.testament },
    }));
  }

  async getStrongsUsage(strongsNumber: string): Promise<StrongsUsageResponse> {
    const [bookResult, translationResult, verseExamples] = await Promise.all([
      pool.query<{
        id: number;
        name: string;
        testament: string;
        verseCount: number;
      }>(
        `SELECT b.id, b.name, b.testament,
                COUNT(DISTINCT (vs.book_id, vs.chapter, vs.verse))::int AS "verseCount"
           FROM verse_strongs vs
           JOIN books b ON b.id = vs.book_id
          WHERE vs.strongs_numbers @> ARRAY[$1]::text[]
          GROUP BY b.id, b.name, b.testament
          ORDER BY "verseCount" DESC, b.id`,
        [strongsNumber],
      ),
      pool.query<{ text: string; count: number }>(
        `SELECT token->>'surface' AS text, COUNT(*)::int AS count
           FROM verse_strongs vs
           CROSS JOIN LATERAL jsonb_array_elements(vs.tokens) AS token
          WHERE token->'strongsNumbers' @> to_jsonb(ARRAY[$1]::text[])
            AND COALESCE(BTRIM(token->>'surface'), '') <> ''
          GROUP BY token->>'surface'
          ORDER BY count DESC, text
          LIMIT 12`,
        [strongsNumber],
      ),
      this.getStrongsVerses(strongsNumber),
    ]);

    const books = bookResult.rows;
    return {
      totalVerseCount: books.reduce((total, book) => total + book.verseCount, 0),
      books,
      translations: translationResult.rows,
      examples: verseExamples.slice(0, 4),
    };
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
  async getHighlights(bookId: number, chapter: number, userId?: string): Promise<Highlight[]> {
    let rows;
    if (userId) {
      rows = await pool.query(
        `SELECT * FROM highlights WHERE book_id = $1 AND chapter = $2 AND user_id = $3`,
        [bookId, chapter, userId]
      );
    } else {
      rows = await pool.query(
        `SELECT * FROM highlights WHERE book_id = $1 AND chapter = $2 AND user_id IS NULL`,
        [bookId, chapter]
      );
    }
    return rows.rows.map((r: any) => ({ id: r.id, userId: r.user_id, bookId: r.book_id, chapter: r.chapter, verse: r.verse, color: r.color }));
  }

  async getAllHighlights(userId?: string): Promise<(Highlight & { bookName: string })[]> {
    const rows = await db
      .select({
        id: highlights.id,
        userId: highlights.userId,
        bookId: highlights.bookId,
        chapter: highlights.chapter,
        verse: highlights.verse,
        color: highlights.color,
        bookName: books.name,
      })
      .from(highlights)
      .innerJoin(books, eq(books.id, highlights.bookId))
      .where(userId ? eq(highlights.userId, userId) : isNull(highlights.userId))
      .orderBy(highlights.bookId, highlights.chapter, highlights.verse);
    return rows;
  }

  async setHighlight(data: InsertHighlight): Promise<Highlight> {
    if (data.userId) {
      await pool.query(
        `DELETE FROM highlights WHERE book_id = $1 AND chapter = $2 AND verse = $3 AND user_id = $4`,
        [data.bookId, data.chapter, data.verse, data.userId]
      );
    } else {
      await pool.query(
        `DELETE FROM highlights WHERE book_id = $1 AND chapter = $2 AND verse = $3 AND user_id IS NULL`,
        [data.bookId, data.chapter, data.verse]
      );
    }
    const [row] = await db.insert(highlights).values(data).returning();
    return row;
  }

  async removeHighlight(bookId: number, chapter: number, verse: number, userId?: string): Promise<void> {
    if (userId) {
      await pool.query(
        `DELETE FROM highlights WHERE book_id = $1 AND chapter = $2 AND verse = $3 AND user_id = $4`,
        [bookId, chapter, verse, userId]
      );
    } else {
      await pool.query(
        `DELETE FROM highlights WHERE book_id = $1 AND chapter = $2 AND verse = $3 AND user_id IS NULL`,
        [bookId, chapter, verse]
      );
    }
  }

  async getNotes(bookId: number, chapter: number, userId?: string): Promise<Note[]> {
    let rows;
    if (userId) {
      rows = await pool.query(
        `SELECT * FROM notes WHERE book_id = $1 AND chapter = $2 AND user_id = $3 ORDER BY created_at DESC`,
        [bookId, chapter, userId]
      );
    } else {
      rows = await pool.query(
        `SELECT * FROM notes WHERE book_id = $1 AND chapter = $2 AND user_id IS NULL ORDER BY created_at DESC`,
        [bookId, chapter]
      );
    }
    return rows.rows.map((r: any) => ({ id: r.id, userId: r.user_id, bookId: r.book_id, chapter: r.chapter, verse: r.verse, content: r.content, createdAt: r.created_at }));
  }

  async getAllNotes(userId?: string): Promise<(Note & { bookName: string })[]> {
    const rows = await db
      .select({
        id: notes.id,
        userId: notes.userId,
        bookId: notes.bookId,
        chapter: notes.chapter,
        verse: notes.verse,
        content: notes.content,
        createdAt: notes.createdAt,
        bookName: books.name,
      })
      .from(notes)
      .innerJoin(books, eq(books.id, notes.bookId))
      .where(userId ? eq(notes.userId, userId) : isNull(notes.userId))
      .orderBy(desc(notes.createdAt));
    return rows;
  }

  async addNote(data: InsertNote): Promise<Note> {
    const [row] = await db.insert(notes).values(data).returning();
    return row;
  }

  async updateNote(id: number, content: string, userId?: string): Promise<Note | undefined> {
    if (userId) {
      const result = await pool.query(
        `UPDATE notes SET content = $1 WHERE id = $2 AND user_id = $3 RETURNING *`,
        [content, id, userId]
      );
      return result.rows[0] ? { id: result.rows[0].id, userId: result.rows[0].user_id, bookId: result.rows[0].book_id, chapter: result.rows[0].chapter, verse: result.rows[0].verse, content: result.rows[0].content, createdAt: result.rows[0].created_at } : undefined;
    }
    const result = await pool.query(
      `UPDATE notes SET content = $1 WHERE id = $2 AND user_id IS NULL RETURNING *`,
      [content, id]
    );
    return result.rows[0] ? { id: result.rows[0].id, userId: result.rows[0].user_id, bookId: result.rows[0].book_id, chapter: result.rows[0].chapter, verse: result.rows[0].verse, content: result.rows[0].content, createdAt: result.rows[0].created_at } : undefined;
  }

  async deleteNote(id: number, userId?: string): Promise<void> {
    if (userId) {
      await pool.query(`DELETE FROM notes WHERE id = $1 AND user_id = $2`, [id, userId]);
    } else {
      await pool.query(`DELETE FROM notes WHERE id = $1 AND user_id IS NULL`, [id]);
    }
  }

  async getSharedPosts(currentUserId?: string): Promise<SharedPostWithUser[]> {
    const result = await pool.query(
      `SELECT sp.id, sp.user_id AS "userId", sp.type, sp.title, sp.content,
              sp.book_id AS "bookId", sp.chapter, sp.verse, sp.likes,
              sp.media_creation_id AS "mediaCreationId", sp.media_kind AS "mediaKind",
              sp.created_at AS "createdAt",
              COALESCE(u.first_name || ' ' || u.last_name, u.email, 'Anonymous') AS "userName",
              u.profile_image_url AS "userImage",
              COALESCE(u.is_admin, false) AS "userIsAdmin",
              b.name AS "bookName",
              CASE WHEN pl.id IS NOT NULL THEN true ELSE false END AS "liked",
              COALESCE(cc.cnt, 0)::int AS "commentCount"
       FROM shared_posts sp
       LEFT JOIN users u ON u.id = sp.user_id
       LEFT JOIN books b ON b.id = sp.book_id
       LEFT JOIN post_likes pl ON pl.post_id = sp.id AND pl.user_id = $1
       LEFT JOIN (SELECT post_id, COUNT(*) AS cnt FROM post_comments GROUP BY post_id) cc ON cc.post_id = sp.id
       ORDER BY sp.created_at DESC
       LIMIT 100`,
      [currentUserId || null]
    );
    return withDisplayProfiles(result.rows, "userId", "userName", "userImage");
  }

  async createSharedPost(data: InsertSharedPost): Promise<SharedPost> {
    const [row] = await db.insert(sharedPosts).values(data).returning();
    return row;
  }

  async deleteSharedPost(id: number, userId: string, isAdmin?: boolean): Promise<void> {
    if (isAdmin) {
      await db.delete(sharedPosts).where(eq(sharedPosts.id, id));
    } else {
      await db.delete(sharedPosts).where(and(eq(sharedPosts.id, id), eq(sharedPosts.userId, userId)));
    }
    await db.delete(postLikes).where(eq(postLikes.postId, id));
    await db.delete(postComments).where(eq(postComments.postId, id));
  }

  async toggleLike(postId: number, userId: string): Promise<{ liked: boolean; likes: number }> {
    const existing = await pool.query(
      `SELECT id FROM post_likes WHERE post_id = $1 AND user_id = $2`,
      [postId, userId]
    );
    
    if (existing.rows.length > 0) {
      await pool.query(`DELETE FROM post_likes WHERE post_id = $1 AND user_id = $2`, [postId, userId]);
      await pool.query(`UPDATE shared_posts SET likes = GREATEST(0, likes - 1) WHERE id = $1`, [postId]);
    } else {
      await pool.query(`INSERT INTO post_likes (post_id, user_id) VALUES ($1, $2)`, [postId, userId]);
      await pool.query(`UPDATE shared_posts SET likes = likes + 1 WHERE id = $1`, [postId]);
    }
    
    const updated = await pool.query(`SELECT likes FROM shared_posts WHERE id = $1`, [postId]);
    return { liked: existing.rows.length === 0, likes: updated.rows[0]?.likes || 0 };
  }

  async getComments(postId: number): Promise<PostCommentWithUser[]> {
    const result = await pool.query(
      `SELECT pc.id, pc.post_id AS "postId", pc.user_id AS "userId", pc.content,
              pc.created_at AS "createdAt",
              COALESCE(u.first_name || ' ' || u.last_name, u.email, 'Anonymous') AS "userName",
              u.profile_image_url AS "userImage",
              COALESCE(u.is_admin, false) AS "userIsAdmin"
       FROM post_comments pc
       LEFT JOIN users u ON u.id = pc.user_id
       WHERE pc.post_id = $1
       ORDER BY pc.created_at ASC`,
      [postId]
    );
    return withDisplayProfiles(result.rows, "userId", "userName", "userImage");
  }

  async addComment(data: InsertPostComment): Promise<PostComment> {
    const [row] = await db.insert(postComments).values(data).returning();
    return row;
  }

  async deleteComment(id: number, userId: string, isAdmin?: boolean): Promise<void> {
    if (isAdmin) {
      await db.delete(postComments).where(eq(postComments.id, id));
    } else {
      await db.delete(postComments).where(and(eq(postComments.id, id), eq(postComments.userId, userId)));
    }
  }

  async getBookmarks(userId: string): Promise<BookmarkWithBook[]> {
    const result = await pool.query(
      `SELECT bm.id, bm.user_id AS "userId", bm.book_id AS "bookId",
              bm.chapter, bm.verse, bm.label, bm.created_at AS "createdAt",
              b.name AS "bookName"
       FROM bookmarks bm
       LEFT JOIN books b ON b.id = bm.book_id
       WHERE bm.user_id = $1
       ORDER BY bm.created_at DESC`,
      [userId]
    );
    return result.rows;
  }

  async addBookmark(data: InsertBookmark): Promise<Bookmark> {
    const [row] = await db.insert(bookmarks).values(data).returning();
    return row;
  }

  async deleteBookmark(id: number, userId: string): Promise<void> {
    await db.delete(bookmarks)
      .where(and(eq(bookmarks.id, id), eq(bookmarks.userId, userId)));
  }

  async isBookmarked(userId: string, bookId: number, chapter: number, verse?: number): Promise<boolean> {
    const conditions = [
      eq(bookmarks.userId, userId),
      eq(bookmarks.bookId, bookId),
      eq(bookmarks.chapter, chapter),
    ];
    if (verse !== undefined && verse !== null) {
      conditions.push(eq(bookmarks.verse, verse));
    } else {
      conditions.push(isNull(bookmarks.verse));
    }
    const result = await db.select({ cnt: count() }).from(bookmarks).where(and(...conditions));
    return (result[0]?.cnt ?? 0) > 0;
  }

  async getNotifications(userId: string): Promise<NotificationWithUser[]> {
    const result = await pool.query(
      `SELECT n.*,
              COALESCE(u.first_name || ' ' || u.last_name, u.email, NULL) AS "fromUserName",
              u.profile_image_url AS "fromUserImage",
              COALESCE(u.is_admin, false) AS "fromUserIsAdmin"
       FROM notifications n
       LEFT JOIN users u ON u.id = n.from_user_id
       WHERE n.user_id = $1
       ORDER BY n.created_at DESC
       LIMIT 100`,
      [userId]
    );
    return withDisplayProfiles(result.rows, "from_user_id", "fromUserName", "fromUserImage");
  }

  async getUnreadNotificationCount(userId: string): Promise<number> {
    const result = await pool.query(
      `SELECT COUNT(*) AS count FROM notifications WHERE user_id = $1 AND read = false`,
      [userId]
    );
    return parseInt(result.rows[0]?.count || "0", 10);
  }

  async createNotification(data: InsertNotification): Promise<Notification> {
    const existing = await db.select()
      .from(notifications)
      .where(
        and(
          eq(notifications.userId, data.userId),
          eq(notifications.type, data.type),
          eq(notifications.title, data.title),
          eq(notifications.message, data.message),
        )
      )
      .limit(1);
    if (existing.length > 0) {
      return existing[0];
    }
    const [row] = await db.insert(notifications).values(data).returning();
    return row;
  }

  async getRecentBroadcasts(): Promise<Array<{ id: number; title: string; message: string; createdAt: Date | null; fromUserName: string }>> {
    // Only return true admin broadcasts (sent to everyone) — never private
    // admin DMs. This is a PUBLIC, unauthenticated endpoint, so we strip
    // every recipient identifier and never expose any PII (no email, no
    // first/last name, no user IDs). The sender label is a fixed, non-PII
    // string suitable for an anonymous announcements feed.
    const result = await pool.query(
      `SELECT n.id, n.title, n.message, n.created_at AS "createdAt"
       FROM notifications n
       WHERE n.type = 'admin_broadcast'
       ORDER BY n.created_at DESC
       LIMIT 100`
    );
    const seen = new Map<string, any>();
    for (const row of result.rows) {
      const key = `${row.title}|${row.message}`;
      if (!seen.has(key)) seen.set(key, { ...row, fromUserName: "ISB Team" });
      if (seen.size >= 20) break;
    }
    return Array.from(seen.values());
  }

  async getMessageConversations(userId: string): Promise<Array<{
    otherUserId: string;
    otherUserName: string | null;
    otherUserImage: string | null;
    otherUserIsAdmin: boolean;
    lastMessage: string;
    lastMessageAt: Date | null;
    lastMessageFromMe: boolean;
    unreadCount: number;
  }>> {
    // A "conversation" = the set of message-type notifications between the
    // current user and some other party (either side as sender or recipient).
    // Returns the latest message per other-party plus the unread count.
    const result = await pool.query(
      `WITH msgs AS (
         SELECT n.*,
                CASE WHEN n.user_id = $1 THEN n.from_user_id ELSE n.user_id END AS other_id,
                CASE WHEN n.from_user_id = $1 THEN true ELSE false END AS from_me
         FROM notifications n
         WHERE n.type IN ('message', 'admin_message')
           AND (n.user_id = $1 OR n.from_user_id = $1)
           AND CASE WHEN n.user_id = $1 THEN n.from_user_id ELSE n.user_id END IS NOT NULL
           -- Defensively exclude legacy broadcasts that may still have the
           -- admin_message type but were never personal DMs.
           AND NOT (n.type = 'admin_message' AND n.title <> 'Message from Admin')
       ),
       ranked AS (
         SELECT m.*,
                ROW_NUMBER() OVER (PARTITION BY m.other_id ORDER BY m.created_at DESC) AS rn
         FROM msgs m
       )
       SELECT r.other_id AS "otherUserId",
              COALESCE(u.first_name || ' ' || u.last_name, u.email) AS "otherUserName",
              u.profile_image_url AS "otherUserImage",
              COALESCE(u.is_admin, false) AS "otherUserIsAdmin",
              r.message AS "lastMessage",
              r.created_at AS "lastMessageAt",
              r.from_me AS "lastMessageFromMe",
              (SELECT COUNT(*) FROM msgs m2
                 WHERE m2.other_id = r.other_id
                   AND m2.user_id = $1
                   AND m2.read = false) AS "unreadCount"
       FROM ranked r
       LEFT JOIN users u ON u.id = r.other_id
       WHERE r.rn = 1
       ORDER BY r.created_at DESC`,
      [userId]
    );
    return (await withDisplayProfiles(result.rows, "otherUserId", "otherUserName", "otherUserImage")).map((r: any) => ({
      ...r,
      unreadCount: parseInt(r.unreadCount, 10) || 0,
    }));
  }

  async getMessageThread(userId: string, otherUserId: string): Promise<Array<{
    id: number;
    fromMe: boolean;
    message: string;
    createdAt: Date | null;
    read: boolean;
    type: string;
  }>> {
    const result = await pool.query(
      `SELECT n.id,
              (n.from_user_id = $1) AS "fromMe",
              n.message,
              n.created_at AS "createdAt",
              n.read,
              n.type
       FROM notifications n
       WHERE n.type IN ('message', 'admin_message')
         AND (
           (n.user_id = $1 AND n.from_user_id = $2)
           OR (n.user_id = $2 AND n.from_user_id = $1)
         )
         AND NOT (n.type = 'admin_message' AND n.title <> 'Message from Admin')
       ORDER BY n.created_at ASC
       LIMIT 500`,
      [userId, otherUserId]
    );
    return result.rows;
  }

  async markThreadRead(userId: string, otherUserId: string): Promise<void> {
    await pool.query(
      `UPDATE notifications
         SET read = true
       WHERE user_id = $1
         AND from_user_id = $2
         AND type IN ('message', 'admin_message')
         AND read = false`,
      [userId, otherUserId]
    );
  }

  async markNotificationRead(id: number, userId: string): Promise<void> {
    await db.update(notifications)
      .set({ read: true })
      .where(and(eq(notifications.id, id), eq(notifications.userId, userId)));
  }

  async markAllNotificationsRead(userId: string): Promise<void> {
    await db.update(notifications)
      .set({ read: true })
      .where(eq(notifications.userId, userId));
  }

  async deleteNotification(id: number, userId: string): Promise<void> {
    await db.delete(notifications)
      .where(and(eq(notifications.id, id), eq(notifications.userId, userId)));
  }

  async sendMessageToUser(fromUserId: string, toUserId: string, message: string): Promise<Notification> {
    return this.createNotification({
      userId: toUserId,
      fromUserId,
      type: "message",
      title: "New Message",
      message,
    });
  }

  async shareNoteWithUser(fromUserId: string, toUserId: string, noteId: number, message: string): Promise<Notification> {
    return this.createNotification({
      userId: toUserId,
      fromUserId,
      type: "shared_note",
      title: "Shared Note",
      message,
      noteId,
    });
  }

  async notifyAdminsOfNewUser(newUser: { id: string; firstName?: string | null; lastName?: string | null; email?: string | null }): Promise<void> {
    const adminUsers = await pool.query(
      `SELECT id FROM users WHERE is_admin = true`
    );
    const userName = [newUser.firstName, newUser.lastName].filter(Boolean).join(" ") || newUser.email || "Unknown User";
    const title = "New User Joined";
    const message = `${userName} has joined the Israelite Study Bible.`;
    for (const admin of adminUsers.rows) {
      await this.createNotification({
        userId: admin.id,
        fromUserId: newUser.id,
        type: "new_user",
        title,
        message,
      });
      try {
        const { sendPushToUser } = await import("./push");
        sendPushToUser(admin.id, { title, body: message }).catch(() => {});
      } catch {}
    }
  }

  async logPageView(data: { userId?: string; panelId: string; country?: string; region?: string; city?: string }) {
    await db.insert(pageViews).values({
      userId: data.userId || null,
      panelId: data.panelId,
      country: data.country || null,
      region: data.region || null,
      city: data.city || null,
    });
  }

  async getAnalytics() {
    const panelStats = await pool.query(`
      SELECT panel_id, COUNT(*)::int as views
      FROM page_views
      GROUP BY panel_id
      ORDER BY views DESC
    `);

    const totalViews = await pool.query(`SELECT COUNT(*)::int as total FROM page_views`);

    const uniqueUsers = await pool.query(`SELECT COUNT(DISTINCT user_id)::int as total FROM page_views WHERE user_id IS NOT NULL`);

    const dailyViews = await pool.query(`
      SELECT DATE(created_at) as date, COUNT(*)::int as views
      FROM page_views
      WHERE created_at > NOW() - INTERVAL '30 days'
      GROUP BY DATE(created_at)
      ORDER BY date DESC
    `);

    const countryStats = await pool.query(`
      SELECT country, COUNT(*)::int as views, COUNT(DISTINCT user_id)::int as unique_users
      FROM page_views
      WHERE country IS NOT NULL
      GROUP BY country
      ORDER BY views DESC
    `);

    const regionStats = await pool.query(`
      SELECT country, region, COUNT(*)::int as views, COUNT(DISTINCT user_id)::int as unique_users
      FROM page_views
      WHERE region IS NOT NULL
      GROUP BY country, region
      ORDER BY views DESC
      LIMIT 50
    `);

    return {
      panelStats: panelStats.rows,
      totalViews: totalViews.rows[0]?.total || 0,
      uniqueUsers: uniqueUsers.rows[0]?.total || 0,
      dailyViews: dailyViews.rows,
      countryStats: countryStats.rows,
      regionStats: regionStats.rows,
    };
  }

  async getAdminUserList(): Promise<{ id: string; name: string; email: string | null; image: string | null }[]> {
    const result = await pool.query(
      `SELECT id, 
              COALESCE(first_name || ' ' || last_name, email, 'Unknown') AS name,
              email,
              profile_image_url AS image
       FROM users
       ORDER BY first_name, last_name, email`
    );
    return withDisplayProfiles(result.rows, "id", "name", "image");
  }

  async setAppSetting(key: string, value: string): Promise<void> {
    await pool.query(
      `INSERT INTO app_settings (key, value) VALUES ($1, $2)
       ON CONFLICT (key) DO UPDATE SET value = $2`,
      [key, value]
    );
  }

  async getAppSetting(key: string): Promise<string | null> {
    const result = await pool.query(
      `SELECT value FROM app_settings WHERE key = $1`,
      [key]
    );
    return result.rows[0]?.value || null;
  }

  async createFlag(data: InsertFlag): Promise<Flag> {
    const [flag] = await db.insert(flags).values(data).returning();
    return flag;
  }

  async getFlags(status?: string): Promise<FlagWithDetails[]> {
    const params: string[] = [];
    let statusClause = "";
    if (status) {
      params.push(status);
      statusClause = `AND f.status = $${params.length}`;
    }
    const result = await pool.query(`
      SELECT f.*,
        u.name as reporter_name, u.image as reporter_image,
        CASE
          WHEN f.target_type = 'post' THEN (SELECT content FROM shared_posts WHERE id = f.target_id)
          WHEN f.target_type = 'comment' THEN (SELECT content FROM post_comments WHERE id = f.target_id)
          ELSE NULL
        END as target_content,
        CASE
          WHEN f.target_type = 'post' THEN (SELECT u2.name FROM shared_posts sp JOIN users u2 ON u2.id = sp.user_id WHERE sp.id = f.target_id)
          WHEN f.target_type = 'comment' THEN (SELECT u2.name FROM post_comments pc JOIN users u2 ON u2.id = pc.user_id WHERE pc.id = f.target_id)
          ELSE NULL
        END as target_user_name
      FROM flags f
      LEFT JOIN users u ON u.id = f.reporter_id
      WHERE 1=1 ${statusClause}
      ORDER BY f.created_at DESC
    `, params);
    return result.rows.map((r: any) => ({
      id: r.id,
      reporterId: r.reporter_id,
      targetType: r.target_type,
      targetId: r.target_id,
      reason: r.reason,
      details: r.details,
      status: r.status,
      resolvedBy: r.resolved_by,
      resolvedAt: r.resolved_at,
      createdAt: r.created_at,
      reporterName: r.reporter_name || "Unknown",
      reporterImage: r.reporter_image,
      targetContent: r.target_content,
      targetUserName: r.target_user_name,
    }));
  }

  async resolveFlag(id: number, adminUserId: string, action: "dismissed" | "removed"): Promise<Flag | undefined> {
    const [flag] = await db.update(flags)
      .set({ status: action, resolvedBy: adminUserId, resolvedAt: new Date() })
      .where(eq(flags.id, id))
      .returning();
    return flag;
  }

  async getFlagCount(): Promise<number> {
    const result = await pool.query(`SELECT COUNT(*)::int as count FROM flags WHERE status = 'pending'`);
    return result.rows[0]?.count || 0;
  }

  async hasUserFlagged(reporterId: string, targetType: string, targetId: number): Promise<boolean> {
    const result = await pool.query(
      `SELECT 1 FROM flags WHERE reporter_id = $1 AND target_type = $2 AND target_id = $3 LIMIT 1`,
      [reporterId, targetType, targetId]
    );
    return result.rows.length > 0;
  }

  async notifyAdminsOfBlockedContent(userId: string, contentType: string, blockedText: string): Promise<void> {
    const adminUsers = await pool.query(`SELECT id FROM users WHERE is_admin = true`);
    const userResult = await pool.query(`SELECT name FROM users WHERE id = $1`, [userId]);
    const userName = userResult.rows[0]?.name || "Unknown User";
    const preview = blockedText.length > 200 ? blockedText.substring(0, 200) + "..." : blockedText;
    for (const admin of adminUsers.rows) {
      await this.createNotification({
        userId: admin.id,
        fromUserId: userId,
        type: "content_blocked",
        title: "Inappropriate Content Blocked",
        message: `${userName} attempted to post inappropriate content (${contentType}): "${preview}"`,
      });
    }
  }

  async getHistoryEntries(): Promise<HistoryEntry[]> {
    return await db.select().from(historyEntries).orderBy(historyEntries.sortYear, historyEntries.id);
  }

  async getHistoryEntry(id: number): Promise<HistoryEntry | undefined> {
    const [entry] = await db.select().from(historyEntries).where(eq(historyEntries.id, id));
    return entry;
  }

  async createHistoryEntry(data: InsertHistoryEntry): Promise<HistoryEntry> {
    const [entry] = await db.insert(historyEntries).values(data).returning();
    return entry;
  }

  async updateHistoryEntry(id: number, data: Partial<InsertHistoryEntry>): Promise<HistoryEntry | undefined> {
    const [entry] = await db.update(historyEntries).set(data).where(eq(historyEntries.id, id)).returning();
    return entry;
  }

  async deleteHistoryEntry(id: number): Promise<void> {
    await db.delete(historyEntries).where(eq(historyEntries.id, id));
  }

  async getCustomFeasts(userId: string): Promise<CustomFeast[]> {
    return await db.select().from(customFeasts).where(eq(customFeasts.userId, userId)).orderBy(customFeasts.date);
  }

  async createCustomFeast(data: InsertCustomFeast): Promise<CustomFeast> {
    const [feast] = await db.insert(customFeasts).values(data).returning();
    return feast;
  }

  async updateCustomFeast(id: number, userId: string, data: Partial<Pick<InsertCustomFeast, "name" | "hebrewName" | "date" | "endDate" | "description">>): Promise<CustomFeast> {
    const [feast] = await db.update(customFeasts).set(data).where(and(eq(customFeasts.id, id), eq(customFeasts.userId, userId))).returning();
    return feast;
  }

  async deleteCustomFeast(id: number, userId: string): Promise<void> {
    await db.delete(customFeasts).where(and(eq(customFeasts.id, id), eq(customFeasts.userId, userId)));
  }

  async savePushSubscription(data: InsertPushSubscription): Promise<PushSubscription> {
    await db.delete(pushSubscriptions).where(
      and(eq(pushSubscriptions.userId, data.userId), eq(pushSubscriptions.endpoint, data.endpoint))
    );
    const [row] = await db.insert(pushSubscriptions).values(data).returning();
    return row;
  }

  async deletePushSubscription(userId: string, endpoint: string): Promise<void> {
    await db.delete(pushSubscriptions).where(
      and(eq(pushSubscriptions.userId, userId), eq(pushSubscriptions.endpoint, endpoint))
    );
  }

  async getPushSubscriptions(userId: string): Promise<PushSubscription[]> {
    return await db.select().from(pushSubscriptions).where(eq(pushSubscriptions.userId, userId));
  }

  async getAllPushSubscriptions(): Promise<PushSubscription[]> {
    return await db.select().from(pushSubscriptions);
  }

  async deletePushSubscriptionByEndpoint(endpoint: string): Promise<void> {
    await db.delete(pushSubscriptions).where(eq(pushSubscriptions.endpoint, endpoint));
  }

  async getPageContent(pageId: string, userId?: string): Promise<Record<string, string>> {
    const adminRows = await db.select().from(pageContent)
      .where(and(eq(pageContent.pageId, pageId), isNull(pageContent.userId)));
    const result: Record<string, string> = {};
    for (const row of adminRows) {
      result[row.sectionId] = row.content;
    }
    if (userId) {
      const userRows = await db.select().from(pageContent)
        .where(and(eq(pageContent.pageId, pageId), eq(pageContent.userId, userId)));
      for (const row of userRows) {
        result[row.sectionId] = row.content;
      }
    }
    return result;
  }

  async setPageContent(pageId: string, sectionId: string, content: string, userId?: string | null): Promise<void> {
    const conditions = userId
      ? and(eq(pageContent.pageId, pageId), eq(pageContent.sectionId, sectionId), eq(pageContent.userId, userId))
      : and(eq(pageContent.pageId, pageId), eq(pageContent.sectionId, sectionId), isNull(pageContent.userId));
    const existing = await db.select().from(pageContent).where(conditions);
    if (existing.length > 0) {
      await db.update(pageContent).set({ content, updatedAt: new Date() }).where(conditions);
    } else {
      await db.insert(pageContent).values({ pageId, sectionId, content, userId: userId || null });
    }
  }

  async deletePageContent(pageId: string, sectionId: string, userId?: string | null): Promise<void> {
    const conditions = userId
      ? and(eq(pageContent.pageId, pageId), eq(pageContent.sectionId, sectionId), eq(pageContent.userId, userId))
      : and(eq(pageContent.pageId, pageId), eq(pageContent.sectionId, sectionId), isNull(pageContent.userId));
    await db.delete(pageContent).where(conditions);
  }

  async updateVerseText(verseId: number, text: string): Promise<Verse | undefined> {
    const [updated] = await db.update(verses).set({ text }).where(eq(verses.id, verseId)).returning();
    return updated;
  }

  async replaceAllInVerses(find: string, replace: string): Promise<number> {
    const escaped = find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const lead = '(^|[^a-zA-Z])';
    const trail = '([^a-zA-Z]|$)';
    const pattern = `${lead}${escaped}${trail}`;
    const replacement = `\\1${replace}\\2`;
    const result = await db.execute(
      sql`UPDATE verses SET text = regexp_replace(text, ${pattern}, ${replacement}, 'g') WHERE text ~ ${pattern}`
    );
    return Number(result.rowCount ?? 0);
  }

  async saveNameReplacement(oldName: string, newName: string): Promise<void> {
    const existing = await db.select().from(nameReplacements)
      .where(and(eq(nameReplacements.oldName, oldName), eq(nameReplacements.newName, newName)));
    if (existing.length === 0) {
      await db.insert(nameReplacements).values({ oldName, newName });
    }
  }

  async getNameReplacements(): Promise<NameReplacement[]> {
    return await db.select().from(nameReplacements).orderBy(nameReplacements.id);
  }

  async getNamePronunciations(): Promise<NamePronunciation[]> {
    return await db.select().from(namePronunciations).orderBy(namePronunciations.name);
  }

  async setNamePronunciation(name: string, pronunciation: string): Promise<NamePronunciation> {
    const [result] = await db
      .insert(namePronunciations)
      .values({ name, pronunciation })
      .onConflictDoUpdate({
        target: namePronunciations.name,
        set: { pronunciation },
      })
      .returning();
    return result;
  }

  async deleteNamePronunciation(name: string): Promise<void> {
    await db.delete(namePronunciations).where(eq(namePronunciations.name, name));
  }

  async getCrossReferences(bookId: number, chapter: number): Promise<CrossReference[]> {
    return db.select().from(crossReferences)
      .where(and(
        eq(crossReferences.sourceBookId, bookId),
        eq(crossReferences.sourceChapter, chapter)
      ));
  }

  async getCrossReferencesForVerse(bookId: number, chapter: number, verse: number): Promise<CrossReference | undefined> {
    const [row] = await db.select().from(crossReferences)
      .where(and(
        eq(crossReferences.sourceBookId, bookId),
        eq(crossReferences.sourceChapter, chapter),
        eq(crossReferences.sourceVerse, verse)
      ));
    return row;
  }

  async saveCrossReferences(bookId: number, chapter: number, verse: number, refs: CrossRef[]): Promise<CrossReference> {
    const existing = await this.getCrossReferencesForVerse(bookId, chapter, verse);
    if (existing) {
      const [updated] = await db.update(crossReferences)
        .set({ references: refs })
        .where(eq(crossReferences.id, existing.id))
        .returning();
      return updated;
    }
    const [created] = await db.insert(crossReferences)
      .values({ sourceBookId: bookId, sourceChapter: chapter, sourceVerse: verse, references: refs })
      .returning();
    return created;
  }

  async addCrossReference(bookId: number, chapter: number, verse: number, ref: CrossRef): Promise<CrossReference> {
    const existing = await this.getCrossReferencesForVerse(bookId, chapter, verse);
    if (existing) {
      const currentRefs = existing.references as CrossRef[];
      const isDuplicate = currentRefs.some(r => r.book === ref.book && r.chapter === ref.chapter && r.verseStart === ref.verseStart && r.verseEnd === ref.verseEnd);
      if (isDuplicate) return existing;
      const [updated] = await db.update(crossReferences)
        .set({ references: [...currentRefs, ref] })
        .where(eq(crossReferences.id, existing.id))
        .returning();
      return updated;
    }
    const [created] = await db.insert(crossReferences)
      .values({ sourceBookId: bookId, sourceChapter: chapter, sourceVerse: verse, references: [ref] })
      .returning();
    return created;
  }

  async removeCrossReference(bookId: number, chapter: number, verse: number, refIndex: number): Promise<CrossReference | null> {
    const existing = await this.getCrossReferencesForVerse(bookId, chapter, verse);
    if (!existing) return null;
    const currentRefs = existing.references as CrossRef[];
    if (refIndex < 0 || refIndex >= currentRefs.length) return null;
    const newRefs = currentRefs.filter((_, i) => i !== refIndex);
    if (newRefs.length === 0) {
      await db.delete(crossReferences).where(eq(crossReferences.id, existing.id));
      return { ...existing, references: [] };
    }
    const [updated] = await db.update(crossReferences)
      .set({ references: newRefs })
      .where(eq(crossReferences.id, existing.id))
      .returning();
    return updated;
  }

  async updateNamePronunciationKey(oldName: string, newName: string): Promise<boolean> {
    const [existing] = await db.select().from(namePronunciations).where(eq(namePronunciations.name, oldName));
    if (!existing) return false;
    await db.delete(namePronunciations).where(eq(namePronunciations.name, oldName));
    await db
      .insert(namePronunciations)
      .values({ name: newName, pronunciation: existing.pronunciation })
      .onConflictDoUpdate({
        target: namePronunciations.name,
        set: { pronunciation: existing.pronunciation },
      });
    return true;
  }

  async createVideoClip(clip: InsertVideoClip): Promise<VideoClip> {
    const [row] = await db.insert(videoClips).values(clip).returning();
    return row;
  }

  async getVideoClipsByUser(userId: string): Promise<VideoClip[]> {
    return db.select().from(videoClips)
      .where(eq(videoClips.userId, userId))
      .orderBy(desc(videoClips.id));
  }

  async getVideoClip(id: number): Promise<VideoClip | undefined> {
    const [row] = await db.select().from(videoClips).where(eq(videoClips.id, id));
    return row;
  }

  async deleteVideoClip(id: number): Promise<void> {
    await db.delete(videoClips).where(eq(videoClips.id, id));
  }

  async createMediaCreation(item: InsertMediaCreation): Promise<MediaCreation> {
    const [row] = await db.insert(mediaCreations).values(item).returning();
    return row;
  }

  async getMediaCreations(userId: string): Promise<MediaCreation[]> {
    return db.select().from(mediaCreations)
      .where(eq(mediaCreations.userId, userId))
      .orderBy(desc(mediaCreations.id));
  }

  async getMediaCreation(id: number): Promise<MediaCreation | undefined> {
    const [row] = await db.select().from(mediaCreations).where(eq(mediaCreations.id, id));
    return row;
  }

  async deleteMediaCreation(id: number): Promise<void> {
    await db.delete(mediaCreations).where(eq(mediaCreations.id, id));
  }
}

export const storage = new DatabaseStorage();
