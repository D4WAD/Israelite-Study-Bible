import assert from "node:assert/strict";
import test from "node:test";
import { buildOfflinePackPlan, unpackOfflinePackItems } from "../shared/offline-library";

test("offline pack plan chunks a realistic canon and stays below the public request budget", () => {
  const plan = buildOfflinePackPlan({
    books: [
      { id: 1, chapterCount: 150, testament: "OT" },
      ...Array.from({ length: 81 }, (_, index) => ({ id: index + 2, chapterCount: index < 32 ? 16 : 15, testament: "OT" })),
    ], // 1,397 chapters across 82 books; Genesis proves large-book chunking.
    strongsCount: 14_197,
    dictionaryCount: 1_000,
    crudensCount: 1_000,
  });
  // Declared static assets, the manifest, and a few loaded shell resources
  // still keep the install below the global 300-request window.
  assert.ok(plan.requestCount + 35 < 300);
  assert.ok(plan.packs.includes("/api/offline-library/book-pack/1?start=1&limit=12"));
  assert.ok(plan.packs.includes("/api/offline-library/book-pack/1?start=145&limit=12"));
  assert.ok(plan.packs.includes("/api/offline-library/strongs-pack?offset=0"));
  const genesisStarts = plan.packs
    .filter((url) => url.startsWith("/api/offline-library/book-pack/1?"))
    .map((url) => Number(new URL(`https://example.test${url}`).searchParams.get("start")));
  assert.deepEqual(genesisStarts, Array.from({ length: 13 }, (_, index) => index * 12 + 1));
  assert.equal(new Set(plan.packs).size, plan.packs.length);
});

test("pack unpacking preserves exact UI cache keys and removes duplicates", () => {
  const items = unpackOfflinePackItems([
    { url: "/api/books/1/chapters/1?version=isb&nameStyle=yahuah", body: [{ verse: 1 }] },
    { url: "/api/strongs/H1/usage", body: { totalVerseCount: 1 } },
    { url: "/api/strongs/H1/usage", body: { ignored: true } },
  ]);
  assert.deepEqual(items.map((item) => item.url), [
    "/api/books/1/chapters/1?version=isb&nameStyle=yahuah",
    "/api/strongs/H1/usage",
  ]);
});