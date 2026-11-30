import assert from "node:assert/strict";
import test from "node:test";
import { concordancePattern, normalizeConcordanceWord } from "../shared/apocrypha-study";
import { getApocryphaConcordance } from "./apocrypha-study";

test("normalizes tapped punctuation and rejects unsafe or empty searches", () => {
  assert.equal(normalizeConcordanceWord("“wisdom,”"), "wisdom");
  assert.equal(normalizeConcordanceWord("king’s"), "king's");
  assert.equal(concordancePattern("Holy Spirit"), "\\mHoly[[:space:]]+Spirit\\M");
  for (const value of ["", "...", "a".repeat(81), "a|b", "a.*b", "foo;DROP TABLE verses"]) {
    assert.throws(() => concordancePattern(value));
  }
});

test("Apocrypha concordance returns only Apocrypha verses and counts every page", async () => {
  const first = await getApocryphaConcordance("wisdom");
  assert.ok(first.totalVerses > 30);
  assert.equal(first.results.length, 30);
  assert.equal(first.nextOffset, 30);
  const bookIds = new Set(first.books.map(book => book.id));
  assert.ok(first.results.every(verse => bookIds.has(verse.bookId)));
  const second = await getApocryphaConcordance("wisdom", 30);
  const firstKeys = new Set(first.results.map(verse => `${verse.bookId}:${verse.chapter}:${verse.verse}`));
  assert.ok(second.results.every(verse => !firstKeys.has(`${verse.bookId}:${verse.chapter}:${verse.verse}`)));
  assert.equal(second.totalVerses, first.totalVerses);
});

test("book filter is exact and OT/NT books cannot leak into the Apocrypha concordance", async () => {
  const all = await getApocryphaConcordance("wisdom");
  const bookId = all.results[0].bookId;
  const filtered = await getApocryphaConcordance("wisdom", 0, bookId);
  assert.ok(filtered.results.length > 0);
  assert.ok(filtered.results.every(verse => verse.bookId === bookId));
  const notApocrypha = await getApocryphaConcordance("wisdom", 0, 1);
  assert.equal(notApocrypha.totalVerses, 0);
});

test("word search matches complete words rather than substrings", async () => {
  const result = await getApocryphaConcordance("king");
  assert.ok(result.results.length > 0);
  for (const verse of result.results) assert.match(verse.text, /\bking\b/i);
  const absent = await getApocryphaConcordance("zzzzunfindablewordzzzz");
  assert.equal(absent.totalVerses, 0);
  assert.equal(absent.nextOffset, null);
});
