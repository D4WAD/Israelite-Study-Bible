import assert from "node:assert/strict";
import test from "node:test";
import { parseKjvStrongsOsis } from "./strongs-migration";
import { alignVerseStrongs, orderContextualStrongsEntries, storage } from "./storage";
import { findSourceCandidates, parseModelJson } from "./lexicon-study";
import { resolveStrongsPhrase, resolveTappedStrongsNumbers, splitVerseWords } from "../../israelite-study-bible/src/lib/strongs-phrases";
import type { ChapterStrongsResponse, VerseStrongsSourceToken, VerseStrongsWord } from "@workspace/db";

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

test("a whole-word proper-name entry is primary over a compound component", () => {
  const entries = [
    { strongsNumber: "H410", gloss: "strength; especially the Almighty" },
    { strongsNumber: "H6005", gloss: "Immanuel, a type name of Isaiah's son" },
  ];
  const ordered = orderContextualStrongsEntries("Immanuel", entries);
  const orderedWithVocative = orderContextualStrongsEntries("O Immanuel", entries);

  assert.deepEqual(ordered.map((entry) => entry.strongsNumber), ["H6005", "H410"]);
  assert.deepEqual(orderedWithVocative.map((entry) => entry.strongsNumber), ["H6005", "H410"]);
});

test("phrase selection groups only display words from the same source token", () => {
  const sharedEntry = {
    surface: "",
    sourceSurface: "of all",
    strongsNumbers: ["G3956"],
    entries: [],
  };
  const verseWords = {
    0: { ...sharedEntry, wordIndex: 0, sourceTokenIndex: 4 },
    1: { ...sharedEntry, wordIndex: 1, sourceTokenIndex: 4 },
    2: { ...sharedEntry, wordIndex: 2, sourceTokenIndex: 9 },
    3: { ...sharedEntry, wordIndex: 3, sourceTokenIndex: 9 },
  };

  const phrase = resolveStrongsPhrase(
    verseWords,
    0,
    ["of", "all", "of", "all"],
  );

  assert.equal(phrase?.text, "of all");
  assert.deepEqual(phrase?.wordIndices, [0, 1]);
  assert.deepEqual(phrase?.strongsNumbers, ["G3956"]);
});

test("interlinear display and Strong's alignment use the same whitespace word indices", () => {
  const displayText = " \tbefore  the\tface \n";
  const displayWords = splitVerseWords(displayText);
  const sourceTokens: VerseStrongsSourceToken[] = [{
    surface: "the face",
    strongsNumbers: ["G4383"],
    originalWords: ["πρόσωπον"],
    morphology: [],
  }];
  const aligned = alignVerseStrongs(displayText, sourceTokens, "NT");
  const verseWords: Record<number, VerseStrongsWord> = {};

  for (const [wordIndex, item] of aligned) {
    verseWords[wordIndex] = {
      wordIndex,
      surface: displayWords[wordIndex],
      sourceSurface: item.sourceSurface,
      sourceTokenIndex: item.sourceTokenIndex,
      strongsNumbers: item.strongsNumbers,
      entries: [],
    };
  }

  const phrase = resolveStrongsPhrase(verseWords, 1, displayWords);
  assert.deepEqual(displayWords, ["before", "the", "face"]);
  assert.equal(phrase?.text, "the face");
  assert.deepEqual(phrase?.wordIndices, [1, 2]);
  assert.deepEqual(phrase?.strongsNumbers, ["G4383"]);
});

test("a word tapped before chapter tags load resolves when the data arrives", () => {
  const location = { verseNum: 1, wordIndex: 0 };
  assert.equal(resolveTappedStrongsNumbers(undefined, location), undefined);
  const chapter: ChapterStrongsResponse = {
    source: null,
    verses: { 1: { 0: {
      wordIndex: 0, surface: "In", sourceSurface: "In the beginning",
      sourceTokenIndex: 0, strongsNumbers: ["H7225"], entries: [],
    } } },
  };
  assert.deepEqual(resolveTappedStrongsNumbers(chapter, location), ["H7225"]);
  assert.deepEqual(resolveTappedStrongsNumbers(undefined, null, ["H430"]), ["H430"]);
  assert.equal(resolveTappedStrongsNumbers({ source: null, verses: {} }, location, ["H430"]), undefined);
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

test("lexicon model output requires a structured biblical usage outline", () => {
  const parsed = parseModelJson(JSON.stringify({
    available: true,
    evidenceIndex: 0,
    summary: "A source-grounded lexical summary.",
    biblicalUsageOutline: [
      " Literal use supported by the selected entry. ",
      "Figurative use supported by the selected entry.",
    ],
    confidence: "high",
  }));

  assert.deepEqual(parsed?.biblicalUsageOutline, [
    "Literal use supported by the selected entry.",
    "Figurative use supported by the selected entry.",
  ]);
});

test("reader chapter lookup and English concordance search return real entries", async () => {
  for (const version of ["isb", "kjv"] as const) {
    const verses = await storage.getChapter(1, 1, version);
    const chapter = await storage.getChapterStrongs(
      1, 1, new Map(verses.map((verse) => [verse.verse, verse.text])),
    );
    assert.ok(chapter.source);
    assert.ok(Object.values(chapter.verses[1]).some((word) =>
      word.strongsNumbers.includes("H7225")));
    assert.ok(Object.values(chapter.verses[1]).some((word) =>
      word.strongsNumbers.includes("H1254")));
  }
  const matches = await storage.searchStrongs("created");
  assert.ok(matches.some((entry) => entry.strongsNumber === "H1254"));
});

test("Strong's usage totals and book rankings include occurrences beyond the 200-verse list cap", async () => {
  const usage = await storage.getStrongsUsage("H3068");

  assert.ok(usage.totalVerseCount > 200);
  assert.equal(
    usage.totalVerseCount,
    usage.books.reduce((total, book) => total + book.verseCount, 0),
  );
  assert.ok(usage.examples.length <= 4);
  for (let index = 1; index < usage.books.length; index += 1) {
    assert.ok(usage.books[index - 1].verseCount >= usage.books[index].verseCount);
  }
  assert.ok(usage.translations.length > 0);
  for (let index = 1; index < usage.translations.length; index += 1) {
    assert.ok(usage.translations[index - 1].count >= usage.translations[index].count);
  }
});