import pg from "pg";
import { createRequire } from "module";
import { readFileSync } from "fs";

const require = createRequire(import.meta.url);
const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

function buildDefinition(entry) {
  const parts = [];
  if (entry.strongs_def) parts.push(entry.strongs_def.trim());
  if (entry.kjv_def) parts.push(`KJV: ${entry.kjv_def.trim()}`);
  if (entry.derivation) parts.push(`Derivation: ${entry.derivation.trim()}`);
  return parts.join("\n");
}

async function seed() {
  const client = await pool.connect();
  try {
    // Load both dictionaries by extracting the exported object
    const hebrewText = readFileSync("/tmp/strongs-hebrew.js", "utf8");
    const hebrewJson = hebrewText
      .replace(/^[\s\S]*?var strongsHebrewDictionary = /, "")
      .replace(/;\s*\n?\s*module\.exports[\s\S]*$/, "")
      .trim();
    const hebrewDict = JSON.parse(hebrewJson);

    const greekText = readFileSync("/tmp/strongs-greek.js", "utf8");
    const greekJson = greekText
      .replace(/^[\s\S]*?var strongsGreekDictionary = /, "")
      .replace(/;\s*\n?\s*module\.exports[\s\S]*$/, "")
      .trim();
    const greekDict = JSON.parse(greekJson);

    console.log(`Hebrew entries: ${Object.keys(hebrewDict).length}`);
    console.log(`Greek entries: ${Object.keys(greekDict).length}`);

    // Clear existing Strong's entries
    await client.query("TRUNCATE strongs RESTART IDENTITY");
    console.log("Cleared existing Strong's entries");

    // Insert Hebrew entries in batches
    const allEntries = [
      ...Object.entries(hebrewDict).map(([id, e]) => [id, e.lemma || "", buildDefinition(e)]),
      ...Object.entries(greekDict).map(([id, e]) => [id, e.lemma || "", buildDefinition(e)]),
    ];

    const BATCH = 200;
    let inserted = 0;
    for (let i = 0; i < allEntries.length; i += BATCH) {
      const batch = allEntries.slice(i, i + BATCH);
      const placeholders = batch.map((_, j) =>
        `($${j * 3 + 1}, $${j * 3 + 2}, $${j * 3 + 3})`
      ).join(",");
      await client.query(
        `INSERT INTO strongs (strongs_number, original_word, definition)
         VALUES ${placeholders}
         ON CONFLICT (strongs_number) DO UPDATE
           SET original_word = EXCLUDED.original_word,
               definition = EXCLUDED.definition`,
        batch.flat()
      );
      inserted += batch.length;
      process.stdout.write(`\rInserted ${inserted}/${allEntries.length} entries...`);
    }

    console.log(`\n✅ Strong's seed complete! (${allEntries.length} total entries)`);
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
