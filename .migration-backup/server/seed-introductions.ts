import { db } from "./db";
import { bookIntroductions } from "@shared/schema";
import { BOOK_INTRODUCTIONS } from "./book-introductions-data";
import { eq, sql } from "drizzle-orm";

export async function seedBookIntroductions() {
  const existing = await db.select({ count: sql<number>`count(*)` }).from(bookIntroductions);
  const count = Number(existing[0].count);
  const expectedCount = Object.keys(BOOK_INTRODUCTIONS).length;

  if (count >= expectedCount) {
    console.log(`[seed-introductions] Already have ${count} introductions, skipping seed.`);
    return;
  }

  console.log(`[seed-introductions] Seeding/updating book introductions (have ${count}, need ${expectedCount})...`);
  const entries = Object.entries(BOOK_INTRODUCTIONS).map(([bookId, introduction]) => ({
    bookId: Number(bookId),
    introduction,
  }));

  for (const entry of entries) {
    const [existingRow] = await db.select().from(bookIntroductions).where(eq(bookIntroductions.bookId, entry.bookId));
    if (existingRow) {
      if (existingRow.introduction !== entry.introduction) {
        await db.update(bookIntroductions).set({ introduction: entry.introduction }).where(eq(bookIntroductions.bookId, entry.bookId));
      }
    } else {
      await db.insert(bookIntroductions).values(entry).onConflictDoNothing();
    }
  }
  console.log(`[seed-introductions] Seeded/updated ${entries.length} book introductions.`);
}
