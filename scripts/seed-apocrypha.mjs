import pg from "pg";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// Apocrypha books are at KJVA indices 39-52 (between OT and NT)
const APOCRYPHA_INDICES = [39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52];

// Normalise names to a consistent style
const NAME_MAP = {
  "I Esdras": "1 Esdras",
  "II Esdras": "2 Esdras",
  "Tobit": "Tobit",
  "Judith": "Judith",
  "Additions to Esther": "Additions to Esther",
  "Wisdom": "Wisdom of Solomon",
  "Sirach": "Sirach",
  "Baruch": "Baruch",
  "Prayer of Azariah": "Prayer of Azariah",
  "Susanna": "Susanna",
  "Bel and the Dragon": "Bel and the Dragon",
  "Prayer of Manasses": "Prayer of Manasseh",
  "I Maccabees": "1 Maccabees",
  "II Maccabees": "2 Maccabees",
};

async function seed() {
  const client = await pool.connect();
  try {
    const kjva = require("/tmp/kjva.json");
    const apocryphaBooks = APOCRYPHA_INDICES.map((i) => kjva.books[i]);
    console.log("Apocrypha books to add:", apocryphaBooks.map((b) => b.name).join(", "));

    // Check what already exists
    const existing = await client.query(
      "SELECT name FROM books WHERE testament = 'Apocrypha'"
    );
    const existingNames = new Set(existing.rows.map((r) => r.name));
    console.log("Existing Apocrypha books:", existingNames.size);

    for (const book of apocryphaBooks) {
      const name = NAME_MAP[book.name] || book.name;

      if (existingNames.has(name)) {
        console.log(`Skipping "${name}" — already exists`);
        continue;
      }

      // Insert book
      const result = await client.query(
        "INSERT INTO books (name, testament) VALUES ($1, 'Apocrypha') RETURNING id",
        [name]
      );
      const bookId = result.rows[0].id;
      console.log(`Inserted book: ${name} (id=${bookId})`);

      // Insert verses
      let verseCount = 0;
      for (const chapter of book.chapters) {
        const batch = chapter.verses.map((v) => [bookId, chapter.chapter, v.verse, v.text]);
        if (batch.length === 0) continue;
        const placeholders = batch.map((_, i) =>
          `($${i * 4 + 1}, $${i * 4 + 2}, $${i * 4 + 3}, $${i * 4 + 4})`
        ).join(",");
        await client.query(
          `INSERT INTO verses (book_id, chapter, verse, text) VALUES ${placeholders}`,
          batch.flat()
        );
        verseCount += batch.length;
      }
      console.log(`  → ${verseCount} verses inserted`);
    }

    console.log("\n✅ Apocrypha seed complete!");
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
