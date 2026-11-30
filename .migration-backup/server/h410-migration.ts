import { pool } from "./db";
import { storage } from "./storage";

const MIGRATION_KEY = "h410_el_migration_done_v6";

async function updateVerseText(bookId: number, chapter: number, verse: number, oldPattern: string, newPattern: string): Promise<boolean> {
  const result = await pool.query(
    `SELECT text FROM verses WHERE book_id = $1 AND chapter = $2 AND verse = $3`,
    [bookId, chapter, verse]
  );
  const text = result.rows[0]?.text;
  if (!text || !text.includes(oldPattern)) return false;
  const newText = text.replace(oldPattern, newPattern);
  await pool.query(
    `UPDATE verses SET text = $1 WHERE book_id = $2 AND chapter = $3 AND verse = $4`,
    [newText, bookId, chapter, verse]
  );
  return true;
}

export async function runH410Migration() {
  const done = await storage.getAppSetting(MIGRATION_KEY);
  if (done) return;

  console.log("[h410] Starting H410 El → God (Ahla) migration v5...");

  await pool.query(
    "UPDATE verses SET text = replace(text, 'Ahla (God)', 'God (Ahla)') WHERE text LIKE '%Ahla (God)%'"
  );

  let count = 0;

  const fixes: Array<{ bookId: number; chapter: number; verse: number; old: string; new: string }> = [
    { bookId: 1, chapter: 14, verse: 18, old: "the most high Yahawah", new: "the most high God (Ahla)" },
    { bookId: 1, chapter: 14, verse: 19, old: "the most high Yahawah", new: "the most high God (Ahla)" },
    { bookId: 1, chapter: 14, verse: 20, old: "the most high Yahawah", new: "the most high God (Ahla)" },
    { bookId: 1, chapter: 14, verse: 22, old: "the most high Yahawah, the possessor", new: "the most high God (Ahla), the possessor" },
    { bookId: 1, chapter: 17, verse: 1, old: "the Almighty God (Ahlahayam)", new: "the Almighty God (Ahla)" },
    { bookId: 1, chapter: 21, verse: 33, old: "the everlasting Yahawah", new: "the everlasting God (Ahla)" },
    { bookId: 1, chapter: 28, verse: 3, old: "Yahawah Almighty", new: "God (Ahla) Almighty" },
    { bookId: 1, chapter: 31, verse: 13, old: "I [am] Yahawah of Beth-el", new: "I [am] God (Ahla) of Beth-el" },
    { bookId: 1, chapter: 35, verse: 1, old: "an altar unto Yahawah, that appeared", new: "an altar unto God (Ahla), that appeared" },
    { bookId: 1, chapter: 35, verse: 3, old: "an altar unto Yahawah, who answered", new: "an altar unto God (Ahla), who answered" },
    { bookId: 1, chapter: 35, verse: 11, old: "I [am] Yahawah Almighty", new: "I [am] God (Ahla) Almighty" },
    { bookId: 1, chapter: 43, verse: 14, old: "Yahawah Almighty", new: "God (Ahla) Almighty" },
    { bookId: 1, chapter: 46, verse: 3, old: "I [am] Yahawah, Yahawah of thy father", new: "I [am] God (Ahla), Yahawah of thy father" },
    { bookId: 1, chapter: 48, verse: 3, old: "Yahawah Almighty appeared", new: "God (Ahla) Almighty appeared" },
    { bookId: 1, chapter: 49, verse: 25, old: "by Yahawah of thy father", new: "by God (Ahla) of thy father" },
    { bookId: 2, chapter: 6, verse: 3, old: "Yahawah Almighty", new: "God (Ahla) Almighty" },
    { bookId: 2, chapter: 15, verse: 2, old: "he [is] my Yahawah", new: "he [is] my God (Ahla)" },
    { bookId: 2, chapter: 20, verse: 5, old: "a jealous God (Ahlahayam)", new: "a jealous God (Ahla)" },
    { bookId: 2, chapter: 34, verse: 6, old: "Yahawah God (Ahlahayam), merciful", new: "Yahawah God (Ahla), merciful" },
    { bookId: 2, chapter: 34, verse: 14, old: "a jealous God (Ahlahayam):", new: "a jealous God (Ahla):" },
    { bookId: 4, chapter: 16, verse: 22, old: "Yahawah, the God (Ahlahayam) of the spirits", new: "God (Ahla), the God (Ahlahayam) of the spirits" },
    { bookId: 4, chapter: 23, verse: 8, old: "Yahawah hath not", new: "God (Ahla) hath not" },
    { bookId: 4, chapter: 23, verse: 19, old: "Yahawah [is] not a man", new: "God (Ahla) [is] not a man" },
    { bookId: 4, chapter: 23, verse: 22, old: "Yahawah brought them", new: "God (Ahla) brought them" },
    { bookId: 4, chapter: 23, verse: 23, old: "What hath Yahawah wrought", new: "What hath God (Ahla) wrought" },
    { bookId: 4, chapter: 24, verse: 4, old: "the vision of the Almighty,", new: "the vision of God (Ahla)," },
    { bookId: 4, chapter: 24, verse: 8, old: "Yahawah brought him forth", new: "God (Ahla) brought him forth" },
    { bookId: 4, chapter: 24, verse: 16, old: "the vision of the Almighty", new: "the vision of God (Ahla)" },
    { bookId: 4, chapter: 24, verse: 23, old: "when Yahawah doeth this", new: "when God (Ahla) doeth this" },
    { bookId: 5, chapter: 3, verse: 24, old: "what Yahawah [is there]", new: "what God (Ahla) [is there]" },
    { bookId: 5, chapter: 4, verse: 24, old: "a jealous God (Ahlahayam).", new: "a jealous God (Ahla)." },
    { bookId: 5, chapter: 4, verse: 31, old: "a merciful God (Ahlahayam)", new: "a merciful God (Ahla)" },
    { bookId: 5, chapter: 5, verse: 9, old: "a jealous God (Ahlahayam),", new: "a jealous God (Ahla)," },
    { bookId: 5, chapter: 6, verse: 15, old: "a jealous God (Ahlahayam)", new: "a jealous God (Ahla)" },
    { bookId: 5, chapter: 7, verse: 9, old: "the faithful God (Ahlahayam),", new: "the faithful God (Ahla)," },
    { bookId: 5, chapter: 7, verse: 21, old: "a mighty God (Ahlahayam) and terrible", new: "a mighty God (Ahla) and terrible" },
    { bookId: 5, chapter: 10, verse: 17, old: "a great God (Ahlahayam), a mighty", new: "a great God (Ahla), a mighty" },
    { bookId: 5, chapter: 32, verse: 4, old: "a God (Ahlahayam) of truth", new: "a God (Ahla) of truth" },
    { bookId: 5, chapter: 32, verse: 18, old: "forgotten Yahawah that formed", new: "forgotten God (Ahla) that formed" },
    { bookId: 5, chapter: 32, verse: 21, old: "not Yahawah; they have provoked", new: "not God (Ahla); they have provoked" },
    { bookId: 5, chapter: 33, verse: 26, old: "none like unto Yahawah of Jeshurun", new: "none like unto God (Ahla) of Jeshurun" },
    { bookId: 6, chapter: 3, verse: 10, old: "the living God (Ahlahayam) [is] among", new: "the living God (Ahla) [is] among" },
    { bookId: 6, chapter: 24, verse: 19, old: "a jealous God (Ahlahayam);", new: "a jealous God (Ahla);" },
    { bookId: 9, chapter: 2, verse: 3, old: "a God (Ahlahayam) of knowledge", new: "a God (Ahla) of knowledge" },
    { bookId: 16, chapter: 1, verse: 5, old: "the great and terrible Yahawah", new: "the great and terrible God (Ahla)" },
    { bookId: 16, chapter: 9, verse: 31, old: "merciful God (Ahlahayam)", new: "merciful God (Ahla)" },
    { bookId: 19, chapter: 31, verse: 5, old: "Yahawah God (Ahlahayam) of truth", new: "Yahawah God (Ahla) of truth" },
    { bookId: 19, chapter: 50, verse: 1, old: "The mighty God (Ahlahayam), [even]", new: "The mighty God (Ahla), [even]" },
    { bookId: 22, chapter: 9, verse: 6, old: "The mighty God (Ahlahayam)", new: "The mighty God (Ahla)" },
    { bookId: 22, chapter: 10, verse: 21, old: "the mighty God (Ahlahayam)", new: "the mighty God (Ahla)" },
    { bookId: 25, chapter: 10, verse: 5, old: "the Almighty God (Ahlahayam)", new: "the Almighty God (Ahla)" },
    { bookId: 31, chapter: 4, verse: 2, old: "a gracious God (Ahlahayam)", new: "a gracious God (Ahla)" },
    { bookId: 1, chapter: 17, verse: 8, old: "I will be their Yahawah", new: "I will be their God (Ahlahayam)" },
  ];

  for (const fix of fixes) {
    try {
      const updated = await updateVerseText(fix.bookId, fix.chapter, fix.verse, fix.old, fix.new);
      if (updated) count++;
    } catch (err) {
      console.error(`[h410] Error updating ${fix.bookId}/${fix.chapter}:${fix.verse}:`, err);
    }
  }

  await pool.query(
    "UPDATE verses SET text = replace(text, 'Ahla (God (Ahlahayam))', 'God (Ahla)') WHERE text LIKE '%Ahla (God (Ahlahayam))%'"
  );
  await pool.query(
    "UPDATE verses SET text = replace(text, 'Ahla (God)', 'God (Ahla)') WHERE text LIKE '%Ahla (God)%'"
  );

  await storage.setAppSetting(MIGRATION_KEY, "true");
  console.log(`[h410] Migration v5 complete. Updated ${count} verses.`);
}
