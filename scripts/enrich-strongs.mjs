/**
 * enrich-strongs.mjs
 *
 * Downloads the OpenScriptures Hebrew Lexicon (Gesenius-derived) and the
 * morphgnt Strong's Greek Dictionary, parses them, and enriches the strongs
 * table with: gloss, part_of_speech, pronunciation, etymology.
 *
 * Run:  node scripts/enrich-strongs.mjs
 */

import pg from "pg";

const HEBREW_URL =
  "https://raw.githubusercontent.com/openscriptures/HebrewLexicon/master/HebrewStrong.xml";
const GREEK_URL =
  "https://raw.githubusercontent.com/morphgnt/strongs-dictionary-xml/master/strongsgreek.xml";

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// ── helpers ────────────────────────────────────────────────────────────────

/** Remove XML/HTML tags, collapse whitespace */
function stripTags(str) {
  if (!str) return "";
  return str.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

/** Get attribute value from an XML open-tag string */
function attr(tag, name) {
  const m = tag.match(new RegExp(`${name}=["']([^"']*)["']`));
  return m ? m[1] : null;
}

/** Extract text content of the first matching element */
function innerText(xml, tag) {
  const m = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`));
  return m ? stripTags(m[1]) : null;
}

async function fetchText(url) {
  console.log(`Fetching ${url} …`);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.text();
}

// ── part-of-speech expansion ──────────────────────────────────────────────

function expandPos(code) {
  if (!code) return null;
  const map = {
    "n-m": "noun (masculine)",
    "n-f": "noun (feminine)",
    "n-c": "noun (common)",
    "n-pr": "proper noun",
    "n-pr-m": "proper noun (masculine)",
    "n-pr-f": "proper noun (feminine)",
    "n-pr-loc": "proper noun (place)",
    "n-pr-gent": "proper noun (people)",
    v: "verb",
    adj: "adjective",
    adv: "adverb",
    prep: "preposition",
    conj: "conjunction",
    pron: "pronoun",
    art: "article",
    inj: "interjection",
    part: "particle",
    num: "numeral",
    prtcl: "particle",
    "pron-dem": "demonstrative pronoun",
    "pron-int": "interrogative pronoun",
    "pron-indef": "indefinite pronoun",
  };
  return map[code] ?? code;
}

// ── Hebrew (OpenScriptures / Gesenius) ────────────────────────────────────

async function enrichHebrew() {
  const xml = await fetchText(HEBREW_URL);

  // Split into individual <entry> blocks using regex
  const entryRe = /<entry\s[^>]*id="(H\d+)"[^>]*>([\s\S]*?)<\/entry>/g;
  let match;
  let updated = 0;

  const rows = [];

  while ((match = entryRe.exec(xml)) !== null) {
    const id = match[1];
    const body = match[2];

    // <w> attributes: pos, pron
    const wTagMatch = body.match(/<w\s([^>]*)>/);
    const wTag = wTagMatch ? wTagMatch[1] : "";
    const pos = expandPos(attr(wTag, "pos"));
    const pron = attr(wTag, "pron");

    // <source> = etymology
    const etymology = innerText(body, "source");

    // <meaning> — strip tags but KEEP <def> inner text (stripTags does this)
    const gloss = innerText(body, "meaning");

    rows.push([id, gloss, pos, pron, etymology]);
  }

  console.log(`Parsed ${rows.length} Hebrew entries`);

  // Batch update
  for (const [id, gloss, pos, pron, etymology] of rows) {
    await pool.query(
      `UPDATE strongs
          SET gloss          = COALESCE($2, gloss),
              part_of_speech = COALESCE($3, part_of_speech),
              pronunciation  = COALESCE($4, pronunciation),
              etymology      = COALESCE($5, etymology)
        WHERE strongs_number = $1`,
      [id, gloss || null, pos || null, pron || null, etymology || null]
    );
    updated++;
  }

  console.log(`Hebrew: updated=${updated}`);
}

// ── Greek (morphgnt) ──────────────────────────────────────────────────────

async function enrichGreek() {
  const xml = await fetchText(GREEK_URL);

  // Entries use zero-padded 5-digit strongs numbers: strongs="00026"
  const entryRe = /<entry\s+strongs="(\d+)">([\s\S]*?)<\/entry>/g;
  let match;
  const rows = [];

  while ((match = entryRe.exec(xml)) !== null) {
    const num = parseInt(match[1], 10);
    const id = `G${num}`;
    const body = match[2];

    // <greek> translit attribute
    const greekTagMatch = body.match(/<greek\s([^>]*)\/?>/);
    const greekTag = greekTagMatch ? greekTagMatch[1] : "";
    // pronunciation from <pronunciation strongs="..."/>
    const pronTagMatch = body.match(/<pronunciation\s+strongs="([^"]+)"/);
    const pron = pronTagMatch ? pronTagMatch[1] : null;

    // <strongs_def> = primary definition / gloss
    const gloss = innerText(body, "strongs_def");

    // <strongs_derivation> = etymology
    const etymology = innerText(body, "strongs_derivation");

    rows.push([id, gloss, pron, etymology]);
  }

  console.log(`Parsed ${rows.length} Greek entries`);

  let updated = 0;
  for (const [id, gloss, pron, etymology] of rows) {
    await pool.query(
      `UPDATE strongs
          SET gloss         = COALESCE($2, gloss),
              pronunciation = COALESCE($3, pronunciation),
              etymology     = COALESCE($4, etymology)
        WHERE strongs_number = $1`,
      [id, gloss || null, pron || null, etymology || null]
    );
    updated++;
  }

  console.log(`Greek: updated=${updated}`);
}

// ── main ──────────────────────────────────────────────────────────────────

async function main() {
  try {
    await enrichHebrew();
    await enrichGreek();
    console.log("Done!");
  } catch (err) {
    console.error(err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

main();
