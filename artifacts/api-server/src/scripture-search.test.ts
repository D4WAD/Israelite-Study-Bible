import assert from "node:assert/strict";
import test from "node:test";
import { storage } from "./storage";

test("scripture search pages through the full canon without overlapping results", async () => {
  const first = await storage.searchVerses("the", 0, 50);
  const second = await storage.searchVerses("the", first.nextOffset || 50, 50);

  assert.equal(first.results.length, 50);
  assert.equal(first.nextOffset, 50);
  assert.equal(second.results.length, 50);

  const firstIds = new Set(first.results.map((result) => result.verse.id));
  assert.equal(
    second.results.some((result) => firstIds.has(result.verse.id)),
    false,
  );
});

test("scripture search reaches Old Testament, Apocrypha, and New Testament matches", async () => {
  const testaments = new Set<string>();
  let offset: number | null = 0;

  while (offset !== null) {
    const page = await storage.searchVerses("Jerusalem", offset, 100);
    page.results.forEach((result) => testaments.add(result.book.testament));
    offset = page.nextOffset;
  }

  assert.deepEqual(
    Array.from(testaments),
    ["OT", "Apocrypha", "NT"],
  );
});