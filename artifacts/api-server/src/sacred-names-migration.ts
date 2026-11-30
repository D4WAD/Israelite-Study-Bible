import { pool } from "./db";

async function fixGenesis1Ahlahayam(client: any) {
  const needsFix = await client.query(
    "SELECT COUNT(*) as cnt FROM verses WHERE book_id = 1 AND chapter = 1 AND text LIKE '%Yahawah%'"
  );
  const count = parseInt(needsFix.rows[0].cnt, 10);
  if (count === 0) {
    const godFix = await client.query(
      "SELECT COUNT(*) as cnt FROM verses WHERE book_id = 1 AND chapter = 1 AND text LIKE '%God%' AND text NOT LIKE '%God (Ahlahayam)%' AND text NOT LIKE '%God (Ahlawah)%'"
    );
    const godCount = parseInt(godFix.rows[0].cnt, 10);
    if (godCount > 0) {
      await client.query(
        "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])God([^a-zA-Z(]|$)', '\\1God (Ahlahayam)\\2', 'g') WHERE book_id = 1 AND chapter = 1 AND text ~ '(^|[^a-zA-Z])God([^a-zA-Z(]|$)' AND text NOT LIKE '%God (Ahlahayam)%' AND text NOT LIKE '%God (Ahlawah)%' AND text NOT LIKE '%God (Ahla)%'"
      );
      console.log(`[sacred-names] Fixed ${godCount} Genesis 1 verses: God → God (Ahlahayam)`);
    }
    return;
  }
  console.log(`[sacred-names] Fixing ${count} Genesis 1 verses: Yahawah → God (Ahlahayam)`);
  await client.query(
    "UPDATE verses SET text = replace(text, 'Yahawah', 'God (Ahlahayam)') WHERE book_id = 1 AND chapter = 1 AND text LIKE '%Yahawah%'"
  );
  const remainingGod = await client.query(
    "SELECT COUNT(*) as cnt FROM verses WHERE book_id = 1 AND chapter = 1 AND text LIKE '%God%' AND text NOT LIKE '%God (Ahlahayam)%' AND text NOT LIKE '%God (Ahlawah)%'"
  );
  if (parseInt(remainingGod.rows[0].cnt, 10) > 0) {
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])God([^a-zA-Z(]|$)', '\\1God (Ahlahayam)\\2', 'g') WHERE book_id = 1 AND chapter = 1 AND text ~ '(^|[^a-zA-Z])God([^a-zA-Z(]|$)' AND text NOT LIKE '%God (Ahlahayam)%' AND text NOT LIKE '%God (Ahlawah)%' AND text NOT LIKE '%God (Ahla)%'"
    );
  }
}

const H433_ELOAH_VERSES: Array<{ bookId: number; chapter: number; verse: number }> = [
  { bookId: 5, chapter: 32, verse: 15 },
  { bookId: 5, chapter: 32, verse: 17 },
  { bookId: 14, chapter: 32, verse: 15 },
  { bookId: 16, chapter: 9, verse: 17 },
  { bookId: 18, chapter: 3, verse: 4 },
  { bookId: 18, chapter: 3, verse: 23 },
  { bookId: 18, chapter: 4, verse: 9 },
  { bookId: 18, chapter: 4, verse: 17 },
  { bookId: 18, chapter: 5, verse: 17 },
  { bookId: 18, chapter: 6, verse: 4 },
  { bookId: 18, chapter: 6, verse: 8 },
  { bookId: 18, chapter: 6, verse: 9 },
  { bookId: 18, chapter: 9, verse: 13 },
  { bookId: 18, chapter: 10, verse: 2 },
  { bookId: 18, chapter: 11, verse: 5 },
  { bookId: 18, chapter: 11, verse: 6 },
  { bookId: 18, chapter: 11, verse: 7 },
  { bookId: 18, chapter: 12, verse: 4 },
  { bookId: 18, chapter: 12, verse: 6 },
  { bookId: 18, chapter: 15, verse: 8 },
  { bookId: 18, chapter: 16, verse: 20 },
  { bookId: 18, chapter: 16, verse: 21 },
  { bookId: 18, chapter: 19, verse: 6 },
  { bookId: 18, chapter: 19, verse: 21 },
  { bookId: 18, chapter: 19, verse: 22 },
  { bookId: 18, chapter: 19, verse: 26 },
  { bookId: 18, chapter: 21, verse: 9 },
  { bookId: 18, chapter: 21, verse: 19 },
  { bookId: 18, chapter: 22, verse: 12 },
  { bookId: 18, chapter: 22, verse: 26 },
  { bookId: 18, chapter: 24, verse: 12 },
  { bookId: 18, chapter: 27, verse: 3 },
  { bookId: 18, chapter: 27, verse: 8 },
  { bookId: 18, chapter: 27, verse: 10 },
  { bookId: 18, chapter: 29, verse: 2 },
  { bookId: 18, chapter: 29, verse: 4 },
  { bookId: 18, chapter: 31, verse: 2 },
  { bookId: 18, chapter: 31, verse: 6 },
  { bookId: 18, chapter: 33, verse: 12 },
  { bookId: 18, chapter: 33, verse: 26 },
  { bookId: 18, chapter: 35, verse: 10 },
  { bookId: 18, chapter: 36, verse: 2 },
  { bookId: 18, chapter: 37, verse: 15 },
  { bookId: 18, chapter: 37, verse: 22 },
  { bookId: 18, chapter: 39, verse: 17 },
  { bookId: 18, chapter: 40, verse: 2 },
  { bookId: 19, chapter: 18, verse: 31 },
  { bookId: 19, chapter: 50, verse: 22 },
  { bookId: 19, chapter: 114, verse: 7 },
  { bookId: 19, chapter: 139, verse: 19 },
  { bookId: 20, chapter: 30, verse: 5 },
  { bookId: 22, chapter: 44, verse: 8 },
  { bookId: 26, chapter: 11, verse: 37 },
  { bookId: 26, chapter: 11, verse: 38 },
  { bookId: 26, chapter: 11, verse: 39 },
  { bookId: 34, chapter: 1, verse: 11 },
  { bookId: 34, chapter: 3, verse: 3 },
];

export { H433_ELOAH_VERSES };

async function fixH433Eloah(client: any) {
  const verseCondition = H433_ELOAH_VERSES.map((v, i) => `(book_id = $${i*3+1} AND chapter = $${i*3+2} AND verse = $${i*3+3})`).join(" OR ");
  const params = H433_ELOAH_VERSES.flatMap(v => [v.bookId, v.chapter, v.verse]);

  const check = await client.query(
    `SELECT COUNT(*) as cnt FROM verses WHERE text NOT LIKE '%God (Ahlawah)%' AND (${verseCondition})`,
    params
  );
  const count = parseInt(check.rows[0].cnt, 10);
  if (count === 0) return;

  console.log(`[sacred-names] Fixing ${count} verses for H433 Eloah → God (Ahlawah)`);
  for (const v of H433_ELOAH_VERSES) {
    const row = await client.query(
      "SELECT id, text, original_text FROM verses WHERE book_id = $1 AND chapter = $2 AND verse = $3",
      [v.bookId, v.chapter, v.verse]
    );
    if (row.rows.length === 0) continue;
    const verse = row.rows[0];
    if (verse.text.includes('God (Ahlawah)')) continue;

    const original = verse.original_text || '';
    let newText = verse.text;

    if (newText.includes('God (Ahlahayam)')) {
      newText = newText.replace(/God \(Ahlahayam\)/g, 'God (Ahlawah)');
    } else if (v.bookId === 19 && v.chapter === 18 && v.verse === 31) {
      newText = original
        .replace(/\bGod\b/g, 'God (Ahlawah)')
        .replace(/\bthe LORD\b/g, 'Yahawah')
        .replace(/\bLORD\b/g, 'Yahawah');
    } else if (original.includes('God')) {
      newText = newText.replace(/\bYahawah\b/g, 'God (Ahlawah)');
    }

    if (newText !== verse.text) {
      await client.query("UPDATE verses SET text = $1 WHERE id = $2", [newText, verse.id]);
    }
  }
}

async function cleanupCorruptedNames(client: any) {
  const cleanups: [string, string][] = [
    ['Job(Ayawab) (Ayawab) (Ayawab) (Ayawab) (Ayawab)', 'Job (Ayawab)'],
    ['Job(Ayawab) (Ayawab) (Ayawab) (Ayawab)', 'Job (Ayawab)'],
    ['Job(Ayawab) (Ayawab) (Ayawab)', 'Job (Ayawab)'],
    ['Job(Ayawab) (Ayawab)', 'Job (Ayawab)'],
    ['Job(Ayawab)', 'Job (Ayawab)'],
    ['Job (Ayawab) (Ayawab) (Ayawab) (Ayawab) (Ayawab)', 'Job (Ayawab)'],
    ['Job (Ayawab) (Ayawab) (Ayawab) (Ayawab)', 'Job (Ayawab)'],
    ['Job (Ayawab) (Ayawab) (Ayawab)', 'Job (Ayawab)'],
    ['Job (Ayawab) (Ayawab)', 'Job (Ayawab)'],
    ['God (Ahlahayam) (Ahlahayam)', 'God (Ahlahayam)'],
    ['God (Ahla (Ahlahayam))', 'God (Ahla)'],
    ['Ahlahayam (God (Ahlahayam))', 'God (Ahlahayam)'],
    ['Ahlawah (God (Ahlawah))', 'God (Ahlawah)'],
    ['God (God (Ahlahayam))', 'God (Ahlahayam)'],
    ['God (God (Ahlawah))', 'God (Ahlawah)'],
    ['God (God (Ahlahayam)) (Ahlahayam)', 'God (Ahlahayam)'],
  ];
  const compoundFixes: [RegExp, string, string][] = [
    [/Shem \(Sham\)[a-zA-Z]/, "Shem \\(Sham\\)([a-zA-Z])", "Shem\\1"],
    [/Canaan \(Kanain\)[a-zA-Z]/, "Canaan \\(Kanain\\)([a-zA-Z])", "Canaan\\1"],
    [/Reuben \(Rawaban\)[a-zA-Z]/, "Reuben \\(Rawaban\\)([a-zA-Z])", "Reuben\\1"],
    [/Kush \(Kawash\)[a-zA-Z]/, "Kush \\(Kawash\\)([a-zA-Z])", "Kush\\1"],
    [/Edom \(Ahdawam\)[a-zA-Z]/, "Edom \\(Ahdawam\\)([a-zA-Z])", "Edom\\1"],
    [/Elam \(Iyalam\)[a-zA-Z]/, "Elam \\(Iyalam\\)([a-zA-Z])", "Elam\\1"],
    [/Elisha \(Alayasha\)[a-zA-Z]/, "Elisha \\(Alayasha\\)([a-zA-Z])", "Elisha\\1"],
    [/Aaron \(Aharawan\)[a-zA-Z]/, "Aaron \\(Aharawan\\)([a-zA-Z])", "Aaron\\1"],
    [/Joseph \(Yawasap\)[a-zA-Z]/, "Joseph \\(Yawasap\\)([a-zA-Z])", "Joseph\\1"],
    [/Simeon \(Shamayawan\)[a-zA-Z]/, "Simeon \\(Shamayawan\\)([a-zA-Z])", "Simeon\\1"],
    [/Asher \(Ashar\)[a-zA-Z]/, "Asher \\(Ashar\\)([a-zA-Z])", "Asher\\1"],
    [/Zebulun \(Zabalawan\)[a-zA-Z]/, "Zebulun \\(Zabalawan\\)([a-zA-Z])", "Zebulun\\1"],
    [/Cain \(Qayan\)[a-zA-Z]/, "Cain \\(Qayan\\)([a-zA-Z])", "Cain\\1"],
    [/Abel \(Habal\)[a-zA-Z]/, "Abel \\(Habal\\)([a-zA-Z])", "Abel\\1"],
    [/Seth \(Shath\)[a-zA-Z]/, "Seth \\(Shath\\)([a-zA-Z])", "Seth\\1"],
    [/Lud \(Lawad\)[a-zA-Z]/, "Lud \\(Lawad\\)([a-zA-Z])", "Lud\\1"],
    [/Eber \(Ibar\)[a-zA-Z]/, "Eber \\(Ibar\\)([a-zA-Z])", "Eber\\1"],
    [/Enos \(Anawasha\)[a-zA-Z]/, "Enos \\(Anawasha\\)([a-zA-Z])", "Enos\\1"],
    [/Ahab \(Achab\)[a-zA-Z]/, "Ahab \\(Achab\\)([a-zA-Z])", "Ahab\\1"],
  ];

  let totalFixed = 0;
  for (const [bad, good] of cleanups) {
    const r = await client.query(
      "UPDATE verses SET text = replace(text, $1, $2) WHERE text LIKE '%' || $1 || '%'",
      [bad, good]
    );
    if (r.rowCount > 0) totalFixed += r.rowCount;
  }
  for (const [_, pattern, replacement] of compoundFixes) {
    const r = await client.query(
      `UPDATE verses SET text = regexp_replace(text, '${pattern}', '${replacement}', 'g') WHERE text ~ '${pattern}'`
    );
    if (r.rowCount > 0) totalFixed += r.rowCount;
  }
  const solomonCleanups = [
    `UPDATE verses SET text = regexp_replace(text, E'\\\\(Shalamah\\\\)([\\x01\\x02]?)\\\\s*\\\\(Shal[a-zA-Z]+\\\\)', E'(Shalamah)\\\\1', 'g') WHERE text ~ E'\\\\(Shalamah\\\\)[\\x01\\x02]?\\\\s*\\\\(Shal'`,
    `UPDATE verses SET text = regexp_replace(text, E'\\\\(Shalamah\\\\)([\\x01\\x02]?)\\\\s*\\\\(Shal[a-zA-Z]+\\\\)', E'(Shalamah)\\\\1', 'g') WHERE text ~ E'\\\\(Shalamah\\\\)[\\x01\\x02]?\\\\s*\\\\(Shal'`,
    `UPDATE verses SET text = regexp_replace(text, E'\\\\(Shalamah\\\\)([\\x01\\x02]?)\\\\s*\\\\(Shal[a-zA-Z]+\\\\)', E'(Shalamah)\\\\1', 'g') WHERE text ~ E'\\\\(Shalamah\\\\)[\\x01\\x02]?\\\\s*\\\\(Shal'`,
    `UPDATE verses SET text = regexp_replace(text, E'\\\\(Yawasap\\\\)([\\x01\\x02]?)\\\\s*\\\\(Yaw[a-zA-Z]+\\\\)', E'(Yawasap)\\\\1', 'g') WHERE text ~ E'\\\\(Yawasap\\\\)[\\x01\\x02]?\\\\s*\\\\(Yaw'`,
    `UPDATE verses SET text = regexp_replace(text, E'\\\\(Yawasap\\\\)([\\x01\\x02]?)\\\\s*\\\\(Yaw[a-zA-Z]+\\\\)', E'(Yawasap)\\\\1', 'g') WHERE text ~ E'\\\\(Yawasap\\\\)[\\x01\\x02]?\\\\s*\\\\(Yaw'`,
    `UPDATE book_introductions SET introduction = regexp_replace(introduction, E'\\\\(Shalamah\\\\)\\\\s*\\\\(Shal[a-zA-Z]+\\\\)', '(Shalamah)', 'g') WHERE introduction ~ E'\\\\(Shalamah\\\\)\\\\s*\\\\(Shal'`,
    `UPDATE book_introductions SET introduction = regexp_replace(introduction, E'\\\\(Yawasap\\\\)\\\\s*\\\\(Yaw[a-zA-Z]+\\\\)', '(Yawasap)', 'g') WHERE introduction ~ E'\\\\(Yawasap\\\\)\\\\s*\\\\(Yaw'`,
    `UPDATE book_introductions SET introduction = regexp_replace(introduction, '(^|[^a-zA-Z])Solomon(?!\\s*\\(Shal)([^a-zA-Z(]|$)', '\\1Solomon (Shalamah)\\2', 'g') WHERE introduction ~ '(^|[^a-zA-Z])Solomon(?!\\s*\\(Shal)([^a-zA-Z(]|$)'`,
    `UPDATE book_introductions SET introduction = regexp_replace(introduction, '(^|[^a-zA-Z])Joseph(?!\\s*\\(Yaw|us\\M)([^a-zA-Z(]|$)', '\\1Joseph (Yawasap)\\2', 'g') WHERE introduction ~ '(^|[^a-zA-Z])Joseph(?!\\s*\\(Yaw|us\\M)([^a-zA-Z(]|$)'`,
    `UPDATE dictionary SET definition = regexp_replace(definition, '(^|[^a-zA-Z])Solomon(?!\\s*\\(Shal)([^a-zA-Z(]|$)', '\\1Solomon (Shalamah)\\2', 'g') WHERE definition ~ '(^|[^a-zA-Z])Solomon(?!\\s*\\(Shal)([^a-zA-Z(]|$)'`,
    `UPDATE dictionary SET definition = regexp_replace(definition, '(^|[^a-zA-Z])Joseph(?!\\s*\\(Yaw|us\\M)([^a-zA-Z(]|$)', '\\1Joseph (Yawasap)\\2', 'g') WHERE definition ~ '(^|[^a-zA-Z])Joseph(?!\\s*\\(Yaw|us\\M)([^a-zA-Z(]|$)'`,
    `UPDATE history_entries SET description = regexp_replace(description, '(^|[^a-zA-Z])Solomon(?!\\s*\\(Shal)([^a-zA-Z(]|$)', '\\1Solomon (Shalamah)\\2', 'g') WHERE description ~ '(^|[^a-zA-Z])Solomon(?!\\s*\\(Shal)([^a-zA-Z(]|$)'`,
    `UPDATE history_entries SET description = regexp_replace(description, '(^|[^a-zA-Z])Joseph(?!\\s*\\(Yaw|us\\M)([^a-zA-Z(]|$)', '\\1Joseph (Yawasap)\\2', 'g') WHERE description ~ '(^|[^a-zA-Z])Joseph(?!\\s*\\(Yaw|us\\M)([^a-zA-Z(]|$)'`,
    `UPDATE history_entries SET title = regexp_replace(title, '(^|[^a-zA-Z])Solomon(?!\\s*\\(Shal)([^a-zA-Z(]|$)', '\\1Solomon (Shalamah)\\2', 'g') WHERE title ~ '(^|[^a-zA-Z])Solomon(?!\\s*\\(Shal)([^a-zA-Z(]|$)'`,
    `UPDATE history_entries SET title = regexp_replace(title, '(^|[^a-zA-Z])Joseph(?!\\s*\\(Yaw|us\\M)([^a-zA-Z(]|$)', '\\1Joseph (Yawasap)\\2', 'g') WHERE title ~ '(^|[^a-zA-Z])Joseph(?!\\s*\\(Yaw|us\\M)([^a-zA-Z(]|$)'`,
  ];
  for (const sql of solomonCleanups) {
    const r = await client.query(sql);
    if (r.rowCount > 0) totalFixed += r.rowCount;
  }
  if (totalFixed > 0) {
    console.log(`[sacred-names] Cleaned up ${totalFixed} previously corrupted verses`);
  }
}

export async function applySacredNameReplacements() {
  const client = await pool.connect();
  try {
    await fixGenesis1Ahlahayam(client);
    await cleanupCorruptedNames(client);

    const check = await client.query(
      "SELECT COUNT(*) as cnt FROM verses WHERE text LIKE '%the LORD%' OR (text LIKE '%Jesus%' AND book_id IN (SELECT id FROM books WHERE testament IN ('NT','Apocrypha'))) OR (text LIKE '%Israel%' AND text NOT LIKE '%Yasharahla%') OR (text LIKE '%Judah%' AND text NOT LIKE '%Yahawadah%') OR (text LIKE '%Judea%' AND text NOT LIKE '%Yahawadah%') OR (text LIKE '%Ephraim%' AND text NOT LIKE '%Ahparyam%') OR (text LIKE '%God%' AND text NOT LIKE '%God (Ahlahayam)%' AND text NOT LIKE '%God (Ahlawah)%') OR (text LIKE '%David%' AND text NOT LIKE '%Dawad%') OR (text LIKE '%Jacob%' AND text NOT LIKE '%Yaiqab%') OR (text LIKE '%Moses%' AND text NOT LIKE '%Mashah%') OR (text LIKE '%Abraham%' AND text NOT LIKE '%Abaraham%') OR (text LIKE '%Noah%' AND text NOT LIKE '%Nach)%') OR (text LIKE '%Isaac%' AND text NOT LIKE '%Yatazachaq%') OR (text ~ '\\mJotham\\M' AND text NOT LIKE '%Yawtham%') OR (text ~ '\\mAbijah\\M' AND text NOT LIKE '%Abayah%') OR (text ~ '\\mShallum\\M' AND text NOT LIKE '%Shalawm%') OR (text ~ '\\mAhaz\\M' AND text NOT LIKE '%Achaz)%') OR (text ~ '\\mZimri\\M' AND text NOT LIKE '%Zamary%') OR (text ~ '\\mHoshea\\M' AND text NOT LIKE '%Hawashi''a%') OR (text ~ '\\mAmon\\M' AND text NOT LIKE '%Amawn%')"
    );
    const remaining = parseInt(check.rows[0].cnt, 10);
    if (remaining === 0) {
      try { await fixH433Eloah(client); } catch (e) { console.error("[sacred-names] Error fixing H433 Eloah:", e); }
      client.release();
      return;
    }

    console.log(`[sacred-names] Applying sacred name replacements to ${remaining} verses...`);

    await client.query("BEGIN");

    const otIds = await client.query("SELECT id FROM books WHERE testament = 'OT'");
    const otBookIds = otIds.rows.map((r: any) => r.id);

    const ntIds = await client.query("SELECT id FROM books WHERE testament = 'NT'");
    const ntBookIds = ntIds.rows.map((r: any) => r.id);

    const apoIds = await client.query("SELECT id FROM books WHERE testament = 'Apocrypha'");
    const apoBookIds = apoIds.rows.map((r: any) => r.id);

    const allIds = [...otBookIds, ...ntBookIds, ...apoBookIds];

    await client.query(
      "UPDATE verses SET text = replace(text, 'the LORD God', 'Yahawah God (Ahlahayam)') WHERE book_id = ANY($1) AND text LIKE '%the LORD God%'",
      [otBookIds]
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'the Lord GOD', 'the Lord Yahawah') WHERE book_id = ANY($1) AND text LIKE '%the Lord GOD%'",
      [otBookIds]
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'The LORD', 'Yahawah') WHERE book_id = ANY($1) AND text LIKE '%The LORD%'",
      [otBookIds]
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'the LORD', 'Yahawah') WHERE book_id = ANY($1) AND text LIKE '%the LORD%'",
      [otBookIds]
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'LORD', 'Yahawah') WHERE book_id = ANY($1) AND text LIKE '%LORD%'",
      [otBookIds]
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'the Lord', 'Yahawah') WHERE book_id = ANY($1) AND text LIKE '%the Lord%'",
      [otBookIds]
    );

    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])God([^a-zA-Z(]|$)', '\\1God (Ahlahayam)\\2', 'g') WHERE book_id = ANY($1) AND text ~ '(^|[^a-zA-Z])God([^a-zA-Z(]|$)' AND text NOT LIKE '%God (Ahlahayam)%' AND text NOT LIKE '%God (Ahlawah)%' AND text NOT LIKE '%God (Ahla)%'",
      [otBookIds]
    );

    await client.query("UPDATE verses SET text = replace(text, 'the Yahawah', 'Yahawah') WHERE text LIKE '%the Yahawah%'");

    await client.query(
      "UPDATE verses SET text = replace(text, 'JESUS', 'YAHAWASHI') WHERE book_id = ANY($1) AND text LIKE '%JESUS%'",
      [ntBookIds]
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Jesus', 'Yahawashi') WHERE book_id = ANY($1) AND text LIKE '%Jesus%'",
      [ntBookIds]
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Christ', 'HaMashiach') WHERE book_id = ANY($1) AND text LIKE '%Christ%'",
      [ntBookIds]
    );

    await client.query(
      "UPDATE verses SET text = replace(text, 'JESUS', 'YAHAWASHI') WHERE book_id = ANY($1) AND text LIKE '%JESUS%'",
      [apoBookIds]
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Jesus', 'Yahawashi') WHERE book_id = ANY($1) AND text LIKE '%Jesus%'",
      [apoBookIds]
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Christ', 'HaMashiach') WHERE book_id = ANY($1) AND text LIKE '%Christ%'",
      [apoBookIds]
    );

    const ntApoIds = [...ntBookIds, ...apoBookIds];
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])God([^a-zA-Z(]|$)', '\\1God (Ahlahayam)\\2', 'g') WHERE book_id = ANY($1) AND text ~ '(^|[^a-zA-Z])God([^a-zA-Z(]|$)' AND text NOT LIKE '%God (Ahlahayam)%' AND text NOT LIKE '%God (Ahlawah)%' AND text NOT LIKE '%God (Ahla)%'",
      [ntApoIds]
    );

    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Joshua([^a-zA-Z(]|$)', '\\1Joshua (Yahawashi)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Joshua([^a-zA-Z(]|$)' AND text NOT LIKE '%Yahawashi%'"
    );

    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Ezra([^a-zA-Z(]|$)', '\\1Ezra (Izara)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Ezra([^a-zA-Z(]|$)' AND text NOT LIKE '%Izara%'"
    );

    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Nehemiah([^a-zA-Z(]|$)', '\\1Nehemiah (Nachamayah)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Nehemiah([^a-zA-Z(]|$)' AND text NOT LIKE '%Nachamayah%'"
    );

    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Esther([^a-zA-Z(]|$)', '\\1Esther (Asathar)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Esther([^a-zA-Z(]|$)' AND text NOT LIKE '%Asathar%'"
    );

    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Job([^a-zA-Z(]|$)', '\\1Job (Ayawab)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Job([^a-zA-Z(]|$)' AND text NOT LIKE '%Ayawab%'"
    );

    await client.query(
      "UPDATE verses SET text = replace(text, 'David(Dawad) (Dawad)', 'David (Dawad)') WHERE text LIKE '%David(Dawad) (Dawad)%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'David(Dawad)', 'David (Dawad)') WHERE text LIKE '%David(Dawad)%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])David([^a-zA-Z(]|$)', '\\1David (Dawad)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])David([^a-zA-Z(]|$)' AND text NOT LIKE '%Dawad%'"
    );

    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Psalm([^a-zA-Z(]|$)', '\\1Psalm (Zamayar)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Psalm([^a-zA-Z(]|$)' AND text NOT LIKE '%Zamayar%'"
    );

    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '\\mlords\\M', 'lords (Ahdan)', 'g') WHERE text ~ '\\mlords\\M' AND text NOT LIKE '%lords (Ahdan)%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '\\mLord\\M', 'Lord (Ahdawan)', 'g') WHERE text ~ '\\mLord\\M' AND text NOT LIKE '%Lord (Ahdawan)%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '\\mlord\\M', 'lord (Ahdan)', 'g') WHERE text ~ '\\mlord\\M' AND text NOT LIKE '%lord (Ahdan)%' AND text NOT LIKE '%Lord (Ahdawan)%'"
    );

    await client.query(
      "UPDATE verses SET text = replace(text, 'Israelites', 'Yasharahlites') WHERE text LIKE '%Israelites%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Israelite', 'Yasharahlite') WHERE text LIKE '%Israelite%' AND text NOT LIKE '%Yasharahlite%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Israel', 'Yasharahla') WHERE text LIKE '%Israel%' AND text NOT LIKE '%Yasharahla%' AND text NOT LIKE '%Yasharahlite%'"
    );

    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Judah([^a-zA-Z(]|$)', '\\1Judah (Yahawadah)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Judah([^a-zA-Z(]|$)' AND text NOT LIKE '%Yahawadah%'"
    );

    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Judea([^a-zA-Z(]|$)', '\\1Judah (Yahawadah)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Judea([^a-zA-Z(]|$)' AND text NOT LIKE '%Yahawadah%'"
    );

    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Ephraim([^a-zA-Z(]|$)', '\\1Ephraim (Ahparyam)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Ephraim([^a-zA-Z(]|$)' AND text NOT LIKE '%Ahparyam%'"
    );

    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Jacob([^a-zA-Z(]|$)', '\\1Jacob (Yaiqab)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Jacob([^a-zA-Z(]|$)' AND text NOT LIKE '%Yaiqab%'"
    );

    await client.query(
      "UPDATE verses SET text = replace(text, 'Methuselah', 'Methuselah (Shalacha)') WHERE text LIKE '%Methuselah%' AND text NOT LIKE '%Shalacha%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Arphaxad', 'Arphaxad (Ahrapakashara)') WHERE text LIKE '%Arphaxad%' AND text NOT LIKE '%Ahrapakashara%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Mizraim', 'Mizraim (Matazarayam)') WHERE text LIKE '%Mizraim%' AND text NOT LIKE '%Matazarayam%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Nimrod', 'Nimrod (Bamarawad)') WHERE text LIKE '%Nimrod%' AND text NOT LIKE '%Bamarawad%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Canaan([^a-zA-Z(]|$)', '\\1Canaan (Kanain)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Canaan([^a-zA-Z(]|$)' AND text NOT LIKE '%Kanain%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Asshur([^a-zA-Z(]|$)', '\\1Asshur (Ahshawar)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Asshur([^a-zA-Z(]|$)' AND text NOT LIKE '%Ahshawar%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Japheth', 'Japheth (Yapath)') WHERE text LIKE '%Japheth%' AND text NOT LIKE '%Yapath%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Moses', 'Moses (Mashah)') WHERE text LIKE '%Moses%' AND text NOT LIKE '%Mashah%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Abraham', 'Abaraham') WHERE text LIKE '%Abraham%' AND text NOT LIKE '%Abaraham%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Abram', 'Abaram') WHERE text LIKE '%Abram%' AND text NOT LIKE '%Abaram%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Enoch', 'Enoch (Chanawak)') WHERE text LIKE '%Enoch%' AND text NOT LIKE '%Chanawak%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Noah', 'Noah (Nach)') WHERE text LIKE '%Noah%' AND text NOT LIKE '%Nach)%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Sarai (Sharaya)', 'Sarai (Sharay)') WHERE text LIKE '%Sarai (Sharaya)%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Sarai (Shara)', 'Sarai (Sharay)') WHERE text LIKE '%Sarai (Shara)%' AND text NOT LIKE '%Sharay%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Sarai([^a-zA-Z(]|$)', '\\1Sarai (Sharay)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Sarai([^a-zA-Z(]|$)' AND text NOT LIKE '%Sharay%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Sarah', 'Sarah (Sharah)') WHERE text LIKE '%Sarah%' AND text NOT LIKE '%Sharah%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Issachar', 'Issachar (Yashashakar)') WHERE text LIKE '%Issachar%' AND text NOT LIKE '%Yashashakar%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '\\mIsaac\\M', 'Isaac (Yatazachaq)', 'g') WHERE text ~ '\\mIsaac\\M' AND text NOT LIKE '%Yatazachaq%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '\\mIssac\\M', 'Issac (Yatazachaq)', 'g') WHERE text ~ '\\mIssac\\M' AND text NOT LIKE '%Yatazachaq%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Jared', 'Jared (Yarad)') WHERE text LIKE '%Jared%' AND text NOT LIKE '%Yarad%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Cain([^a-zA-Z(]|$)', '\\1Cain (Qayan)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Cain([^a-zA-Z(]|$)' AND text NOT LIKE '%Qayan%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Abel([^a-zA-Z(]|$)', '\\1Abel (Habal)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Abel([^a-zA-Z(]|$)' AND text NOT LIKE '%Habal%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Eber([^a-zA-Z(]|$)', '\\1Eber (Ibar)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Eber([^a-zA-Z(]|$)' AND text NOT LIKE '%Ibar%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Phut', 'Phut (Payat)') WHERE text LIKE '%Phut%' AND text NOT LIKE '%Payat%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Edom([^a-zA-Z(]|$)', '\\1Edom (Ahdawam)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Edom([^a-zA-Z(]|$)' AND text NOT LIKE '%Ahdawam%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Elam([^a-zA-Z(]|$)', '\\1Elam (Iyalam)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Elam([^a-zA-Z(]|$)' AND text NOT LIKE '%Iyalam%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Enos([^a-zA-Z(]|$)', '\\1Enos (Anawasha)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Enos([^a-zA-Z(]|$)' AND text NOT LIKE '%Anawasha%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Cush([^a-zA-Z(]|$)', '\\1Kush (Kawash)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Cush([^a-zA-Z(]|$)' AND text NOT LIKE '%Kawash%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Kush([^a-zA-Z(]|$)', '\\1Kush (Kawash)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Kush([^a-zA-Z(]|$)' AND text NOT LIKE '%Kawash%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Irad', 'Irad (Iyarad)') WHERE text LIKE '%Irad%' AND text NOT LIKE '%Iyarad%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'John', 'John (Yawachanan)') WHERE text LIKE '%John%' AND text NOT LIKE '%Yawachanan%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '\\mAram\\M', 'Aram (Ahram)', 'g') WHERE text ~ '\\mAram\\M' AND text NOT LIKE '%Ahram)%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Shem([^a-zA-Z(]|$)', '\\1Shem (Sham)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Shem([^a-zA-Z(]|$)' AND text NOT LIKE '%Sham)%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Seth([^a-zA-Z(]|$)', '\\1Seth (Shath)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Seth([^a-zA-Z(]|$)' AND text NOT LIKE '%Shath%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Lud([^a-zA-Z(]|$)', '\\1Lud (Lawad)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Lud([^a-zA-Z(]|$)' AND text NOT LIKE '%Lawad%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '\\mHam\\M', 'Ham (Chaim)', 'g') WHERE text ~ '\\mHam\\M' AND text NOT LIKE '%Chaim%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '\\mEve\\M', 'Eve (Chawah)', 'g') WHERE text ~ '\\mEve\\M' AND text NOT LIKE '%Chawah%'"
    );

    await client.query(
      "UPDATE verses SET text = replace(text, 'Solomon (Shalamah) (Shalawmawn)', 'Solomon (Shalamah)') WHERE text LIKE '%Solomon (Shalamah) (Shalawmawn)%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Solomon (Shalawmawn)', 'Solomon (Shalamah)') WHERE text LIKE '%Solomon (Shalawmawn)%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Solomon(?!\\s*\\(Shal)([^a-zA-Z(]|$)', '\\1Solomon (Shalamah)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Solomon(?!\\s*\\(Shal)([^a-zA-Z(]|$)'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '\\mSaul\\M', 'Saul (Sha''awal)', 'g') WHERE text ~ '\\mSaul\\M' AND text NOT LIKE '%Sha''awal%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Samuel', 'Samuel (Shamawala)') WHERE text LIKE '%Samuel%' AND text NOT LIKE '%Shamawala%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Elijah', 'Elijah (Alayah)') WHERE text LIKE '%Elijah%' AND text NOT LIKE '%Alayah%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Elisha([^a-zA-Z(]|$)', '\\1Elisha (Alayasha)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Elisha([^a-zA-Z(]|$)' AND text NOT LIKE '%Alayasha%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Isaiah', 'Isaiah (Yashiyah)') WHERE text LIKE '%Isaiah%' AND text NOT LIKE '%Yashiyah%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Jeremiah', 'Jeremiah (Yaramayah)') WHERE text LIKE '%Jeremiah%' AND text NOT LIKE '%Yaramayah%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Ezekiel', 'Ezekiel (Yachazaqahla)') WHERE text LIKE '%Ezekiel%' AND text NOT LIKE '%Yachazaqahla%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Daniel', 'Daniel (Danayahla)') WHERE text LIKE '%Daniel%' AND text NOT LIKE '%Danayahla%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Hosea', 'Hosea (Hawashi)') WHERE text LIKE '%Hosea%' AND text NOT LIKE '%Hawashi%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '\\mJoel\\M', 'Joel (Yawahla)', 'g') WHERE text ~ '\\mJoel\\M' AND text NOT LIKE '%Yawahla%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '\\mAmos\\M', 'Amos (Imayas)', 'g') WHERE text ~ '\\mAmos\\M' AND text NOT LIKE '%Imayas%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Obadiah', 'Obadiah (Ibadayahaw)') WHERE text LIKE '%Obadiah%' AND text NOT LIKE '%Ibadayahaw%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Jonah', 'Jonah (Yawanah)') WHERE text LIKE '%Jonah%' AND text NOT LIKE '%Yawanah%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Micah', 'Micah (Mayakah)') WHERE text LIKE '%Micah%' AND text NOT LIKE '%Mayakah%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Nahum', 'Nahum (Nachawam)') WHERE text LIKE '%Nahum%' AND text NOT LIKE '%Nachawam%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Habakkuk', 'Habakkuk (Chabaqawaq)') WHERE text LIKE '%Habakkuk%' AND text NOT LIKE '%Chabaqawaq%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Zephaniah', 'Zephaniah (Tazapanayah)') WHERE text LIKE '%Zephaniah%' AND text NOT LIKE '%Tazapanayah%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Haggai', 'Haggai (Chagag)') WHERE text LIKE '%Haggai%' AND text NOT LIKE '%Chagag%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Zechariah', 'Zechariah (Zakarayah)') WHERE text LIKE '%Zechariah%' AND text NOT LIKE '%Zakarayah%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Malachi', 'Malachi (Mala''akaya)') WHERE text LIKE '%Malachi%' AND text NOT LIKE '%Mala''akaya%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Aaron([^a-zA-Z(]|$)', '\\1Aaron (Aharawan)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Aaron([^a-zA-Z(]|$)' AND text NOT LIKE '%Aharawan%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Joseph(?!\\s*\\(Yaw)([^a-zA-Z(]|$)', '\\1Joseph (Yawasap)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Joseph(?!\\s*\\(Yaw)([^a-zA-Z(]|$)'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Benjamin', 'Benjamin (Banyaman)') WHERE text LIKE '%Benjamin%' AND text NOT LIKE '%Banyaman%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Reuben([^a-zA-Z(]|$)', '\\1Reuben (Rawaban)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Reuben([^a-zA-Z(]|$)' AND text NOT LIKE '%Rawaban%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Simeon([^a-zA-Z(]|$)', '\\1Simeon (Shamayawan)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Simeon([^a-zA-Z(]|$)' AND text NOT LIKE '%Shamayawan%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '\\mLevi\\M', 'Levi (Lawy)', 'g') WHERE text ~ '\\mLevi\\M' AND text NOT LIKE '%Lawy%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Naphtali', 'Naphtali (Naphataly)') WHERE text LIKE '%Naphtali%' AND text NOT LIKE '%Naphataly%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Asher([^a-zA-Z(]|$)', '\\1Asher (Ashar)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Asher([^a-zA-Z(]|$)' AND text NOT LIKE '%Ashar%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Zebulun([^a-zA-Z(]|$)', '\\1Zebulun (Zabalawan)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Zebulun([^a-zA-Z(]|$)' AND text NOT LIKE '%Zabalawan%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Manasseh', 'Manasseh (Manashah)') WHERE text LIKE '%Manasseh%' AND text NOT LIKE '%Manashah%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Hezekiah', 'Hezekiah (Chazaqayah)') WHERE text LIKE '%Hezekiah%' AND text NOT LIKE '%Chazaqayah%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Josiah', 'Josiah (Yashayahaw)') WHERE text LIKE '%Josiah%' AND text NOT LIKE '%Yashayahaw%'"
    );

    await client.query(
      "UPDATE verses SET text = replace(text, 'Jehoshaphat', 'Jehoshaphat (Yahawashapat)') WHERE text LIKE '%Jehoshaphat%' AND text NOT LIKE '%Yahawashapat%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Rehoboam', 'Rehoboam (Rachabam)') WHERE text LIKE '%Rehoboam%' AND text NOT LIKE '%Rachabam%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Jeroboam', 'Jeroboam (Yarabam)') WHERE text LIKE '%Jeroboam%' AND text NOT LIKE '%Yarabam%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Ahab([^a-zA-Z(]|$)', '\\1Ahab (Achab)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Ahab([^a-zA-Z(]|$)' AND text NOT LIKE '%Achab%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Jehoiakim', 'Jehoiakim (Yahawayaqaym)') WHERE text LIKE '%Jehoiakim%' AND text NOT LIKE '%Yahawayaqaym%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Jehoiachin', 'Jehoiachin (Yakanyah)') WHERE text LIKE '%Jehoiachin%' AND text NOT LIKE '%Yakanyah%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Zedekiah', 'Zedekiah (Tsadaqayah)') WHERE text LIKE '%Zedekiah%' AND text NOT LIKE '%Tsadaqayah%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Jehoahaz', 'Jehoahaz (Yahawachaz)') WHERE text LIKE '%Jehoahaz%' AND text NOT LIKE '%Yahawachaz%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Athaliah', 'Athaliah (Athalyah)') WHERE text LIKE '%Athaliah%' AND text NOT LIKE '%Athalyah%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Ahaziah', 'Ahaziah (Achazayah)') WHERE text LIKE '%Ahaziah%' AND text NOT LIKE '%Achazayah%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Amaziah', 'Amaziah (Amatsayah)') WHERE text LIKE '%Amaziah%' AND text NOT LIKE '%Amatsayah%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Uzziah', 'Uzziah (Azayah)') WHERE text LIKE '%Uzziah%' AND text NOT LIKE '%Azayah%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Jehoram', 'Jehoram (Yawram)') WHERE text LIKE '%Jehoram%' AND text NOT LIKE '%Yawram%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Joram', 'Joram (Yawram)') WHERE text LIKE '%Joram%' AND text NOT LIKE '%Yawram%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Jehoash', 'Jehoash (Yawash)') WHERE text LIKE '%Jehoash%' AND text NOT LIKE '%Yawash%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '\\mJoash\\M', 'Joash (Yawash)', 'g') WHERE text ~ '\\mJoash\\M' AND text NOT LIKE '%Yawash%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '\\mJehu\\M', 'Jehu (Yahaw)', 'g') WHERE text ~ '\\mJehu\\M' AND text NOT LIKE '%Yahaw)%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Omri', 'Omri (Amary)') WHERE text LIKE '%Omri%' AND text NOT LIKE '%Amary%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Baasha', 'Baasha (Ba''asha)') WHERE text LIKE '%Baasha%' AND text NOT LIKE '%Ba''asha%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Pekahiah', 'Pekahiah (Paqachayah)') WHERE text LIKE '%Pekahiah%' AND text NOT LIKE '%Paqachayah%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '\\mPekah\\M', 'Pekah (Paqach)', 'g') WHERE text ~ '\\mPekah\\M' AND text NOT LIKE '%Paqach%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Menahem', 'Menahem (Manacham)') WHERE text LIKE '%Menahem%' AND text NOT LIKE '%Manacham%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Hilkiah', 'Hilkiah (Chalaqayah)') WHERE text LIKE '%Hilkiah%' AND text NOT LIKE '%Chalaqayah%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Jehoiada', 'Jehoiada (Yahawayada)') WHERE text LIKE '%Jehoiada%' AND text NOT LIKE '%Yahawayada%'"
    );

    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '\\mJotham\\M', 'Jotham (Yawtham)', 'g') WHERE text ~ '\\mJotham\\M' AND text NOT LIKE '%Yawtham%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '\\mAhaz\\M', 'Ahaz (Achaz)', 'g') WHERE text ~ '\\mAhaz\\M' AND text NOT LIKE '%Achaz)%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '\\mAbijah\\M', 'Abijah (Abayah)', 'g') WHERE text ~ '\\mAbijah\\M' AND text NOT LIKE '%Abayah%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '\\mAbijam\\M', 'Abijam (Abayah)', 'g') WHERE text ~ '\\mAbijam\\M' AND text NOT LIKE '%Abayah%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '\\mZimri\\M', 'Zimri (Zamary)', 'g') WHERE text ~ '\\mZimri\\M' AND text NOT LIKE '%Zamary%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '\\mShallum\\M', 'Shallum (Shalawm)', 'g') WHERE text ~ '\\mShallum\\M' AND text NOT LIKE '%Shalawm%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '\\mHoshea\\M', 'Hoshea (Hawashi''a)', 'g') WHERE text ~ '\\mHoshea\\M' AND text NOT LIKE '%Hawashi''a%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '\\mElah\\M', 'Elah (Alah)', 'g') WHERE text ~ '\\mElah\\M' AND text NOT LIKE '%Alah)%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '\\mAmon\\M', 'Amon (Amawn)', 'g') WHERE text ~ '\\mAmon\\M' AND text NOT LIKE '%Amawn%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '\\mNadab\\M', 'Nadab (Nadab)', 'g') WHERE text ~ '\\mNadab\\M' AND text NOT LIKE '%Nadab (Nadab)%'"
    );
    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '\\mDan\\M', 'Dan (Dan)', 'g') WHERE text ~ '\\mDan\\M' AND text NOT LIKE '%Dan (Dan)%' AND text NOT LIKE '%Danayahla%'"
    );

    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])Esau([^a-zA-Z(]|$)', '\\1Esau (Isha)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])Esau([^a-zA-Z(]|$)' AND text NOT LIKE '%Esau (Isha)%'"
    );
    await client.query(
      "INSERT INTO name_replacements (old_name, new_name) SELECT 'Esau', 'Esau (Isha)' WHERE NOT EXISTS (SELECT 1 FROM name_replacements WHERE old_name = 'Esau')"
    );

    await client.query(
      "UPDATE verses SET text = regexp_replace(text, '(^|[^a-zA-Z])God([^a-zA-Z(]|$)', '\\1God (Ahlahayam)\\2', 'g') WHERE text ~ '(^|[^a-zA-Z])God([^a-zA-Z(]|$)' AND text NOT LIKE '%God (Ahlahayam)%' AND text NOT LIKE '%God (Ahlawah)%' AND text NOT LIKE '%God (Ahla)%'"
    );

    await client.query(
      "UPDATE verses SET text = replace(text, 'God (Ahla (Ahlahayam))', 'God (Ahla)') WHERE text LIKE '%God (Ahla (Ahlahayam))%'"
    );

    await client.query(
      "UPDATE verses SET text = replace(text, 'Ahlahayam (God (Ahlahayam))', 'God (Ahlahayam)') WHERE text LIKE '%Ahlahayam (God (Ahlahayam))%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'Ahlawah (God (Ahlawah))', 'God (Ahlawah)') WHERE text LIKE '%Ahlawah (God (Ahlawah))%'"
    );
    await client.query(
      "UPDATE verses SET text = replace(text, 'God (Ahlahayam) (Ahlahayam)', 'God (Ahlahayam)') WHERE text LIKE '%God (Ahlahayam) (Ahlahayam)%'"
    );

    await client.query("COMMIT");
    console.log("[sacred-names] Replacements applied successfully.");
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("[sacred-names] Error applying replacements:", err);
  }

  try {
    await fixH433Eloah(client);
  } catch (err) {
    console.error("[sacred-names] Error fixing H433 Eloah:", err);
  }

  try {
    await fixLordGodByStrongs(client);
  } catch (err) {
    console.error("[sacred-names] Error fixing Lord/God by Strong's:", err);
  } finally {
    client.release();
  }
}

async function fixLordGodByStrongs(client: any) {
  console.log("[sacred-names] Fixing Lord/God replacements to match Strong's concordance...");

  await client.query("BEGIN");
  try {
    const fixedLordGOD = await client.query(`
      UPDATE verses SET text = replace(text, 'Yahawah YAHAWAH', 'Lord (Ahdawan) Yahawah')
      WHERE text LIKE '%Yahawah YAHAWAH%'
      AND original_text LIKE '%Lord GOD%'
    `);
    console.log(`[sacred-names] Fixed ${fixedLordGOD.rowCount} 'Lord GOD' verses (Yahawah YAHAWAH → Lord (Ahdawan) Yahawah)`);

    const pureAdonai = await client.query(`
      SELECT id, text, original_text FROM verses
      WHERE original_text IS NOT NULL
      AND original_text != ''
      AND original_text NOT LIKE '%LORD%'
      AND original_text NOT LIKE '%Lord GOD%'
      AND original_text ~ '(^|[^A-Z])Lord([^A-Z]|$)'
      AND text LIKE '%Yahawah%'
      AND text NOT LIKE '%Lord (Ahdawan)%'
    `);

    let fixedPureCount = 0;
    for (const row of pureAdonai.rows) {
      const origWords = row.original_text.split(/\s+/);
      let newText = row.text;

      const lordPositions: number[] = [];
      for (let i = 0; i < origWords.length; i++) {
        const clean = origWords[i].replace(/[^a-zA-Z]/g, '');
        if (clean === 'Lord' || clean === 'Lords') {
          lordPositions.push(i);
        }
      }

      if (lordPositions.length > 0) {
        newText = newText.replace(/\bYahawah\b/g, 'Lord (Ahdawan)');
        if (newText !== row.text) {
          await client.query("UPDATE verses SET text = $1 WHERE id = $2", [newText, row.id]);
          fixedPureCount++;
        }
      }
    }
    console.log(`[sacred-names] Fixed ${fixedPureCount} pure Adonai verses (Yahawah → Lord (Ahdawan))`);

    const mixedVerses = await client.query(`
      SELECT id, text, original_text FROM verses
      WHERE original_text IS NOT NULL
      AND original_text != ''
      AND original_text ~ '(^|[^A-Z])Lord([^A-Z]|$)'
      AND original_text LIKE '%LORD%'
      AND original_text NOT LIKE '%Lord GOD%'
      AND text LIKE '%Yahawah%'
    `);

    let fixedMixed = 0;
    for (const row of mixedVerses.rows) {
      const origTokens = row.original_text.split(/\s+/);
      const hasOnlyLord = origTokens.some((t: string) => {
        const clean = t.replace(/[^a-zA-Z]/g, '');
        return clean === 'Lord' || clean === 'Lords';
      });
      const hasLORD = origTokens.some((t: string) => {
        const clean = t.replace(/[^a-zA-Z]/g, '');
        return clean === 'LORD';
      });

      if (hasOnlyLord && hasLORD) {
        const lordCount = origTokens.filter((t: string) => {
          const c = t.replace(/[^a-zA-Z]/g, '');
          return c === 'Lord' || c === 'Lords';
        }).length;
        const LORDCount = origTokens.filter((t: string) => t.replace(/[^a-zA-Z]/g, '') === 'LORD').length;
        const yahawahCount = (row.text.match(/\bYahawah\b/g) || []).length;

        if (yahawahCount > LORDCount) {
          let newText = row.text;
          let replaced = 0;
          newText = newText.replace(/\bYahawah\b/g, (match: string) => {
            replaced++;
            if (replaced > LORDCount) {
              return 'Lord (Ahdawan)';
            }
            return match;
          });

          if (newText !== row.text) {
            await client.query("UPDATE verses SET text = $1 WHERE id = $2", [newText, row.id]);
            fixedMixed++;
          }
        }
      }
    }
    console.log(`[sacred-names] Fixed ${fixedMixed} mixed Lord/LORD verses`);

    const godHostsFix = await client.query(`
      UPDATE verses SET text = replace(text, 'Lord (Ahdawan) of hosts', 'God (Ahlahayam) of hosts')
      WHERE original_text LIKE '%God of hosts%'
      AND text LIKE '%Lord (Ahdawan) of hosts%'
    `);
    if (godHostsFix.rowCount > 0) {
      console.log(`[sacred-names] Fixed ${godHostsFix.rowCount} 'God of hosts' verses`);
    }

    const godOnlyVerses = await client.query(`
      SELECT id, text FROM verses
      WHERE original_text IS NOT NULL AND original_text != ''
      AND original_text ~ '(^|[^a-zA-Z])God([^a-zA-Z]|$)'
      AND original_text NOT LIKE '%GOD%'
      AND original_text NOT LIKE '%LORD%'
      AND text LIKE '%Yahawah%'
      AND text NOT LIKE '%God (Ahlahayam)%'
      AND text NOT LIKE '%God (Ahla)%'
      AND text NOT LIKE '%God (Ahlawah)%'
    `);
    let fixedGodOnly = 0;
    for (const row of godOnlyVerses.rows) {
      const newText = row.text.replace(/\bYahawah\b/g, 'God (Ahlahayam)');
      if (newText !== row.text) {
        await client.query("UPDATE verses SET text = $1 WHERE id = $2", [newText, row.id]);
        fixedGodOnly++;
      }
    }
    if (fixedGodOnly > 0) {
      console.log(`[sacred-names] Fixed ${fixedGodOnly} God-only verses (Yahawah → God (Ahlahayam))`);
    }

    const godLordMixed = await client.query(`
      SELECT id, text, original_text FROM verses
      WHERE original_text IS NOT NULL AND original_text != ''
      AND original_text ~ '(^|[^a-zA-Z])God([^a-zA-Z]|$)'
      AND original_text NOT LIKE '%GOD%'
      AND original_text LIKE '%LORD%'
      AND text LIKE '%Yahawah%'
      AND text NOT LIKE '%God (Ahlahayam)%'
      AND text NOT LIKE '%God (Ahla)%'
      AND text NOT LIKE '%God (Ahlawah)%'
    `);
    let fixedGodLordMixed = 0;
    for (const row of godLordMixed.rows) {
      const origTokens = row.original_text.split(/\s+/);
      const LORDCount = origTokens.filter((t: string) => t.replace(/[^a-zA-Z]/g, '') === 'LORD').length;
      const yahawahCount = (row.text.match(/\bYahawah\b/g) || []).length;
      if (yahawahCount > LORDCount) {
        let newText = row.text;
        let idx = 0;
        newText = newText.replace(/\bYahawah\b/g, () => {
          idx++;
          return idx > LORDCount ? 'God (Ahlahayam)' : 'Yahawah';
        });
        if (newText !== row.text) {
          await client.query("UPDATE verses SET text = $1 WHERE id = $2", [newText, row.id]);
          fixedGodLordMixed++;
        }
      }
    }
    if (fixedGodLordMixed > 0) {
      console.log(`[sacred-names] Fixed ${fixedGodLordMixed} mixed God+LORD verses`);
    }

    const positionSwapped = await client.query(`
      SELECT id, text, original_text FROM verses
      WHERE original_text IS NOT NULL AND original_text != ''
      AND original_text ~ '(^|[^a-zA-Z])God([^a-zA-Z]|$)'
      AND (original_text LIKE '%LORD%' OR original_text LIKE '%GOD%')
      AND text LIKE '%Yahawah%'
    `);
    let fixedSwapped = 0;
    for (const row of positionSwapped.rows) {
      const origDivine: string[] = [];
      const origRegex = /\b(GOD|LORD|God|Gods|Lord)\b/g;
      let mt;
      while ((mt = origRegex.exec(row.original_text)) !== null) {
        const w = mt[0];
        if (w === 'LORD' || w === 'GOD') origDivine.push('YHWH');
        else if (w === 'God' || w === 'Gods') origDivine.push('ELOHIM');
        else origDivine.push('ADONAI');
      }
      if (origDivine.length < 2) continue;

      const curRegex = /(Yahawah|God \(Ahlahayam\)|God \(Ahla\)|God \(Ahlawah\)|Lord \(Ahdawan\))/g;
      const curDivine: Array<{index: number; length: number; value: string; type: string}> = [];
      while ((mt = curRegex.exec(row.text)) !== null) {
        curDivine.push({ index: mt.index, length: mt[0].length, value: mt[0],
          type: mt[0] === 'Yahawah' ? 'YHWH' : mt[0].startsWith('God') ? 'ELOHIM' : 'ADONAI'
        });
      }
      if (curDivine.length !== origDivine.length) continue;

      let needsFix = false;
      for (let i = 0; i < origDivine.length; i++) {
        if (origDivine[i] !== curDivine[i].type) { needsFix = true; break; }
      }
      if (!needsFix) continue;

      let newText = row.text;
      for (let i = curDivine.length - 1; i >= 0; i--) {
        let replacement: string;
        if (origDivine[i] === 'YHWH') replacement = 'Yahawah';
        else if (origDivine[i] === 'ELOHIM') {
          replacement = (curDivine[i].value === 'God (Ahla)' || curDivine[i].value === 'God (Ahlawah)')
            ? curDivine[i].value : 'God (Ahlahayam)';
        } else replacement = 'Lord (Ahdawan)';

        if (curDivine[i].value !== replacement) {
          newText = newText.substring(0, curDivine[i].index) + replacement + newText.substring(curDivine[i].index + curDivine[i].length);
        }
      }
      if (newText !== row.text) {
        await client.query("UPDATE verses SET text = $1 WHERE id = $2", [newText, row.id]);
        fixedSwapped++;
      }
    }
    if (fixedSwapped > 0) {
      console.log(`[sacred-names] Fixed ${fixedSwapped} position-swapped divine name verses`);
    }

    await client.query("COMMIT");
    console.log("[sacred-names] Lord/God Strong's fixes applied successfully.");
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("[sacred-names] Error in fixLordGodByStrongs:", err);
    throw err;
  }
}
