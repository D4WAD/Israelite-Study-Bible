import { pool } from "./db";

export async function applySacredNameReplacements() {
  const client = await pool.connect();
  try {
    const check = await client.query(
      "SELECT COUNT(*) as cnt FROM verses WHERE text LIKE '%the LORD%' OR (text LIKE '%Jesus%' AND book_id IN (SELECT id FROM books WHERE testament IN ('NT','Apocrypha'))) OR (text LIKE '%Israel%' AND text NOT LIKE '%Yasharahla%') OR (text LIKE '%Judah%' AND text NOT LIKE '%Yahawadah%') OR (text LIKE '%Judea%' AND text NOT LIKE '%Yahawadah%') OR (text LIKE '%Ephraim%' AND text NOT LIKE '%Ahparyam%') OR (text LIKE '%God%' AND text NOT LIKE '%Yahawah%' AND book_id IN (SELECT id FROM books WHERE testament IN ('NT','Apocrypha'))) OR (text LIKE '%David%' AND text NOT LIKE '%Dawad%') OR (text LIKE '%Jacob%' AND text NOT LIKE '%Yaiqab%')"
    );
    const remaining = parseInt(check.rows[0].cnt, 10);
    if (remaining === 0) {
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
      "UPDATE verses SET text = replace(text, 'the LORD God', 'Yahawah ahlahayam') WHERE book_id = ANY($1) AND text LIKE '%the LORD God%'",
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
      "UPDATE verses SET text = replace(text, 'God', 'Yahawah') WHERE book_id = ANY($1) AND text LIKE '%God%'",
      [otBookIds]
    );

    await client.query(
      "UPDATE verses SET text = replace(text, 'Yahawah', 'Ahlahayam') WHERE book_id = 1 AND chapter = 1 AND text LIKE '%Yahawah%'"
    );

    await client.query("UPDATE verses SET text = replace(text, 'the Yahawah', 'Yahawah') WHERE text LIKE '%the Yahawah%'");
    await client.query("UPDATE verses SET text = replace(text, 'Yahawah Yahawah', 'Yahawah God') WHERE text LIKE '%Yahawah Yahawah%'");

    await client.query("UPDATE verses SET text = replace(text, 'Yahawah thy Yahawah', 'Yahawah thy God') WHERE text LIKE '%Yahawah thy Yahawah%'");
    await client.query("UPDATE verses SET text = replace(text, 'Yahawah your Yahawah', 'Yahawah your God') WHERE text LIKE '%Yahawah your Yahawah%'");
    await client.query("UPDATE verses SET text = replace(text, 'Yahawah my Yahawah', 'Yahawah my God') WHERE text LIKE '%Yahawah my Yahawah%'");
    await client.query("UPDATE verses SET text = replace(text, 'Yahawah our Yahawah', 'Yahawah our God') WHERE text LIKE '%Yahawah our Yahawah%'");
    await client.query("UPDATE verses SET text = replace(text, 'Yahawah his Yahawah', 'Yahawah his God') WHERE text LIKE '%Yahawah his Yahawah%'");
    await client.query("UPDATE verses SET text = replace(text, 'Yahawah their Yahawah', 'Yahawah their God') WHERE text LIKE '%Yahawah their Yahawah%'");

    const descriptorFixes = [
      ["is a Yahawah", "is a God"],
      ["no Yahawah", "no God"],
      ["other Yahawah", "other God"],
      ["true Yahawah", "true God"],
      ["living Yahawah", "living God"],
      ["great Yahawah", "great God"],
      ["mighty Yahawah", "mighty God"],
      ["jealous Yahawah", "jealous God"],
      ["merciful Yahawah", "merciful God"],
      ["gracious Yahawah", "gracious God"],
      ["faithful Yahawah", "faithful God"],
      ["holy Yahawah", "holy God"],
      ["one Yahawah", "one God"],
      ["a Yahawah of", "a God of"],
    ];
    for (const [old, nw] of descriptorFixes) {
      await client.query(`UPDATE verses SET text = replace(text, '${old}', '${nw}') WHERE text LIKE '%${old}%'`);
    }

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
      "UPDATE verses SET text = replace(text, 'God', 'Yahawah') WHERE book_id = ANY($1) AND text LIKE '%God%'",
      [ntApoIds]
    );

    await client.query("UPDATE verses SET text = replace(text, 'the Yahawah', 'Yahawah') WHERE book_id = ANY($1) AND text LIKE '%the Yahawah%'", [ntApoIds]);
    await client.query("UPDATE verses SET text = replace(text, 'Yahawah Yahawah', 'Yahawah God') WHERE book_id = ANY($1) AND text LIKE '%Yahawah Yahawah%'", [ntApoIds]);
    await client.query("UPDATE verses SET text = replace(text, 'Yahawah thy Yahawah', 'Yahawah thy God') WHERE book_id = ANY($1) AND text LIKE '%Yahawah thy Yahawah%'", [ntApoIds]);
    await client.query("UPDATE verses SET text = replace(text, 'Yahawah your Yahawah', 'Yahawah your God') WHERE book_id = ANY($1) AND text LIKE '%Yahawah your Yahawah%'", [ntApoIds]);
    await client.query("UPDATE verses SET text = replace(text, 'Yahawah my Yahawah', 'Yahawah my God') WHERE book_id = ANY($1) AND text LIKE '%Yahawah my Yahawah%'", [ntApoIds]);
    await client.query("UPDATE verses SET text = replace(text, 'Yahawah our Yahawah', 'Yahawah our God') WHERE book_id = ANY($1) AND text LIKE '%Yahawah our Yahawah%'", [ntApoIds]);
    await client.query("UPDATE verses SET text = replace(text, 'Yahawah his Yahawah', 'Yahawah his God') WHERE book_id = ANY($1) AND text LIKE '%Yahawah his Yahawah%'", [ntApoIds]);
    await client.query("UPDATE verses SET text = replace(text, 'Yahawah their Yahawah', 'Yahawah their God') WHERE book_id = ANY($1) AND text LIKE '%Yahawah their Yahawah%'", [ntApoIds]);

    for (const [old, nw] of descriptorFixes) {
      await client.query(`UPDATE verses SET text = replace(text, '${old}', '${nw}') WHERE book_id = ANY($1) AND text LIKE '%${old}%'`, [ntApoIds]);
    }

    await client.query(
      "UPDATE verses SET text = replace(text, 'Joshua', 'Joshua(Yahawashi)') WHERE text LIKE '%Joshua%' AND text NOT LIKE '%Joshua(Yahawashi)%'"
    );

    await client.query(
      "UPDATE verses SET text = replace(text, 'Ezra', 'Ezra(Izara)') WHERE text LIKE '%Ezra%' AND text NOT LIKE '%Ezra(Izara)%'"
    );

    await client.query(
      "UPDATE verses SET text = replace(text, 'Nehemiah', 'Nehemiah(Nachamayah)') WHERE text LIKE '%Nehemiah%' AND text NOT LIKE '%Nehemiah(Nachamayah)%'"
    );

    await client.query(
      "UPDATE verses SET text = replace(text, 'Esther', 'Esther(Asathar)') WHERE text LIKE '%Esther%' AND text NOT LIKE '%Esther(Asathar)%'"
    );

    await client.query(
      "UPDATE verses SET text = replace(text, 'Job', 'Job(Ayawab)') WHERE text LIKE '%Job%' AND text NOT LIKE '%Job(Ayawab)%'"
    );

    await client.query(
      "UPDATE verses SET text = replace(text, 'David', 'David(Dawad)') WHERE text LIKE '%David%' AND text NOT LIKE '%David(Dawad)%'"
    );

    await client.query(
      "UPDATE verses SET text = replace(text, 'Psalm', 'Psalm(Zamayar)') WHERE text LIKE '%Psalm%' AND text NOT LIKE '%Psalm(Zamayar)%'"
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
      "UPDATE verses SET text = replace(text, 'Judah', 'Judah(Yahawadah)') WHERE text LIKE '%Judah%' AND text NOT LIKE '%Yahawadah%'"
    );

    await client.query(
      "UPDATE verses SET text = replace(text, 'Judea', 'Judah(Yahawadah)') WHERE text LIKE '%Judea%' AND text NOT LIKE '%Judah(Yahawadah)%'"
    );

    await client.query(
      "UPDATE verses SET text = replace(text, 'Ephraim', 'Ephraim(Ahparyam)') WHERE text LIKE '%Ephraim%' AND text NOT LIKE '%Ahparyam%'"
    );

    await client.query(
      "UPDATE verses SET text = replace(text, 'Jacob', 'Jacob(Yaiqab)') WHERE text LIKE '%Jacob%' AND text NOT LIKE '%Yaiqab%'"
    );

    await client.query("COMMIT");
    console.log("[sacred-names] Replacements applied successfully.");
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("[sacred-names] Error applying replacements:", err);
  } finally {
    client.release();
  }
}
