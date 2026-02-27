import { pool } from "./db";
import { readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const APOCRYPHA_NAMES = [
  "1 Esdras", "2 Esdras", "Tobit", "Judith", "Additions to Esther",
  "Wisdom of Solomon", "Sirach", "Baruch", "Prayer of Azariah",
  "Susanna", "Bel and the Dragon", "Prayer of Manasseh",
  "1 Maccabees", "2 Maccabees", "3 Maccabees", "4 Maccabees",
];

const BOOK_RENAMES: Record<string, string> = {
  "Genesis": "Genesis (Bara'ahshayath)",
  "Exodus": "Exodus (Shamawath)",
  "Leviticus": "Leviticus (Wayaqara)",
  "Numbers": "Numbers (Bamadabar)",
  "Deuteronomy": "Deuteronomy (Dabarayam)",
  "Joshua": "Joshua (Yahawashi)",
  "Judges": "Judges (Palayal)",
  "Ruth": "Ruth (Raiwath)",
  "1 Samuel": "1 Samuel (Shamawala)",
  "2 Samuel": "2 Samuel (Shamawala)",
  "1 Kings": "1 Kings (Malakyam)",
  "2 Kings": "2 Kings (Malakyam)",
  "1 Chronicles": "1 Chronicles (Yawam)",
  "2 Chronicles": "2 Chronicles (Yawam)",
  "Ezra": "Ezra (Izara)",
  "Nehemiah": "Nehemiah (Nachamayah)",
  "Esther": "Esther (Asathar)",
  "Job": "Job (Ayawab)",
  "Psalms": "Psalms (Zamayar)",
  "Proverbs": "Proverbs (Mashayawa)",
  "Ecclesiastes": "Ecclesiastes (Qahalatha)",
};

export async function fixApocryphaTestament() {
  const client = await pool.connect();
  try {
    const result = await client.query(
      "UPDATE books SET testament = 'Apocrypha' WHERE name = ANY($1) AND testament != 'Apocrypha' RETURNING id, name",
      [APOCRYPHA_NAMES]
    );
    if (result.rowCount && result.rowCount > 0) {
      console.log(`Fixed testament for ${result.rowCount} apocrypha books: ${result.rows.map((r: any) => r.name).join(", ")}`);
    }

    for (const [oldName, newName] of Object.entries(BOOK_RENAMES)) {
      const rename = await client.query(
        "UPDATE books SET name = $1 WHERE name = $2 RETURNING id, name",
        [newName, oldName]
      );
      if (rename.rowCount && rename.rowCount > 0) {
        console.log(`Renamed "${oldName}" → "${newName}"`);
      }
    }

    await seedMissingApocrypha(client);
  } catch (err) {
    console.error("Apocrypha migration error:", err);
  } finally {
    client.release();
  }
}

async function seedMissingApocrypha(client: any) {
  try {
    const dataPath = join(process.cwd(), "scripts", "data", "apocrypha.json");
    const raw = readFileSync(dataPath, "utf8");
    const { books: apocryphaBooks } = JSON.parse(raw);

    for (const book of apocryphaBooks) {
      const bookRow = await client.query(
        "SELECT id FROM books WHERE name = $1",
        [book.name]
      );

      let bookId: number;
      if (bookRow.rows.length === 0) {
        const ins = await client.query(
          "INSERT INTO books (name, testament) VALUES ($1, 'Apocrypha') RETURNING id",
          [book.name]
        );
        bookId = ins.rows[0].id;
        console.log(`[apocrypha-seed] Created book: ${book.name} (id=${bookId})`);
      } else {
        bookId = bookRow.rows[0].id;
      }

      const verseCount = await client.query(
        "SELECT COUNT(*) as cnt FROM verses WHERE book_id = $1",
        [bookId]
      );
      const existingCount = parseInt(verseCount.rows[0].cnt);

      let expectedCount = 0;
      for (const ch of book.chapters) {
        expectedCount += ch.verses.length;
      }

      if (existingCount >= expectedCount) continue;

      if (existingCount > 0) {
        await client.query("DELETE FROM verses WHERE book_id = $1", [bookId]);
        console.log(`[apocrypha-seed] Cleared ${existingCount} existing verses for ${book.name}`);
      }

      let inserted = 0;
      for (const chapter of book.chapters) {
        const batch = chapter.verses.map((v: any) => [bookId, chapter.chapter, v.verse, v.text, v.text]);
        if (batch.length === 0) continue;
        const placeholders = batch.map((_: any, i: number) =>
          `($${i * 5 + 1}, $${i * 5 + 2}, $${i * 5 + 3}, $${i * 5 + 4}, $${i * 5 + 5})`
        ).join(",");
        await client.query(
          `INSERT INTO verses (book_id, chapter, verse, text, original_text) VALUES ${placeholders}`,
          batch.flat()
        );
        inserted += batch.length;
      }
      console.log(`[apocrypha-seed] Seeded ${book.name}: ${inserted} verses`);
    }
  } catch (err) {
    console.error("[apocrypha-seed] Error seeding missing apocrypha:", err);
  }
}
