import { pool } from "./db";
import { readFileSync, existsSync } from "fs";
import { join } from "path";
import { createRequire } from "module";

const BOOK_NAME_MAP: Record<string, string> = {
  "Genesis": "Genesis",
  "Exodus": "Exodus",
  "Leviticus": "Leviticus",
  "Numbers": "Numbers",
  "Deuteronomy": "Deuteronomy",
  "Joshua": "Joshua",
  "Judges": "Judges",
  "Ruth": "Ruth",
  "1 Samuel": "1 Samuel",
  "2 Samuel": "2 Samuel",
  "1 Kings": "1 Kings",
  "2 Kings": "2 Kings",
  "1 Chronicles": "1 Chronicles",
  "2 Chronicles": "2 Chronicles",
  "Ezra": "Ezra",
  "Nehemiah": "Nehemiah",
  "Esther": "Esther",
  "Job": "Job",
  "Psalms": "Psalms",
  "Proverbs": "Proverbs",
  "Song of Solomon": "Song of Solomon",
  "Isaiah": "Isaiah",
  "Jeremiah": "Jeremiah",
  "Lamentations": "Lamentations",
  "Ezekiel": "Ezekiel",
  "Daniel": "Daniel",
  "Hosea": "Hosea",
  "Joel": "Joel",
  "Amos": "Amos",
  "Obadiah": "Obadiah",
  "Jonah": "Jonah",
  "Micah": "Micah",
  "Nahum": "Nahum",
  "Habakkuk": "Habakkuk",
  "Zephaniah": "Zephaniah",
  "Haggai": "Haggai",
  "Zechariah": "Zechariah",
  "Malachi": "Malachi",
  "Matthew": "Matthew",
  "Mark": "Mark",
  "Luke": "Luke",
  "John": "John",
  "Acts": "Acts",
  "Romans": "Romans",
  "1 Corinthians": "1 Corinthians",
  "2 Corinthians": "2 Corinthians",
  "Galatians": "Galatians",
  "Ephesians": "Ephesians",
  "Philippians": "Philippians",
  "Colossians": "Colossians",
  "1 Thessalonians": "1 Thessalonians",
  "2 Thessalonians": "2 Thessalonians",
  "1 Timothy": "1 Timothy",
  "2 Timothy": "2 Timothy",
  "Titus": "Titus",
  "Philemon": "Philemon",
  "Hebrews": "Hebrews",
  "James": "James",
  "1 Peter": "1 Peter",
  "2 Peter": "2 Peter",
  "1 John": "1 John",
  "2 John": "2 John",
  "3 John": "3 John",
  "Jude": "Jude",
  "Revelation": "Revelation",
  "Ecclesiastes": "Ecclesiastes",
};

export async function populateOriginalText() {
  const client = await pool.connect();
  try {
    const check = await client.query(
      "SELECT COUNT(*) as cnt FROM verses WHERE original_text IS NULL"
    );
    const missing = parseInt(check.rows[0].cnt, 10);
    if (missing === 0) {
      return;
    }

    console.log(`[original-text] Populating original_text for ${missing} verses...`);

    let versesData: Record<string, string>;
    try {
      const require = createRequire(import.meta.url);
      versesData = require("kjv/json/verses-1769.json");
    } catch {
      try {
        const kjvPath = join(process.cwd(), "node_modules", "kjv", "json", "verses-1769.json");
        if (!existsSync(kjvPath)) {
          console.log("[original-text] KJV data not available in this environment, skipping runtime migration.");
          return;
        }
        versesData = JSON.parse(readFileSync(kjvPath, "utf8"));
      } catch {
        console.log("[original-text] Could not load KJV data, skipping runtime migration.");
        return;
      }
    }

    const booksResult = await client.query("SELECT id, name FROM books");
    const dbBooks = booksResult.rows;

    const kjvLookup: Record<string, string> = {};
    for (const [ref, text] of Object.entries(versesData)) {
      const parts = (ref as string).split(" ");
      const chapterVerse = parts[parts.length - 1];
      const bookName = parts.slice(0, parts.length - 1).join(" ");
      const [ch, vs] = chapterVerse.split(":");
      kjvLookup[`${bookName}|${ch}|${vs}`] = text as string;
    }

    const dbNameToKjvName: Record<string, string> = {};
    for (const b of dbBooks) {
      const cleanName = b.name.replace(/\s*\([^)]*\)\s*/g, "").trim();
      if (BOOK_NAME_MAP[cleanName]) {
        dbNameToKjvName[b.name] = cleanName;
      } else if (cleanName === "Solomon's Song") {
        dbNameToKjvName[b.name] = "Song of Solomon";
      }
    }

    await client.query("BEGIN");

    let kjvUpdated = 0;
    for (const b of dbBooks) {
      const kjvName = dbNameToKjvName[b.name];
      if (!kjvName) continue;

      const versesResult = await client.query(
        "SELECT id, chapter, verse FROM verses WHERE book_id = $1 AND original_text IS NULL",
        [b.id]
      );

      const updates: { id: number; text: string }[] = [];
      for (const v of versesResult.rows) {
        const key = `${kjvName}|${v.chapter}|${v.verse}`;
        const originalText = kjvLookup[key];
        if (originalText) {
          updates.push({ id: v.id, text: originalText });
        }
      }

      if (updates.length > 0) {
        const BATCH = 500;
        for (let i = 0; i < updates.length; i += BATCH) {
          const batch = updates.slice(i, i + BATCH);
          const cases = batch.map((u, j) => `WHEN ${u.id} THEN $${j + 1}`).join(" ");
          const ids = batch.map((u) => u.id).join(",");
          await client.query(
            `UPDATE verses SET original_text = CASE id ${cases} END WHERE id IN (${ids})`,
            batch.map((u) => u.text)
          );
        }
        kjvUpdated += updates.length;
      }
    }
    console.log(`[original-text] Updated ${kjvUpdated} KJV verses`);

    const apoDataPath = join(process.cwd(), "scripts", "data", "apocrypha.json");
    let apoUpdated = 0;
    if (existsSync(apoDataPath)) {
      const apoData = JSON.parse(readFileSync(apoDataPath, "utf8"));
      for (const apoBook of apoData.books) {
        const dbBook = dbBooks.find((b: any) => b.name === apoBook.name);
        if (!dbBook) continue;

        for (const ch of apoBook.chapters) {
          for (const v of ch.verses) {
            const result = await client.query(
              "UPDATE verses SET original_text = $1 WHERE book_id = $2 AND chapter = $3 AND verse = $4 AND original_text IS NULL",
              [v.text, dbBook.id, ch.chapter, v.verse]
            );
            if (result.rowCount && result.rowCount > 0) apoUpdated++;
          }
        }
      }
      console.log(`[original-text] Updated ${apoUpdated} Apocrypha verses`);
    }

    await client.query("COMMIT");
    console.log(`[original-text] Migration complete!`);
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("[original-text] Error:", err);
  } finally {
    client.release();
  }
}
