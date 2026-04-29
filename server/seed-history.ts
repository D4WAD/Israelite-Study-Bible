import { db } from "./db";
import { historyEntries } from "@shared/schema";
import { HISTORY_ENTRIES } from "./history-entries-data";
import { sql, eq } from "drizzle-orm";

export async function seedHistoryEntries() {
  const existing = await db
    .select({ count: sql<number>`count(*)` })
    .from(historyEntries);
  const count = Number(existing[0].count);

  if (count === 0) {
    console.log(
      `[seed-history] Seeding ${HISTORY_ENTRIES.length} Israelite history entries...`,
    );
    await db.insert(historyEntries).values(HISTORY_ENTRIES);
    console.log(`[seed-history] Seeded ${HISTORY_ENTRIES.length} history entries.`);
    return;
  }

  // Sync image URLs from the canonical seed file so curated image updates
  // flow through on each deploy. We deliberately do NOT touch description,
  // references, year, period or sortYear so admin edits to those fields
  // survive subsequent boots.
  let synced = 0;
  for (const seed of HISTORY_ENTRIES) {
    const result = await db
      .update(historyEntries)
      .set({ imageUrl: seed.imageUrl })
      .where(eq(historyEntries.title, seed.title))
      .returning({ id: historyEntries.id });
    if (result.length > 0) synced++;
  }
  console.log(
    `[seed-history] Already have ${count} entries; synced image URLs for ${synced} entries from seed file.`,
  );
}
