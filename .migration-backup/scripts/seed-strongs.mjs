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
    const dataPath = join(__dirname, "data", "strongs.json");
    const entries = require(dataPath);
    console.log(`Loaded ${entries.length} Strong's entries from bundle`);

    await client.query("TRUNCATE strongs RESTART IDENTITY");
    console.log("Cleared existing Strong's entries");

    const BATCH = 200;
    let inserted = 0;
    for (let i = 0; i < entries.length; i += BATCH) {
      const batch = entries.slice(i, i + BATCH);
      const placeholders = batch.map((_, j) =>
        `($${j * 3 + 1}, $${j * 3 + 2}, $${j * 3 + 3})`
      ).join(",");
      await client.query(
        `INSERT INTO strongs (strongs_number, original_word, definition)
         VALUES ${placeholders}
         ON CONFLICT (strongs_number) DO UPDATE
           SET original_word = EXCLUDED.original_word,
               definition = EXCLUDED.definition`,
        batch.flatMap(e => [e.strongsNumber, e.originalWord, e.definition])
      );
      inserted += batch.length;
      process.stdout.write(`\rInserted ${inserted}/${entries.length} entries...`);
    }

    console.log(`\nStrong's seed complete! (${entries.length} total entries)`);
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
