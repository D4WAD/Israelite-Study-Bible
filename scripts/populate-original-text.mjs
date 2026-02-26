import pg from "pg";
import { readFileSync } from "fs";

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const BOOK_NAME_MAP = {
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

async function populate() {
  const client = await pool.connect();
  try {
    console.log("Loading KJV source data...");
    const { createRequire } = await import("module");
    const require = createRequire(import.meta.url);
    const versesData = require("../node_modules/kjv/json/verses-1769.json");

    const booksResult = await client.query("SELECT id, name FROM books");
    const dbBooks = booksResult.rows;

    const bookIdByName = {};
    for (const b of dbBooks) {
      bookIdByName[b.name] = b.id;
    }

    const kjvLookup = {};
    for (const [ref, text] of Object.entries(versesData)) {
      const parts = ref.split(" ");
      const chapterVerse = parts[parts.length - 1];
      const bookName = parts.slice(0, parts.length - 1).join(" ");
      const [ch, vs] = chapterVerse.split(":");
      const key = `${bookName}|${ch}|${vs}`;
      kjvLookup[key] = text;
    }

    console.log(`Loaded ${Object.keys(kjvLookup).length} KJV verses`);

    const dbNameToKjvName = {};
    for (const b of dbBooks) {
      const cleanName = b.name.replace(/\s*\([^)]*\)\s*/g, "").trim();
      if (BOOK_NAME_MAP[cleanName]) {
        dbNameToKjvName[b.name] = cleanName;
      } else if (cleanName === "Solomon's Song") {
        dbNameToKjvName[b.name] = "Song of Solomon";
      }
    }

    let kjvUpdated = 0;
    await client.query("BEGIN");

    for (const b of dbBooks) {
      const kjvName = dbNameToKjvName[b.name];
      if (!kjvName) continue;

      const versesResult = await client.query(
        "SELECT id, chapter, verse FROM verses WHERE book_id = $1 AND original_text IS NULL",
        [b.id]
      );

      for (const v of versesResult.rows) {
        const key = `${kjvName}|${v.chapter}|${v.verse}`;
        const originalText = kjvLookup[key];
        if (originalText) {
          await client.query(
            "UPDATE verses SET original_text = $1 WHERE id = $2",
            [originalText, v.id]
          );
          kjvUpdated++;
        }
      }
      process.stdout.write(`\r  Updated ${kjvUpdated} KJV verses...`);
    }
    console.log(`\nUpdated ${kjvUpdated} KJV verses with original text`);

    console.log("Loading Apocrypha source data...");
    const apoData = JSON.parse(
      readFileSync(new URL("./data/apocrypha.json", import.meta.url), "utf8")
    );

    let apoUpdated = 0;
    for (const apoBook of apoData.books) {
      const dbBook = dbBooks.find((b) => b.name === apoBook.name);
      if (!dbBook) continue;

      for (const ch of apoBook.chapters) {
        for (const v of ch.verses) {
          const result = await client.query(
            "UPDATE verses SET original_text = $1 WHERE book_id = $2 AND chapter = $3 AND verse = $4 AND original_text IS NULL",
            [v.text, dbBook.id, ch.chapter, v.verse]
          );
          if (result.rowCount > 0) apoUpdated++;
        }
      }
      process.stdout.write(`\r  Updated ${apoUpdated} Apocrypha verses...`);
    }
    console.log(`\nUpdated ${apoUpdated} Apocrypha verses with original text`);

    await client.query("COMMIT");

    const countResult = await client.query(
      "SELECT COUNT(*) as total, COUNT(original_text) as with_original FROM verses"
    );
    const { total, with_original } = countResult.rows[0];
    console.log(
      `\nDone! ${with_original}/${total} verses now have original text.`
    );
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Error:", err);
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

populate().catch((err) => {
  console.error("Failed:", err);
  process.exit(1);
});
