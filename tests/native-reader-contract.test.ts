import test from "node:test";
import assert from "node:assert/strict";
import { parseReaderLink, readerPath } from "../artifacts/isb-mobile/lib/deep-link";
import { interlinearCells, resolveStrongsPhrase, splitVerseWords } from "../artifacts/isb-mobile/lib/strongs-phrases";
import { redirectSystemPath } from "../artifacts/isb-mobile/app/+native-intent";

test("native scripture links accept fixed-scheme and relative positions, including triple-slash URIs", () => {
  // ISB retains its existing database IDs; John is 42, not the conventional ordinal.
  assert.deepEqual(parseReaderLink("com.isb.app://read?book=42&chapter=3&verse=16"), { book: 42, chapter: 3, verse: 16 });
  assert.deepEqual(parseReaderLink("com.isb.app:///read?book=John&chapter=3"), { book: 42, chapter: 3 });
  assert.deepEqual(parseReaderLink("/?book=1&chapter=0"), { book: 1, chapter: 0 });
  assert.equal(readerPath({ book: 42, chapter: 3, verse: 16 }), "/?book=42&chapter=3&verse=16");
});
test("native scripture links reject unrelated schemes, auth handoffs and invalid positions", () => {
  for (const link of [
    "javascript://read?book=1", "https://read?book=1", "com.isb.app://auth?code=secret&state=secret",
    "/read?book=1&chapter=-1", "/read?book=1&chapter=999", "/read?book=1&verse=0",
    "/read?book=missing&chapter=1", "x".repeat(513),
  ]) assert.equal(parseReaderLink(link), null, link);
});
test("system routing never exposes a one-use authorization code as router parameters", () => {
  for (const path of ["com.isb.app://auth?code=secret&state=secret", "com.isb.app:///auth?code=secret&state=secret", "/auth?code=secret"]) {
    assert.equal(redirectSystemPath({ path, initial: true }), "/auth");
  }
  assert.equal(redirectSystemPath({ path: "javascript://read?book=1", initial: false }), "/");
});
const word = (wordIndex: number, sourceTokenIndex: number | null, surface: string) => ({
  wordIndex, sourceTokenIndex, surface, sourceSurface: "source", strongsNumbers: ["H430"], entries: [],
});
test("native phrase selection follows source identity rather than repeated English or Strong's IDs", () => {
  const tags = { 0: word(0, 0, "God"), 1: word(1, 0, "(Ahlahayam)"), 2: word(2, 1, "God") };
  assert.deepEqual(splitVerseWords("God  (Ahlahayam)\nGod"), ["God", "(Ahlahayam)", "God"]);
  assert.deepEqual(resolveStrongsPhrase(tags, 1, ["God", "(Ahlahayam)", "God"])?.wordIndices, [0, 1]);
  assert.equal(resolveStrongsPhrase(tags, 2, ["God", "(Ahlahayam)", "God"]), null);
  assert.deepEqual(interlinearCells(["God", "(Ahlahayam)", "God"], tags).map(cell => [cell.start, cell.end]), [[0, 1], [2, 2]]);
});
test("missing source identities never combine unrelated words into a fabricated interlinear token", () => {
  const tags = { 0: word(0, null, "one"), 1: word(1, null, "two") };
  assert.equal(resolveStrongsPhrase(tags, 0, ["one", "two"]), null);
  // Older backend responses may omit the field entirely; fail closed at runtime.
  delete (tags[0] as Partial<typeof tags[0]>).sourceTokenIndex;
  delete (tags[1] as Partial<typeof tags[1]>).sourceTokenIndex;
  assert.equal(resolveStrongsPhrase(tags, 0, ["one", "two"]), null);
  assert.equal(interlinearCells(["one", "two"], tags).length, 2);
});
