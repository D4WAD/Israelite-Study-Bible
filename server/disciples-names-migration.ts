import { pool } from "./db";

export async function applyDiscipleNameReplacements() {
  const client = await pool.connect();
  try {
    const check = await client.query(
      `SELECT COUNT(*) FROM verses WHERE
        (text LIKE '%Peter%' AND text NOT LIKE '%Pawatar%') OR
        (text LIKE '%Andrew%' AND text NOT LIKE '%Anadara%') OR
        (text LIKE '%Thomas%' AND text NOT LIKE '%ahwam%') OR
        (text LIKE '%James%' AND text NOT LIKE '%Yaiqab%') OR
        (text ~ '\\mSimon\\M' AND text NOT LIKE '%Shamaiwan%')`
    );
    if (parseInt(check.rows[0].count) === 0) {
      console.log("[disciples-migration] Disciple names already migrated, skipping");
      return;
    }

    console.log("[disciples-migration] Applying disciple name replacements...");
    await client.query("BEGIN");

    await client.query(
      "UPDATE verses SET text = replace(text, 'Simon Peter', 'Simon Peter (Shamaiwan Pawatar)') WHERE text LIKE '%Simon Peter%' AND text NOT LIKE '%Shamaiwan Pawatar%'"
    );

    await client.query(
      "UPDATE verses SET text = replace(text, 'Judas Iscariot', 'Judas Iscariot (Yahawadah Ahyasha-Qarawatha)') WHERE text LIKE '%Judas Iscariot%' AND text NOT LIKE '%Ahyasha-Qarawatha%'"
    );

    await client.query(
      "UPDATE verses SET text = replace(text, 'Peter', 'Peter (Pawatar)') WHERE text LIKE '%Peter%' AND text NOT LIKE '%Pawatar%'"
    );

    await client.query(
      "UPDATE verses SET text = replace(text, 'Andrew', 'Andrew (Anadara''ahwas)') WHERE text LIKE '%Andrew%' AND text NOT LIKE '%Anadara%'"
    );

    await client.query(
      `UPDATE verses SET text = replace(text, 'Thomas', 'Thomas (Tha''ahwam)') WHERE text LIKE '%Thomas%' AND text NOT LIKE '%Tha''ahwam%'`
    );

    await client.query(
      `UPDATE verses SET text = regexp_replace(text, '\\mPhilip\\M', 'Philip (Payalayap)', 'g') WHERE text ~ '\\mPhilip\\M' AND text NOT LIKE '%Payalayap%'`
    );

    await client.query(
      "UPDATE verses SET text = replace(text, 'Matthew', 'Matthew (Mathathayahan)') WHERE text LIKE '%Matthew%' AND text NOT LIKE '%Mathathayahan%'"
    );

    await client.query(
      `UPDATE verses SET text = replace(text, 'Bartholomew', 'Bartholomew (Nathana''ahla)') WHERE text LIKE '%Bartholomew%' AND text NOT LIKE '%Nathana''ahla%'`
    );

    await client.query(
      `UPDATE verses SET text = replace(text, 'Nathanael', 'Nathanael (Nathana''ahla)') WHERE text LIKE '%Nathanael%' AND text NOT LIKE '%Nathana''ahla%'`
    );

    await client.query(
      "UPDATE verses SET text = replace(text, 'Thaddaeus', 'Thaddaeus (Yahawadah)') WHERE text LIKE '%Thaddaeus%' AND text NOT LIKE '%Thaddaeus (Yahawadah)%'"
    );

    await client.query(
      "UPDATE verses SET text = replace(text, 'James', 'James (Yaiqab)') WHERE text LIKE '%James%' AND text NOT LIKE '%Yaiqab%'"
    );

    await client.query(
      "UPDATE verses SET text = replace(text, 'Judas', 'Judas (Yahawadah)') WHERE text LIKE '%Judas%' AND text NOT LIKE '%Yahawadah%'"
    );

    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '\\mSimon\\M', 'Simon (Shamaiwan)', 'g') WHERE text ~ '\\mSimon\\M' AND text NOT LIKE '%Shamaiwan%'"
    );

    await client.query("COMMIT");

    const count = await client.query(
      "SELECT COUNT(*) FROM verses WHERE text LIKE '%Pawatar%' OR text LIKE '%Yaiqab%' OR text LIKE '%Shamaiwan%'"
    );
    console.log(`[disciples-migration] Disciple names applied to ${count.rows[0].count} verses`);
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("[disciples-migration] Error applying disciple names:", err);
    throw err;
  } finally {
    client.release();
  }
}
