export const STRONGS_PER_PACK = 250;
export const REFERENCE_PER_PACK = 500;
// Psalms was measured at ~0.51 MB/chapter with contextual Strong's data; 12
// chapters stays comfortably below the 10 MB service-worker response target.
export const BIBLE_CHAPTERS_PER_PACK = 12;

export type OfflineBook = { id: number; chapterCount: number; testament: string };
export type OfflinePackItem = { url: string; body: unknown };

export type OfflinePackPlanInput = {
  books: OfflineBook[];
  strongsCount: number;
  dictionaryCount: number;
  crudensCount: number;
};

const packUrls = (path: string, total: number, size: number) =>
  Array.from({ length: Math.ceil(total / size) }, (_, index) => `${path}?offset=${index * size}`);

// This is intentionally a compact request plan, not a corpus-sized URL list.
// Every pack is bounded and is unpacked by the service worker into the exact
// public GET request keys that the existing readers use.
export function buildOfflinePackPlan(input: OfflinePackPlanInput) {
  const bookPacks = input.books.flatMap((book) =>
    Array.from({ length: Math.ceil(book.chapterCount / BIBLE_CHAPTERS_PER_PACK) }, (_, index) =>
      `/api/offline-library/book-pack/${book.id}?start=${index * BIBLE_CHAPTERS_PER_PACK + 1}&limit=${BIBLE_CHAPTERS_PER_PACK}`
    )
  );
  const strongsPacks = packUrls("/api/offline-library/strongs-pack", input.strongsCount, STRONGS_PER_PACK);
  const dictionaryPacks = packUrls("/api/offline-library/dictionary-pack", input.dictionaryCount, REFERENCE_PER_PACK);
  const crudensPacks = packUrls("/api/offline-library/crudens-pack", input.crudensCount, REFERENCE_PER_PACK);
  const packs = [
    "/api/offline-library/public-study-pack",
    ...bookPacks,
    ...strongsPacks,
    ...dictionaryPacks,
    ...crudensPacks,
  ];
  return {
    packs,
    requestCount: packs.length,
    itemCount: input.strongsCount * 3 + input.dictionaryCount + input.crudensCount +
      input.books.reduce((count, book) => count + book.chapterCount * (book.testament === "Apocrypha" ? 7 : 13), 0),
  };
}

export function unpackOfflinePackItems(items: OfflinePackItem[]): OfflinePackItem[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (!item || typeof item.url !== "string" || !item.url.startsWith("/") || seen.has(item.url)) return false;
    seen.add(item.url);
    return true;
  });
}