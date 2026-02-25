import { pool } from "./db";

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
  } catch (err) {
    console.error("Apocrypha migration error:", err);
  } finally {
    client.release();
  }
}
