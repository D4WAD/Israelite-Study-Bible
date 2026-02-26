import { db, pool } from "./db";
import {
  books, verses, strongs, dictionary, crudens, highlights, notes, sharedPosts, postLikes,
  type BookWithChapterCount, type Verse, type StrongsEntry, type DictionaryEntry, type CrudensEntry, type VerseWithBook,
  type Highlight, type InsertHighlight, type Note, type InsertNote,
  type SharedPost, type InsertSharedPost, type SharedPostWithUser,
} from "@shared/schema";
import { eq, ilike, sql, and, count, desc, isNull } from "drizzle-orm";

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

export interface IStorage {
  getBooks(): Promise<BookWithChapterCount[]>;
  getChapter(bookId: number, chapter: number, version?: string): Promise<Verse[]>;
  searchVerses(query: string): Promise<VerseWithBook[]>;
  getGntChapter(bookId: number, chapter: number): Promise<Verse[]>;
  getStrongsEntry(strongsNumber: string): Promise<StrongsEntry | undefined>;
  searchStrongs(query: string): Promise<StrongsEntry[]>;
  getStrongsVerses(strongsNumber: string): Promise<VerseWithBook[]>;
  getDictionaryEntry(word: string): Promise<DictionaryEntry | undefined>;
  searchDictionary(query: string): Promise<DictionaryEntry[]>;
  getCrudensEntry(word: string): Promise<CrudensEntry | undefined>;
  searchCrudens(query: string): Promise<CrudensEntry[]>;
  getHighlights(bookId: number, chapter: number, userId?: string): Promise<Highlight[]>;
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

  async getChapter(bookId: number, chapter: number, version?: string): Promise<Verse[]> {
    if (version === "gnt") {
      return this.getGntChapter(bookId, chapter);
    }
    const rows = await db.select().from(verses)
      .where(and(eq(verses.bookId, bookId), eq(verses.chapter, chapter)))
      .orderBy(verses.verse);

    if (version === "kjv") {
      return rows.map(row => ({
        ...row,
        text: row.originalText || row.text,
      }));
    }
    return rows;
  }

  async getGntChapter(bookId: number, chapter: number): Promise<Verse[]> {
    const apiBookId = DB_BOOK_TO_GNT_API.get(bookId);
    if (!apiBookId) {
      return [];
    }
    try {
      const resp = await fetch(`https://bolls.life/get-chapter/GNTD/${apiBookId}/${chapter}/`);
      if (!resp.ok) return [];
      const data = await resp.json();
      if (!Array.isArray(data) || data.length === 0) return [];
      return data.map((item: any, idx: number) => ({
        id: idx + 1,
        bookId,
        chapter,
        verse: item.verse,
        text: item.text?.replace(/<[^>]*>/g, "") || "",
        originalText: null,
      }));
    } catch {
      return [];
    }
  }

  async searchVerses(query: string): Promise<VerseWithBook[]> {
    const result = await pool.query(
      `SELECT v.id, v.book_id AS "bookId", v.chapter, v.verse, v.text,
              b.id AS bid, b.name, b.testament
       FROM verses v
       JOIN books b ON b.id = v.book_id
       WHERE v.text ILIKE $1
       ORDER BY v.book_id, v.chapter, v.verse
       LIMIT 50`,
      [`%${query}%`]
    );
    return result.rows.map((r: any) => ({
      verse: { id: r.id, bookId: r.bookId, chapter: r.chapter, verse: r.verse, text: r.text },
      book: { id: r.bid, name: r.name, testament: r.testament },
    }));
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
              sp.created_at AS "createdAt",
              COALESCE(u.first_name || ' ' || u.last_name, u.email, 'Anonymous') AS "userName",
              u.profile_image_url AS "userImage",
              COALESCE(u.is_admin, false) AS "userIsAdmin",
              b.name AS "bookName",
              CASE WHEN pl.id IS NOT NULL THEN true ELSE false END AS "liked"
       FROM shared_posts sp
       LEFT JOIN users u ON u.id = sp.user_id
       LEFT JOIN books b ON b.id = sp.book_id
       LEFT JOIN post_likes pl ON pl.post_id = sp.id AND pl.user_id = $1
       ORDER BY sp.created_at DESC
       LIMIT 100`,
      [currentUserId || null]
    );
    return result.rows;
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
}

export const storage = new DatabaseStorage();
