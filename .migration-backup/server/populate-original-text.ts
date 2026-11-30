import { pool } from "./db";

const DB_TO_BOLLS_KJV: Map<number, number> = new Map();
for (let i = 1; i <= 21; i++) DB_TO_BOLLS_KJV.set(i, i);
for (let i = 22; i <= 65; i++) DB_TO_BOLLS_KJV.set(i, i + 1);
DB_TO_BOLLS_KJV.set(66, 22);

DB_TO_BOLLS_KJV.set(67, 67);
DB_TO_BOLLS_KJV.set(68, 77);
DB_TO_BOLLS_KJV.set(69, 68);
DB_TO_BOLLS_KJV.set(70, 69);
DB_TO_BOLLS_KJV.set(72, 70);
DB_TO_BOLLS_KJV.set(73, 71);
DB_TO_BOLLS_KJV.set(74, 73);
DB_TO_BOLLS_KJV.set(75, 88);
DB_TO_BOLLS_KJV.set(76, 78);
DB_TO_BOLLS_KJV.set(77, 79);
DB_TO_BOLLS_KJV.set(78, 76);
DB_TO_BOLLS_KJV.set(79, 74);
DB_TO_BOLLS_KJV.set(80, 75);

function cleanApiText(text: string): string {
  return text
    .replace(/<sup>.*?<\/sup>/gi, "")
    .replace(/<S>\d+<\/S>/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function reverseSacredNames(text: string): string {
  let t = text;
  t = t.replace(/Joshua \(Yahawashi\)/g, "Joshua");
  t = t.replace(/Ezra \(Izara\)/g, "Ezra");
  t = t.replace(/Nehemiah \(Nachamayah\)/g, "Nehemiah");
  t = t.replace(/Esther \(Asathar\)/g, "Esther");
  t = t.replace(/Job \(Ayawab\)/g, "Job");
  t = t.replace(/David \(Dawad\)/g, "David");
  t = t.replace(/Psalm \(Zamayar\)/g, "Psalm");
  t = t.replace(/Ephraim \(Ahparyam\)/g, "Ephraim");
  t = t.replace(/Judah \(Yahawadah\)/g, "Judah");
  t = t.replace(/Yasharahlites/g, "Israelites");
  t = t.replace(/Yasharahlite/g, "Israelite");
  t = t.replace(/Yasharahla/g, "Israel");
  t = t.replace(/YAHAWASHI/g, "JESUS");
  t = t.replace(/Yahawashi/g, "Jesus");
  t = t.replace(/HaMashiach/g, "Christ");
  t = t.replace(/Yahawah ahlahayam/g, "the LORD God");
  t = t.replace(/the Lord Yahawah/g, "the Lord GOD");
  t = t.replace(/Yahawah thy God/g, "the LORD thy God");
  t = t.replace(/Yahawah your God/g, "the LORD your God");
  t = t.replace(/Yahawah my God/g, "the LORD my God");
  t = t.replace(/Yahawah our God/g, "the LORD our God");
  t = t.replace(/Yahawah his God/g, "the LORD his God");
  t = t.replace(/Yahawah their God/g, "the LORD their God");
  t = t.replace(/Yahawah/g, "the LORD");
  t = t.replace(/the the LORD/g, "the LORD");
  return t;
}

export async function populateOriginalText() {
  const client = await pool.connect();
  try {
    const check = await client.query(
      "SELECT COUNT(*) as cnt FROM verses WHERE original_text IS NULL",
    );
    const nullCount = parseInt(check.rows[0].cnt, 10);
    if (nullCount === 0) {
      const sacredInOriginal = await client.query(
        "SELECT COUNT(*) as cnt FROM verses WHERE original_text LIKE '%Yahawah%' OR original_text LIKE '%Yahawashi%' OR original_text LIKE '%Yasharahla%'",
      );
      const hasSacredNames = parseInt(sacredInOriginal.rows[0].cnt, 10) > 0;
      if (hasSacredNames) {
        console.log(
          "[original-text] Detected sacred names in original_text. Clearing and re-fetching from API...",
        );
        await client.query("UPDATE verses SET original_text = NULL");
      } else {
        return;
      }
    }

    console.log("[original-text] Populating original_text...");

    const sacredCheck = await client.query(
      "SELECT COUNT(*) as cnt FROM verses WHERE text LIKE '%the LORD%'",
    );
    const hasOriginalText = parseInt(sacredCheck.rows[0].cnt, 10) > 0;

    if (hasOriginalText) {
      await client.query(
        "UPDATE verses SET original_text = text WHERE original_text IS NULL",
      );
      console.log(
        "[original-text] Saved pre-replacement text to original_text.",
      );
      return;
    }

    console.log(
      "[original-text] Fetching clean KJV from bolls.life API...",
    );

    const chapters = await client.query(
      "SELECT DISTINCT book_id, chapter FROM verses ORDER BY book_id, chapter",
    );

    let apiHits = 0;
    let fallbacks = 0;

    for (const row of chapters.rows) {
      const dbBookId = row.book_id;
      const chapter = row.chapter;
      const bollsBookId = DB_TO_BOLLS_KJV.get(dbBookId);

      if (bollsBookId) {
        try {
          const res = await fetch(
            `https://bolls.life/get-chapter/KJV/${bollsBookId}/${chapter}/`,
          );
          if (res.ok) {
            const apiVerses = await res.json();
            if (Array.isArray(apiVerses) && apiVerses.length > 0) {
              for (const av of apiVerses) {
                const cleanText = cleanApiText(av.text);
                await client.query(
                  "UPDATE verses SET original_text = $1 WHERE book_id = $2 AND chapter = $3 AND verse = $4",
                  [cleanText, dbBookId, chapter, av.verse],
                );
              }
              apiHits++;
              if (apiHits % 50 === 0) {
                console.log(
                  `[original-text] Progress: ${apiHits} chapters fetched...`,
                );
              }
              await sleep(100);
              continue;
            }
          }
        } catch {
          // fall through to reverse substitution
        }
      }

      const verses = await client.query(
        "SELECT id, text FROM verses WHERE book_id = $1 AND chapter = $2",
        [dbBookId, chapter],
      );
      for (const v of verses.rows) {
        const reversed = reverseSacredNames(v.text);
        await client.query(
          "UPDATE verses SET original_text = $1 WHERE id = $2",
          [reversed, v.id],
        );
      }
      fallbacks++;
    }

    const stillNull = await client.query(
      "SELECT COUNT(*) as cnt FROM verses WHERE original_text IS NULL",
    );
    const remaining = parseInt(stillNull.rows[0].cnt, 10);
    if (remaining > 0) {
      await client.query(
        "UPDATE verses SET original_text = text WHERE original_text IS NULL",
      );
    }

    console.log(
      `[original-text] Done. ${apiHits} chapters from API, ${fallbacks} via fallback.`,
    );
  } catch (err) {
    console.error("[original-text] Error:", err);
  } finally {
    client.release();
  }
}
