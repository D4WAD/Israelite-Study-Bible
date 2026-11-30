import assert from "node:assert/strict";
import test from "node:test";
import { normalizeGreekForm } from "../shared/apocrypha-greek";
import { parseStepGreekLexicon, parseSweteGreek, searchGreekLexicon, sourceTextToPlain } from "./apocrypha-greek-parser";

const lexiconFixture = [
  "Source header",
  "G4678\tG4678 =\tG4678\tσοφία\tsophia\tG:N-F\twisdom\t<b>σοφία</b>, wisdom <ref='Wis.7.7'>Wis.7:7</ref><BR /> (AS)",
  "G20001\tG20001 =\tG20001\tἄβαξ\tabax\tG:N-M\tslab\t<b>ἄβαξ</b>, slab (ML)",
  "G2199\tG2199H =\tG2199H\t\tZebedaios\tN:N-M-P\twife of Zebedee\tSource has no headword in this field",
  "G21370\tG21370 =\tG21370\tπλάνης\tplanēs\tG:N-F\t\tSource has no gloss",
].join("\n");

test("lexicon import preserves extended/disambiguated identifiers and missing source fields", () => {
  const entries = parseStepGreekLexicon(lexiconFixture);
  assert.equal(entries.length, 4);
  assert.equal(entries[1].id, "G20001");
  assert.equal(entries[2].id, "G2199H");
  assert.equal(entries[2].headword, "");
  assert.equal(entries[3].gloss, "");
  assert.ok(entries[0].definition.includes("Wis.7:7"));
  assert.ok(!entries[0].definition.includes("<ref"));
});

test("lexicon lookup supports Greek, transliteration, English and source IDs without guessing inflected lemmas", () => {
  const entries = parseStepGreekLexicon(lexiconFixture);
  assert.equal(searchGreekLexicon(entries, "σοφία")[0].id, "G4678");
  assert.equal(searchGreekLexicon(entries, "sophia")[0].id, "G4678");
  assert.equal(searchGreekLexicon(entries, "wisdom")[0].id, "G4678");
  assert.equal(searchGreekLexicon(entries, "G020001")[0].id, "G20001");
  assert.equal(searchGreekLexicon(entries, "G2199H")[0].id, "G2199H");
  assert.deepEqual(searchGreekLexicon(entries, "σοφίας"), []);
});

test("Greek form normalization ignores accents, case and final sigma but preserves iota subscript", () => {
  assert.equal(normalizeGreekForm("ΣΟΦΊΑ,"), normalizeGreekForm("σοφία"));
  assert.equal(normalizeGreekForm("λόγος"), normalizeGreekForm("ΛΌΓΟΣ"));
  assert.notEqual(normalizeGreekForm("ᾳ"), normalizeGreekForm("α"));
});

test("source token identities survive blank slots and source book changes", () => {
  const references = "1\tGen.1:1\n3\tWis.1:1\n6\tSir.1:1\n";
  const words = "1\tΕΝ\n2\tΑΡΧΗ\n3\tἈγαπήσατε\n4\t\n5\tδικαιοσύνην,\n6\tΠᾶσα\n7\tσοφία\n";
  const verses = parseSweteGreek(references, words);
  assert.equal(verses.length, 2);
  assert.equal(verses[0].book, "Wis");
  assert.deepEqual(verses[0].tokens.map(token => token.sourceId), [3, 5]);
  assert.equal(verses[1].tokens[1].text, "σοφία");
});

test("malformed source records, duplicate lexical IDs, skipped tokens and truncated references fail closed", () => {
  assert.throws(() => parseStepGreekLexicon("G4678\tbroken"));
  assert.throws(() => parseStepGreekLexicon(`${lexiconFixture}\n${lexiconFixture}`), /Duplicate/);
  assert.throws(() => parseSweteGreek("1\tWis.1:1\n", "1\tἀρχή\n3\tλόγος"), /incomplete/);
  assert.throws(() => parseSweteGreek("1\tWis.1:1\n4\tWis.1:2\n", "1\tἀρχή\n"), /truncated/);
});

test("source markup is converted to display text without executing HTML", () => {
  assert.equal(sourceTextToPlain("<b>wisdom</b><BR />&amp; knowledge"), "wisdom\n& knowledge");
});
