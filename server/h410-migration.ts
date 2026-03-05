import { pool } from "./db";
import { storage } from "./storage";

const MIGRATION_KEY = "h410_el_migration_done_v1";

interface H410Fix {
  bookId: number;
  chapter: number;
  verse: number;
  oldText: string;
  newText: string;
}

async function getVerseText(bookId: number, chapter: number, verse: number): Promise<string | null> {
  const result = await pool.query(
    `SELECT text FROM verses WHERE book_id = $1 AND chapter = $2 AND verse = $3`,
    [bookId, chapter, verse]
  );
  return result.rows[0]?.text || null;
}

async function updateVerseText(bookId: number, chapter: number, verse: number, oldPattern: string, newPattern: string): Promise<boolean> {
  const text = await getVerseText(bookId, chapter, verse);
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

  console.log("[h410] Starting H410 El → Ahla (God) migration...");
  let count = 0;

  const fixes: Array<{ bookId: number; chapter: number; verse: number; old: string; new: string }> = [
    { bookId: 1, chapter: 14, verse: 18, old: "the most high Yahawah", new: "the most high Ahla (God)" },
    { bookId: 1, chapter: 14, verse: 19, old: "the most high Yahawah", new: "the most high Ahla (God)" },
    { bookId: 1, chapter: 14, verse: 20, old: "the most high Yahawah", new: "the most high Ahla (God)" },
    { bookId: 1, chapter: 14, verse: 22, old: "the most high Yahawah, the possessor", new: "the most high Ahla (God), the possessor" },
    { bookId: 1, chapter: 21, verse: 33, old: "the everlasting Yahawah", new: "the everlasting Ahla (God)" },
    { bookId: 1, chapter: 28, verse: 3, old: "Yahawah Almighty", new: "Ahla (God) Almighty" },
    { bookId: 1, chapter: 31, verse: 13, old: "I [am] Yahawah of Beth-el", new: "I [am] Ahla (God) of Beth-el" },
    { bookId: 1, chapter: 35, verse: 1, old: "an altar unto Yahawah, that appeared", new: "an altar unto Ahla (God), that appeared" },
    { bookId: 1, chapter: 35, verse: 3, old: "an altar unto Yahawah, who answered", new: "an altar unto Ahla (God), who answered" },
    { bookId: 1, chapter: 43, verse: 14, old: "Yahawah Almighty", new: "Ahla (God) Almighty" },
    { bookId: 1, chapter: 46, verse: 3, old: "I [am] Yahawah, Yahawah of thy father", new: "I [am] Ahla (God), Yahawah of thy father" },
    { bookId: 1, chapter: 48, verse: 3, old: "Yahawah Almighty appeared", new: "Ahla (God) Almighty appeared" },
    { bookId: 1, chapter: 49, verse: 25, old: "by Yahawah of thy father", new: "by Ahla (God) of thy father" },
    { bookId: 2, chapter: 6, verse: 3, old: "Yahawah Almighty", new: "Ahla (God) Almighty" },
    { bookId: 2, chapter: 15, verse: 2, old: "he [is] my Yahawah", new: "he [is] my Ahla (God)" },
    { bookId: 2, chapter: 34, verse: 6, old: "Yahawah, merciful and gracious", new: "Ahla (God), merciful and gracious" },
    { bookId: 2, chapter: 34, verse: 14, old: "a jealous Yahawah", new: "a jealous Ahla (God)" },
    { bookId: 4, chapter: 16, verse: 22, old: "Yahawah, the God (Ahlahayam) of the spirits", new: "Ahla (God), the God (Ahlahayam) of the spirits" },
    { bookId: 4, chapter: 23, verse: 8, old: "Yahawah hath not", new: "Ahla (God) hath not" },
    { bookId: 4, chapter: 23, verse: 19, old: "Yahawah [is] not a man", new: "Ahla (God) [is] not a man" },
    { bookId: 4, chapter: 23, verse: 22, old: "Yahawah brought them", new: "Ahla (God) brought them" },
    { bookId: 4, chapter: 23, verse: 23, old: "shall be said of Jacob(Yaiqab) and of Israel (Yasharahla), What hath Yahawah wrought", new: "shall be said of Jacob(Yaiqab) and of Israel (Yasharahla), What hath Ahla (God) wrought" },
    { bookId: 4, chapter: 24, verse: 4, old: "falling [into a trance], but having his eyes open: He saw the vision of the Almighty", new: "falling [into a trance], but having his eyes open: which saw the vision of Ahla (God)" },
    { bookId: 4, chapter: 24, verse: 8, old: "Yahawah brought him forth", new: "Ahla (God) brought him forth" },
    { bookId: 4, chapter: 24, verse: 16, old: "the vision of the Almighty", new: "the vision of Ahla (God)" },
    { bookId: 4, chapter: 24, verse: 23, old: "Alas, who shall live when Yahawah doeth this!", new: "Alas, who shall live when Ahla (God) doeth this!" },
    { bookId: 5, chapter: 3, verse: 24, old: "what god", new: "what Ahla (god)" },
    { bookId: 5, chapter: 6, verse: 15, old: "a jealous God (Ahlahayam)", new: "a jealous Ahla (God)" },
    { bookId: 5, chapter: 7, verse: 21, old: "a mighty God (Ahlahayam) and terrible", new: "a mighty Ahla (God) and terrible" },
    { bookId: 5, chapter: 10, verse: 17, old: "a great God (Ahlahayam), a mighty", new: "a great Ahla (God), a mighty" },
    { bookId: 5, chapter: 32, verse: 4, old: "a God (Ahlahayam) of truth", new: "an Ahla (God) of truth" },
    { bookId: 5, chapter: 32, verse: 18, old: "forgotten Yahawah that formed", new: "forgotten Ahla (God) that formed" },
    { bookId: 5, chapter: 32, verse: 21, old: "not Yahawah; they have provoked", new: "not Ahla (God); they have provoked" },
    { bookId: 5, chapter: 33, verse: 26, old: "none like unto Yahawah of Jeshurun", new: "none like unto Ahla (God) of Jeshurun" },
    { bookId: 6, chapter: 3, verse: 10, old: "the living God (Ahlahayam) [is] among", new: "the living Ahla (God) [is] among" },
    { bookId: 9, chapter: 2, verse: 3, old: "a God (Ahlahayam) of knowledge", new: "an Ahla (God) of knowledge" },
    { bookId: 16, chapter: 1, verse: 5, old: "the great and terrible Yahawah", new: "the great and terrible Ahla (God)" },
  ];

  for (const fix of fixes) {
    try {
      const updated = await updateVerseText(fix.bookId, fix.chapter, fix.verse, fix.old, fix.new);
      if (updated) {
        count++;
      }
    } catch (err) {
      console.error(`[h410] Error updating ${fix.bookId}/${fix.chapter}:${fix.verse}:`, err);
    }
  }

  await storage.setAppSetting(MIGRATION_KEY, "true");
  console.log(`[h410] Migration complete. Updated ${count} verses.`);
}
