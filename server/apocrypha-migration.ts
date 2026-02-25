import { pool } from "./db";

const APOCRYPHA_NAMES = [
  "1 Esdras", "2 Esdras", "Tobit", "Judith", "Additions to Esther",
  "Wisdom of Solomon", "Sirach", "Baruch", "Prayer of Azariah",
  "Susanna", "Bel and the Dragon", "Prayer of Manasseh",
  "1 Maccabees", "2 Maccabees", "3 Maccabees", "4 Maccabees",
];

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
  } catch (err) {
    console.error("Apocrypha migration error:", err);
  } finally {
    client.release();
  }
}
