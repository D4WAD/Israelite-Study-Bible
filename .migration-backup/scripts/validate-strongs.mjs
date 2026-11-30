import pg from "pg";

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

function assertValid(condition, message) {
  if (!condition) throw new Error(message);
}

async function scalar(query, params = []) {
  const result = await pool.query(query, params);
  return Number(Object.values(result.rows[0] || {})[0] || 0);
}

async function main() {
  const totalEntries = await scalar("SELECT COUNT(*) FROM strongs");
  const taggedVerses = await scalar("SELECT COUNT(*) FROM verse_strongs");
  const missingMetadata = await scalar(`
    SELECT COUNT(*) FROM strongs
     WHERE language NOT IN ('Hebrew', 'Aramaic', 'Greek')
        OR definition_source IS NULL
        OR definition_source_version IS NULL
  `);
  const badPrefixes = await scalar(`
    SELECT COUNT(*) FROM strongs
     WHERE (strongs_number LIKE 'G%' AND language <> 'Greek')
        OR (strongs_number LIKE 'H%' AND language = 'Greek')
  `);
  const danglingNumbers = await scalar(`
    SELECT COUNT(*)
      FROM verse_strongs vs
      CROSS JOIN LATERAL jsonb_array_elements(vs.tokens) token
      CROSS JOIN LATERAL jsonb_array_elements_text(token->'strongsNumbers') number
      LEFT JOIN strongs s ON s.strongs_number = number
     WHERE s.id IS NULL
  `);
  const generatedLexicons = await scalar(`
    SELECT COUNT(*) FROM strongs
     WHERE gesenius_definition IS NOT NULL OR greek_lexicon_definition IS NOT NULL
  `);
  const unindexedVerses = await scalar(`
    SELECT COUNT(*) FROM verse_strongs WHERE cardinality(strongs_numbers) = 0
  `);
  const inconsistentIndexRows = await scalar(`
    SELECT COUNT(*)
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
  const attestationIndex = await scalar(`
    SELECT COUNT(*) FROM pg_indexes
     WHERE tablename = 'verse_strongs'
       AND indexname = 'verse_strongs_numbers_gin_idx'
  `);
  const lukeAll = await scalar(`
    SELECT COUNT(*)
      FROM verse_strongs vs
      CROSS JOIN LATERAL jsonb_array_elements(vs.tokens) token
     WHERE vs.book_id = 41 AND vs.chapter = 2 AND vs.verse = 31
       AND token->>'surface' = 'of all'
       AND token->'strongsNumbers' ? 'G3956'
       AND NOT (token->'strongsNumbers' ? 'G1722')
  `);
  const genesisGod = await scalar(`
    SELECT COUNT(*)
      FROM verse_strongs vs
      CROSS JOIN LATERAL jsonb_array_elements(vs.tokens) token
     WHERE vs.book_id = 1 AND vs.chapter = 1 AND vs.verse = 1
       AND token->>'surface' = 'God'
       AND token->'strongsNumbers' ? 'H430'
  `);
  const danielAramaic = await scalar(`
    SELECT COUNT(*)
      FROM verse_strongs vs
      CROSS JOIN LATERAL jsonb_array_elements(vs.tokens) token
      CROSS JOIN LATERAL jsonb_array_elements_text(token->'strongsNumbers') number
      JOIN strongs s ON s.strongs_number = number
     WHERE vs.book_id = 26 AND vs.chapter = 2 AND s.language = 'Aramaic'
  `);

  assertValid(totalEntries === 14_197, `Expected 14,197 Strong's entries, got ${totalEntries}`);
  assertValid(taggedVerses === 31_102, `Expected exactly 31,102 tagged verses, got ${taggedVerses}`);
  assertValid(missingMetadata === 0, `${missingMetadata} entries lack valid language/source metadata`);
  assertValid(badPrefixes === 0, `${badPrefixes} entries have inconsistent language prefixes`);
  assertValid(danglingNumbers === 0, `${danglingNumbers} verse tags reference missing Strong's entries`);
  assertValid(generatedLexicons === 0, `${generatedLexicons} AI-generated lexicon entries remain`);
  assertValid(unindexedVerses === 0, `${unindexedVerses} tagged verses lack indexed Strong's numbers`);
  assertValid(inconsistentIndexRows === 0, `${inconsistentIndexRows} indexed Strong's arrays disagree with token JSON`);
  assertValid(attestationIndex === 1, "The Strong's attestation GIN index is missing");
  assertValid(lukeAll === 1, "Luke 2:31 “of all” is not mapped exclusively to G3956");
  assertValid(genesisGod === 1, "Genesis 1:1 “God” is not mapped to H430");
  assertValid(danielAramaic > 0, "Daniel 2 has no explicitly classified Aramaic attestations");

  console.log(`Validated ${totalEntries} entries and ${taggedVerses} verse-level Strong's records.`);
}

try {
  await main();
} finally {
  await pool.end();
}