import pg from "pg";
import { createRequire } from "module";
import { fileURLToPath } from "url";
import { join, dirname } from "path";

const require = createRequire(import.meta.url);
const __dirname = dirname(fileURLToPath(import.meta.url));

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function seed() {
  const client = await pool.connect();
  try {
    const dataPath = join(__dirname, "data", "apocrypha.json");
    const { books: apocryphaBooks } = require(dataPath);
    const apocryphaNames = apocryphaBooks.map((b) => b.name);
    console.log("Apocrypha books to add:", apocryphaNames.join(", "));

    const existing = await client.query(
      "SELECT id, name, testament FROM books WHERE name = ANY($1)",
      [apocryphaNames]
    );
    const existingByName = new Map(existing.rows.map((r) => [r.name, r]));
    console.log("Existing matching books:", existingByName.size);

    const wrongTestament = existing.rows.filter((r) => r.testament !== "Apocrypha");
    if (wrongTestament.length > 0) {
      const ids = wrongTestament.map((r) => r.id);
      await client.query(
        "UPDATE books SET testament = 'Apocrypha' WHERE id = ANY($1)",
        [ids]
      );
      console.log(`Fixed testament for ${wrongTestament.length} books: ${wrongTestament.map((r) => r.name).join(", ")}`);
    }

    for (const book of apocryphaBooks) {
      const name = book.name;

      if (existingByName.has(name)) {
        console.log(`Skipping "${name}" — already exists`);
        continue;
      }

      const result = await client.query(
        "INSERT INTO books (name, testament) VALUES ($1, 'Apocrypha') RETURNING id",
        [name]
      );
      const bookId = result.rows[0].id;
      console.log(`Inserted book: ${name} (id=${bookId})`);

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

    console.log("\nApocrypha seed complete!");
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
