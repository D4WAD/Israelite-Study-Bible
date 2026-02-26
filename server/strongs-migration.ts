import { pool } from "./db";
import { readFileSync, existsSync } from "fs";
import { join } from "path";

export async function enrichStrongsIfNeeded() {
  const client = await pool.connect();
  try {
    const check = await client.query(
      "SELECT COUNT(*) as total, COUNT(gloss) as with_gloss FROM strongs"
    );
    const total = parseInt(check.rows[0].total, 10);
    const withGloss = parseInt(check.rows[0].with_gloss, 10);

    if (total === 0) {
      const dataPath = join(process.cwd(), "scripts", "data", "strongs.json");
      if (!existsSync(dataPath)) {
        console.log("[strongs] No Strong's data available in this environment, skipping.");
        return;
      }
      console.log("[strongs] Seeding Strong's concordance from bundled data...");
      const entries = JSON.parse(readFileSync(dataPath, "utf8"));

      const BATCH = 200;
      let inserted = 0;
      for (let i = 0; i < entries.length; i += BATCH) {
        const batch = entries.slice(i, i + BATCH);
        const placeholders = batch.map((_: any, j: number) =>
          `($${j * 3 + 1}, $${j * 3 + 2}, $${j * 3 + 3})`
        ).join(",");
        await client.query(
          `INSERT INTO strongs (strongs_number, original_word, definition)
           VALUES ${placeholders}
           ON CONFLICT (strongs_number) DO UPDATE
             SET original_word = EXCLUDED.original_word,
                 definition = EXCLUDED.definition`,
          batch.flatMap((e: any) => [e.strongsNumber, e.originalWord, e.definition])
        );
        inserted += batch.length;
      }
      console.log(`[strongs] Seeded ${inserted} entries`);
    }

    if (withGloss < total * 0.9) {
      console.log("[strongs] Strong's enrichment incomplete — will be handled at next build/deploy.");
    }
  } catch (err) {
    console.error("[strongs] Error:", err);
  } finally {
    client.release();
  }
}
