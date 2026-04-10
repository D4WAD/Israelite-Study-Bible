import { db } from "./db";
import { bookIntroductions } from "@shared/schema";
import { BOOK_INTRODUCTIONS } from "./book-introductions-data";
import { sql } from "drizzle-orm";

export async function seedBookIntroductions() {
  const existing = await db.select({ count: sql<number>`count(*)` }).from(bookIntroductions);
  const count = Number(existing[0].count);
  if (count > 0) {
    console.log(`[seed-introductions] Already have ${count} introductions, skipping seed.`);
    return;
  }

  console.log("[seed-introductions] Seeding book introductions...");
  const entries = Object.entries(BOOK_INTRODUCTIONS).map(([bookId, introduction]) => ({
    bookId: Number(bookId),
    introduction,
  }));

  for (const entry of entries) {
    await db.insert(bookIntroductions).values(entry).onConflictDoNothing();
  }
  console.log(`[seed-introductions] Seeded ${entries.length} book introductions.`);
}
