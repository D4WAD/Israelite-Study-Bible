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
  "Lamentations": "Lamentations (Ayakah)",
  "Isaiah": "Isaiah (Yashiyah)",
  "Jeremiah": "Jeremiah (Yaramayah)",
  "Ezekiel": "Ezekiel (Yachazaqahla)",
  "Daniel": "Daniel (Danayahla)",
  "Hosea": "Hosea (Hawashi)",
  "Joel": "Joel (Yawahla)",
  "Amos": "Amos (Imayas)",
  "Obadiah": "Obadiah (Ibadayahaw)",
  "Jonah": "Jonah (Yawanah)",
  "Micah": "Micah (Mayakah)",
  "Nahum": "Nahum (Nachawam)",
  "Habakkuk": "Habakkuk (Chabaqawaq)",
  "Zephaniah": "Zephaniah (Tazapanayah)",
  "Haggai": "Haggai (Chagag)",
  "Zechariah": "Zechariah (Zakarayah)",
  "Malachi": "Malachi (Mala'akaya)",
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
    await seedPsalm151(client);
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

const PSALM_151_VERSES = [
  { verse: 1, text: "I was small among my brethren, and youngest in my father's house: I tended my father's sheep.", originalText: "I was small among my brethren, and youngest in my father's house: I tended my father's sheep." },
  { verse: 2, text: "My hands formed a musical instrument, and my fingers tuned a psaltery.", originalText: "My hands formed a musical instrument, and my fingers tuned a psaltery." },
  { verse: 3, text: "And who shall tell my Lord? Yahawah himself, he himself hears.", originalText: "And who shall tell my Lord? the LORD himself, he himself hears." },
  { verse: 4, text: "He sent forth his angel, and took me from my father's sheep, and he anointed me with the oil of his anointing.", originalText: "He sent forth his angel, and took me from my father's sheep, and he anointed me with the oil of his anointing." },
  { verse: 5, text: "My brothers were handsome and tall; but Yahawah did not take pleasure in them.", originalText: "My brothers were handsome and tall; but the LORD did not take pleasure in them." },
  { verse: 6, text: "I went forth to meet the Philistine; and he cursed me by his idols.", originalText: "I went forth to meet the Philistine; and he cursed me by his idols." },
  { verse: 7, text: "But I drew his own sword, and beheaded him, and removed reproach from the children of Yasharahla.", originalText: "But I drew his own sword, and beheaded him, and removed reproach from the children of Israel." },
];

async function seedPsalm151(client: any) {
  try {
    const psalmsRow = await client.query(
      "SELECT id FROM books WHERE name LIKE 'Psalms%'"
    );
    if (psalmsRow.rows.length === 0) return;
    const bookId = psalmsRow.rows[0].id;

    const existing = await client.query(
      "SELECT COUNT(*) as cnt FROM verses WHERE book_id = $1 AND chapter = 151",
      [bookId]
    );
    if (parseInt(existing.rows[0].cnt) >= 7) return;

    const placeholders = PSALM_151_VERSES.map((_, i) =>
      `($${i * 5 + 1}, $${i * 5 + 2}, $${i * 5 + 3}, $${i * 5 + 4}, $${i * 5 + 5})`
    ).join(",");
    const values = PSALM_151_VERSES.flatMap(v => [bookId, 151, v.verse, v.text, v.originalText]);
    await client.query(
      `INSERT INTO verses (book_id, chapter, verse, text, original_text) VALUES ${placeholders}
       ON CONFLICT DO NOTHING`,
      values
    );
    console.log("[psalm-151] Seeded Psalm 151: 7 verses");
  } catch (err) {
    console.error("[psalm-151] Error seeding Psalm 151:", err);
  }
}
