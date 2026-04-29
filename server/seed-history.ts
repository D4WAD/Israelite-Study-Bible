import { db } from "./db";
import { historyEntries } from "@shared/schema";
import { HISTORY_ENTRIES } from "./history-entries-data";
import { sql } from "drizzle-orm";

export async function seedHistoryEntries() {
  const existing = await db.select({ count: sql<number>`count(*)` }).from(historyEntries);
  const count = Number(existing[0].count);

  if (count > 0) {
    console.log(`[seed-history] Already have ${count} history entries, skipping seed.`);
    return;
  }

  console.log(`[seed-history] Seeding ${HISTORY_ENTRIES.length} Israelite history entries...`);
  await db.insert(historyEntries).values(HISTORY_ENTRIES);
  console.log(`[seed-history] Seeded ${HISTORY_ENTRIES.length} history entries.`);
}
