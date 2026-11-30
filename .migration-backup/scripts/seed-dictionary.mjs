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
    const dataPath = join(__dirname, "data", "dictionary.json");
    const entries = require(dataPath);
    console.log(`Loaded ${entries.length} dictionary entries from bundle`);

    const existing = await client.query("SELECT word FROM dictionary");
    const existingWords = new Set(existing.rows.map((r) => r.word.toLowerCase()));
    console.log(`Existing dictionary entries: ${existingWords.size}`);

    let inserted = 0;
    let skipped = 0;

    for (const { word, definition } of entries) {
      if (existingWords.has(word.toLowerCase())) {
        skipped++;
        continue;
      }
      await client.query(
        "INSERT INTO dictionary (word, definition) VALUES ($1, $2) ON CONFLICT (word) DO UPDATE SET definition = EXCLUDED.definition",
        [word, definition]
      );
      inserted++;
    }

    console.log(`Inserted ${inserted} new entries, skipped ${skipped} existing`);

    const total = await client.query("SELECT COUNT(*) FROM dictionary");
    console.log(`Total dictionary entries: ${total.rows[0].count}`);
    console.log("Dictionary seed complete!");
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
