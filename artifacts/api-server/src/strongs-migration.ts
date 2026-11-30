import { pool } from "./db";
import { readFileSync, existsSync } from "fs";
import { join } from "path";

const KJV_STRONGS_SOURCE = {
  name: "CrossWire KJV 1769 with Strong's Numbers and Morphology",
  version: "git-d490be7e34762deb2c76cb2c1306d4808e27890d",
  url: "https://gitlab.com/crosswire-bible-society/kjv/-/raw/d490be7e34762deb2c76cb2c1306d4808e27890d/kjv.osis.xml",
};
const EXPECTED_TAGGED_VERSE_COUNT = 31_102;

const OSIS_BOOK_NAMES: Record<string, string> = {
  Gen: "Genesis", Exod: "Exodus", Lev: "Leviticus", Num: "Numbers", Deut: "Deuteronomy",
  Josh: "Joshua", Judg: "Judges", Ruth: "Ruth", "1Sam": "1 Samuel", "2Sam": "2 Samuel",
  "1Kgs": "1 Kings", "2Kgs": "2 Kings", "1Chr": "1 Chronicles", "2Chr": "2 Chronicles",
  Ezra: "Ezra", Neh: "Nehemiah", Esth: "Esther", Job: "Job", Ps: "Psalms",
  Prov: "Proverbs", Eccl: "Ecclesiastes", Song: "Solomon's Song", Isa: "Isaiah",
  Jer: "Jeremiah", Lam: "Lamentations", Ezek: "Ezekiel", Dan: "Daniel", Hos: "Hosea",
  Joel: "Joel", Amos: "Amos", Obad: "Obadiah", Jonah: "Jonah", Mic: "Micah",
  Nah: "Nahum", Hab: "Habakkuk", Zeph: "Zephaniah", Hag: "Haggai", Zech: "Zechariah",
  Mal: "Malachi", Matt: "Matthew", Mark: "Mark", Luke: "Luke", John: "John", Acts: "Acts",
  Rom: "Romans", "1Cor": "1 Corinthians", "2Cor": "2 Corinthians", Gal: "Galatians",
  Eph: "Ephesians", Phil: "Philippians", Col: "Colossians", "1Thess": "1 Thessalonians",
  "2Thess": "2 Thessalonians", "1Tim": "1 Timothy", "2Tim": "2 Timothy", Titus: "Titus",
  Phlm: "Philemon", Heb: "Hebrews", Jas: "James", "1Pet": "1 Peter", "2Pet": "2 Peter",
  "1John": "1 John", "2John": "2 John", "3John": "3 John", Jude: "Jude", Rev: "Revelation",
};

type SourceToken = {
  surface: string;
  strongsNumbers: string[];
  originalWords: string[];
  morphology: string[];
};

function decodeXml(value: string): string {
  return value
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, decimal) => String.fromCodePoint(parseInt(decimal, 10)))
    .replace(/&quot;/g, "\"")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function plainText(xml: string): string {
  return decodeXml(xml.replace(/<note\b[\s\S]*?<\/note>/gi, " ").replace(/<[^>]+>/g, " "))
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function getAttribute(attributes: string, name: string): string {
  const match = attributes.match(new RegExp(`\\b${name}="([^"]*)"`));
  return match ? decodeXml(match[1]) : "";
}

export function parseKjvStrongsOsis(xml: string): Array<{
  osisBook: string;
  chapter: number;
  verse: number;
  sourceText: string;
  tokens: SourceToken[];
}> {
  const rows: Array<{
    osisBook: string;
    chapter: number;
    verse: number;
    sourceText: string;
    tokens: SourceToken[];
  }> = [];
  const versePattern = /<verse\s+osisID="([A-Za-z0-9]+)\.(\d+)\.(\d+)"[^>]*\/>([\s\S]*?)<verse\s+eID="\1\.\2\.\3"\s*\/>/g;
  let verseMatch: RegExpExecArray | null;

  while ((verseMatch = versePattern.exec(xml)) !== null) {
    const body = verseMatch[4];
    const tokens: SourceToken[] = [];
    const wordPattern = /<w\b([^>]*)>([\s\S]*?)<\/w>/g;
    let wordMatch: RegExpExecArray | null;
    while ((wordMatch = wordPattern.exec(body)) !== null) {
      const lemma = getAttribute(wordMatch[1], "lemma");
      const strongsNumbers = Array.from(new Set(
        Array.from(lemma.matchAll(/\bstrong:([HG]0*\d+)\b/g)).map((match) => {
          const prefix = match[1][0];
          return `${prefix}${parseInt(match[1].slice(1), 10)}`;
        }),
      ));
      if (strongsNumbers.length === 0) continue;
      const originalWords = Array.from(getAttribute(wordMatch[1], "lemma").matchAll(/\blemma\.(?:TR|WLC):([^\s"]+)/g))
        .map((match) => match[1]);
      const morphology = getAttribute(wordMatch[1], "morph").split(/\s+/).filter(Boolean);
      const surface = plainText(wordMatch[2]);
      if (!surface) continue;
      tokens.push({ surface, strongsNumbers, originalWords, morphology });
    }
    if (tokens.length === 0) continue;
    rows.push({
      osisBook: verseMatch[1],
      chapter: Number(verseMatch[2]),
      verse: Number(verseMatch[3]),
      sourceText: plainText(body),
      tokens,
    });
  }
  return rows;
}

async function ensureStrongsSchema(client: any): Promise<void> {
  await client.query(`
    ALTER TABLE strongs ADD COLUMN IF NOT EXISTS language text;
    ALTER TABLE strongs ADD COLUMN IF NOT EXISTS definition_source text;
    ALTER TABLE strongs ADD COLUMN IF NOT EXISTS definition_source_version text;
    ALTER TABLE strongs ADD COLUMN IF NOT EXISTS definition_source_url text;
    CREATE TABLE IF NOT EXISTS verse_strongs (
      id serial PRIMARY KEY,
      book_id integer NOT NULL,
      chapter integer NOT NULL,
      verse integer NOT NULL,
      source_text text NOT NULL,
      tokens jsonb NOT NULL,
      strongs_numbers text[] NOT NULL DEFAULT '{}',
      source_name text NOT NULL,
      source_version text NOT NULL,
      source_url text NOT NULL
    );
    CREATE UNIQUE INDEX IF NOT EXISTS verse_strongs_reference_unique
      ON verse_strongs (book_id, chapter, verse);
    CREATE INDEX IF NOT EXISTS verse_strongs_chapter_idx
      ON verse_strongs (book_id, chapter);
    ALTER TABLE verse_strongs
      ADD COLUMN IF NOT EXISTS strongs_numbers text[] NOT NULL DEFAULT '{}';
    UPDATE verse_strongs vs
       SET strongs_numbers = ARRAY(
         SELECT DISTINCT number
           FROM jsonb_array_elements(vs.tokens) token,
                jsonb_array_elements_text(token->'strongsNumbers') number
       )
     WHERE cardinality(strongs_numbers) = 0;
    CREATE INDEX IF NOT EXISTS verse_strongs_numbers_gin_idx
      ON verse_strongs USING GIN (strongs_numbers);
  `);
}

async function setLexiconProvenance(client: any): Promise<void> {
  await client.query(`
    UPDATE strongs
       SET language = CASE
         WHEN strongs_number LIKE 'G%' THEN 'Greek'
         WHEN definition ILIKE '%(Aramaic)%' OR definition ILIKE '%(Chaldee)%' THEN 'Aramaic'
         ELSE 'Hebrew'
       END,
       definition_source = CASE
         WHEN strongs_number LIKE 'G%' THEN 'Strong''s Greek Dictionary (morphgnt XML)'
         ELSE 'Strong''s Hebrew Dictionary (OpenScriptures HebrewLexicon)'
       END,
       definition_source_version = CASE
         WHEN strongs_number LIKE 'G%' THEN 'dd6758b82f46b620804a8ea677d715844679eea1'
         ELSE '21c9add13bc727d3a951361778e97e3ff7afd1ce'
       END,
       definition_source_url = CASE
         WHEN strongs_number LIKE 'G%' THEN 'https://github.com/morphgnt/strongs-dictionary-xml'
         ELSE 'https://github.com/openscriptures/HebrewLexicon'
       END,
       gesenius_definition = NULL,
       greek_lexicon_definition = NULL
  `);
  await client.query(`
    ALTER TABLE strongs ALTER COLUMN language SET DEFAULT 'Hebrew';
    ALTER TABLE strongs ALTER COLUMN language SET NOT NULL;
    ALTER TABLE strongs ALTER COLUMN definition_source SET DEFAULT 'Strong''s Exhaustive Concordance';
    ALTER TABLE strongs ALTER COLUMN definition_source SET NOT NULL;
    ALTER TABLE strongs ALTER COLUMN definition_source_version SET DEFAULT 'bundled-v1';
    ALTER TABLE strongs ALTER COLUMN definition_source_version SET NOT NULL;
  `);
}

async function seedVerseStrongsIfNeeded(client: any): Promise<void> {
  const countResult = await client.query(
    `SELECT COUNT(*)::int AS count,
            COUNT(*) FILTER (WHERE source_version = $1)::int AS current,
            COUNT(*) FILTER (WHERE cardinality(strongs_numbers) = 0)::int AS missing_index
       FROM verse_strongs`,
    [KJV_STRONGS_SOURCE.version],
  );
  const installed = countResult.rows[0];
  const consistencyResult = await client.query(`
    SELECT COUNT(*)::int AS mismatched
      FROM verse_strongs vs
     WHERE NOT (
       vs.strongs_numbers @> ARRAY(
         SELECT DISTINCT number
           FROM jsonb_array_elements(vs.tokens) token,
                jsonb_array_elements_text(token->'strongsNumbers') number
       )
       AND vs.strongs_numbers <@ ARRAY(
         SELECT DISTINCT number
           FROM jsonb_array_elements(vs.tokens) token,
                jsonb_array_elements_text(token->'strongsNumbers') number
       )
     )
  `);
  if (
    Number(installed?.count || 0) === EXPECTED_TAGGED_VERSE_COUNT
    && Number(installed?.current || 0) === Number(installed?.count || 0)
    && Number(installed?.missing_index || 0) === 0
    && Number(consistencyResult.rows[0]?.mismatched || 0) === 0
  ) {
    return;
  }

  console.log(`[strongs] Downloading pinned verse tags from ${KJV_STRONGS_SOURCE.name}...`);
  const response = await fetch(KJV_STRONGS_SOURCE.url);
  if (!response.ok) {
    throw new Error(`Strong's source download failed with HTTP ${response.status}`);
  }
  const xml = await response.text();
  const parsed = parseKjvStrongsOsis(xml);
  if (parsed.length !== EXPECTED_TAGGED_VERSE_COUNT) {
    throw new Error(`Strong's source validation failed: expected ${EXPECTED_TAGGED_VERSE_COUNT} tagged verses, got ${parsed.length}`);
  }

  const bookRows = await client.query("SELECT id, name FROM books");
  const idsByName = new Map<string, number>(
    bookRows.rows.map((row: any) => [String(row.name).split(" (")[0], Number(row.id)]),
  );
  const rows = parsed.flatMap((row) => {
    const bookName = OSIS_BOOK_NAMES[row.osisBook];
    const bookId = bookName ? idsByName.get(bookName) : undefined;
    return bookId ? [{ ...row, bookId }] : [];
  });
  if (rows.length !== EXPECTED_TAGGED_VERSE_COUNT) {
    throw new Error(`Strong's book mapping failed: expected ${EXPECTED_TAGGED_VERSE_COUNT} mapped verses, got ${rows.length}`);
  }

  const luke = rows.find((row) => row.bookId === idsByName.get("Luke") && row.chapter === 2 && row.verse === 31);
  const lukeAll = luke?.tokens.find((token) => token.surface.toLowerCase().includes("all"));
  if (!lukeAll?.strongsNumbers.includes("G3956")) {
    throw new Error("Strong's source validation failed: Luke 2:31 “all” is not tagged G3956");
  }

  await client.query("BEGIN");
  try {
    await client.query("DELETE FROM verse_strongs");
    const BATCH_SIZE = 100;
    for (let offset = 0; offset < rows.length; offset += BATCH_SIZE) {
      const batch = rows.slice(offset, offset + BATCH_SIZE);
      const placeholders = batch.map((_: any, index: number) => {
        const base = index * 10;
        return `($${base + 1},$${base + 2},$${base + 3},$${base + 4},$${base + 5}::jsonb,$${base + 6},$${base + 7},$${base + 8},$${base + 9},$${base + 10})`;
      }).join(",");
      await client.query(
        `INSERT INTO verse_strongs
          (book_id, chapter, verse, source_text, tokens, strongs_numbers, source_name, source_version, source_url, id)
         VALUES ${placeholders}`,
        batch.flatMap((row: any, index: number) => [
          row.bookId,
          row.chapter,
          row.verse,
          row.sourceText,
          JSON.stringify(row.tokens),
          Array.from(new Set(row.tokens.flatMap((token: SourceToken) => token.strongsNumbers))),
          KJV_STRONGS_SOURCE.name,
          KJV_STRONGS_SOURCE.version,
          KJV_STRONGS_SOURCE.url,
          offset + index + 1,
        ]),
      );
    }
    await client.query(
      "SELECT setval(pg_get_serial_sequence('verse_strongs','id'), COALESCE(MAX(id), 1), true) FROM verse_strongs",
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }
  console.log(`[strongs] Imported ${rows.length} authoritative verse-level Strong's records`);
}

export async function enrichStrongsIfNeeded() {
  const client = await pool.connect();
  try {
    await ensureStrongsSchema(client);
    const check = await client.query(
      "SELECT COUNT(*) as total, COUNT(gloss) as with_gloss FROM strongs"
    );
    let total = parseInt(check.rows[0].total, 10);
    const withGloss = parseInt(check.rows[0].with_gloss, 10);

    if (total === 0) {
      const dataPath = join(process.cwd(), "scripts", "data", "strongs.json");
      if (!existsSync(dataPath)) {
        console.log("[strongs] No Strong's data available in this environment, skipping.");
        return;
      }
      console.log("[strongs] Seeding Strong's concordance from bundled data...");
      const entries = JSON.parse(readFileSync(dataPath, "utf8"));

      const BATCH = 200;
      let inserted = 0;
      for (let i = 0; i < entries.length; i += BATCH) {
        const batch = entries.slice(i, i + BATCH);
        const placeholders = batch.map((_: any, j: number) =>
          `($${j * 3 + 1}, $${j * 3 + 2}, $${j * 3 + 3})`
        ).join(",");
        await client.query(
          `INSERT INTO strongs (strongs_number, original_word, definition)
           VALUES ${placeholders}
           ON CONFLICT (strongs_number) DO UPDATE
             SET original_word = EXCLUDED.original_word,
                 definition = EXCLUDED.definition`,
          batch.flatMap((e: any) => [e.strongsNumber, e.originalWord, e.definition])
        );
        inserted += batch.length;
      }
      console.log(`[strongs] Seeded ${inserted} entries`);
      total = inserted;
    }

    await setLexiconProvenance(client);
    await seedVerseStrongsIfNeeded(client);

    if (withGloss < total * 0.9) {
      console.log("[strongs] Strong's enrichment incomplete — will be handled at next build/deploy.");
    }
  } catch (err) {
    console.error("[strongs] Error:", err);
  } finally {
    client.release();
  }
}
