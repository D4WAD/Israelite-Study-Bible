import assert from "node:assert/strict";
import test from "node:test";
import { parseKjvStrongsOsis } from "./strongs-migration";
import { alignVerseStrongs } from "./storage";
import { findSourceCandidates } from "./lexicon-study";
import type { VerseStrongsSourceToken } from "@shared/schema";

const luke231Xml = `<?xml version="1.0"?>
<verse osisID="Luke.2.31" sID="Luke.2.31"/>
<w lemma="strong:G3739 lemma.TR:ο">Which</w>
<w lemma="strong:G2090 lemma.TR:ητοιμασας">thou hast prepared</w>
<w lemma="strong:G2596 lemma.TR:κατα">before</w>
<w lemma="strong:G4383 lemma.TR:προσωπον">the face</w>
<w lemma="strong:G3956 lemma.TR:παντων">of all</w>
<w lemma="strong:G3588 strong:G2992 lemma.TR:των lemma.TR:λαων">people</w>;
<verse eID="Luke.2.31"/>`;

test("Luke 2:31 assigns the phrase “of all” to G3956", () => {
  const [verse] = parseKjvStrongsOsis(luke231Xml);
  assert.ok(verse);
  const phrase = verse.tokens.find((token) => token.surface === "of all");
  assert.deepEqual(phrase?.strongsNumbers, ["G3956"]);
  assert.equal(phrase?.strongsNumbers.includes("G1722"), false);

  const aligned = alignVerseStrongs(verse.sourceText, verse.tokens, "NT");
  assert.deepEqual(aligned.get(8)?.strongsNumbers, ["G3956"]);
});

test("one English phrase can retain multiple ordered Strong's numbers", () => {
  const [verse] = parseKjvStrongsOsis(luke231Xml);
  const people = verse.tokens.find((token) => token.surface === "people");
  assert.deepEqual(people?.strongsNumbers, ["G3588", "G2992"]);
});

test("sacred-name additions use explicit mappings rather than word guessing", () => {
  const tokens: VerseStrongsSourceToken[] = [{
    surface: "God",
    strongsNumbers: ["H430"],
    originalWords: ["אלהים"],
    morphology: [],
  }];
  const aligned = alignVerseStrongs("God (Ahlahayam)", tokens, "OT");
  assert.deepEqual(aligned.get(0)?.strongsNumbers, ["H430"]);
  assert.deepEqual(aligned.get(1)?.strongsNumbers, ["H430"]);
});

test("KJV display alignment preserves Strong's IDs when an article shifts word positions", () => {
  const tokens: VerseStrongsSourceToken[] = [
    {
      surface: "Behold",
      strongsNumbers: ["H2009"],
      originalWords: ["הֵן"],
      morphology: [],
    },
    {
      surface: "the LORD'S",
      strongsNumbers: ["H3068"],
      originalWords: ["יְהֹוָה"],
      morphology: [],
    },
    {
      surface: "hand",
      strongsNumbers: ["H3027"],
      originalWords: ["יָד"],
      morphology: [],
    },
  ];

  const aligned = alignVerseStrongs(
    "Behold, the LORD'S hand is not shortened",
    tokens,
    "OT",
  );

  assert.deepEqual(aligned.get(3)?.strongsNumbers, ["H3027"]);
});

function sourceDocumentForTest(text: string) {
  const lines = text.split("\n");
  const normalize = (value: string) =>
    value
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .replace(/ς/g, "σ")
      .replace(/\s+/g, " ")
      .trim();
  return {
    part: {
      label: "test edition",
      textUrl: "https://example.test/source.txt",
      detailsUrl: "https://example.test/source",
    },
    lines,
    normalizedLines: lines.map(normalize),
    normalizedText: lines.map(normalize).join("\n"),
  };
}

test("lexicon retrieval ranks a Hebrew headword entry above a printed page header", () => {
  const document = sourceDocumentForTest(`
יד 379 2
An unrelated continuation that happens to mention power and direction.

יד f. constr. and plural forms
1. the hand, strictly the whole hand, as extended, in distinction from the hollow hand.
The word is also used figuratively of power and means.
`);
  const [candidate] = findSourceCandidates(document as any, {
    strongsNumber: "H3027",
    originalWord: "יָד",
    definition: "the hand; figuratively power, means, and direction",
    gloss: "hand",
    partOfSpeech: "noun feminine",
    pronunciation: "yawd",
    etymology: "a primitive word",
    language: "Hebrew",
  });

  assert.match(candidate.excerpt, /strictly the whole hand/);
});

test("lexicon retrieval recognizes a common Greek OCR rendering of the headword", () => {
  const document = sourceDocumentForTest(`
An unrelated paragraph about brotherly love.

ayarn, -ns, 7, (dyarnw), a purely Biblical and ecclesiastical word
affection, good-will, love, benevolence.
`);
  const [candidate] = findSourceCandidates(document as any, {
    strongsNumber: "G26",
    originalWord: "ἀγάπη",
    definition: "love, affection, benevolence",
    gloss: "love",
    partOfSpeech: "noun feminine",
    pronunciation: "ag-ah-pay",
    etymology: "from G25",
    language: "Greek",
  });

  assert.match(candidate.excerpt, /ayarn/);
  assert.ok(candidate.score >= 300);
});