import assert from "node:assert/strict";
import test from "node:test";
import { parseKjvStrongsOsis } from "./strongs-migration";
import { alignVerseStrongs } from "./storage";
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