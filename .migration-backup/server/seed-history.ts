import { db } from "./db";
import { historyEntries } from "@shared/schema";
import { HISTORY_ENTRIES } from "./history-entries-data";
import { sql, eq, and, isNull } from "drizzle-orm";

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

  // The seed file is the canonical source of truth for curated history
  // content. On every boot we re-sync the curated fields (image, narrative,
  // references, year, period, sortYear) by title so content updates flow
  // through on each deploy. Title is the natural key and is left alone.
  let synced = 0;
  for (const seed of HISTORY_ENTRIES) {
    const result = await db
      .update(historyEntries)
      .set({
        year: seed.year,
        sortYear: seed.sortYear,
        period: seed.period,
        description: seed.description,
        references: seed.references,
        imageUrl: seed.imageUrl,
      })
      .where(
        and(
          eq(historyEntries.title, seed.title),
          isNull(historyEntries.addedByUserId),
        ),
      )
      .returning({ id: historyEntries.id });
    if (result.length > 0) synced++;
  }
  console.log(
    `[seed-history] Already have ${count} entries; synced ${synced} entries from canonical seed file.`,
  );
}
