import path from "node:path";
import fs from "node:fs/promises";
import type { PoolClient } from "pg";
import { pool } from "./db";
import { deleteFromObjectStoreStrict } from "./object-store";

export type FileCategory = "media" | "clips" | "upload";
export function ownedFilePath(category: FileCategory, filename: string) {
  if (!["media", "clips", "upload"].includes(category) ||
      !/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(filename) || filename.includes("..")) {
    throw new Error("Unsafe owned-media path");
  }
  const folder = category === "clips" ? "generated_clips" :
    category === "upload" ? "generated_media/uploads" : "generated_media";
  return path.resolve(process.cwd(), folder, filename);
}

export async function trackMediaFile(userId: string, category: FileCategory, filename: string, remote = false, client: Pick<PoolClient, "query"> = pool, temporary = false) {
  ownedFilePath(category, filename);
  const result = await client.query(`INSERT INTO media_file_cleanup(user_id,category,filename,remote,pending)
    VALUES($1,$2,$3,$4,$5) ON CONFLICT(category,filename) DO UPDATE
    SET remote=media_file_cleanup.remote OR EXCLUDED.remote,
      pending=media_file_cleanup.pending OR EXCLUDED.pending
    WHERE media_file_cleanup.user_id=EXCLUDED.user_id AND (NOT media_file_cleanup.pending OR EXCLUDED.pending)
    RETURNING id`, [userId, category, filename, remote, temporary]);
  if (!result.rowCount) throw new Error("Conflicting owned-media reference");
}

export async function withTemporaryOwnedFiles<T>(
  userId: string, category: FileCategory,
  work: (track: (filename: string) => Promise<void>) => Promise<T>,
): Promise<T> {
  const files = new Set<string>();
  try {
    return await work(async filename => {
      // Pending from the outset: a crash or database outage in finally must
      // still leave an automatic retry. The job's account lease protects it.
      await trackMediaFile(userId, category, filename, false, pool, true);
      files.add(filename);
    });
  } finally {
    if (files.size) {
      const entries = await pool.query(`UPDATE media_file_cleanup SET user_id=NULL,next_attempt_at=now()
        WHERE user_id=$1 AND category=$2 AND filename=ANY($3) AND pending RETURNING id`,
        [userId, category, [...files]]);
      // Cleanup failures keep the pending row; they cannot erase its reference.
      await processMediaCleanup(entries.rowCount || 1, undefined, undefined, entries.rows.map(row => row.id));
    }
  }
}

export async function processMediaCleanup(
  limit = 25,
  removeRemote = deleteFromObjectStoreStrict,
  removeLocal = (file: string) => fs.unlink(file),
  onlyIds?: number[],
) {
  const client = await pool.connect();
  let removed = 0;
  try {
    await client.query("BEGIN");
    const rows = (await client.query(`SELECT * FROM media_file_cleanup
      WHERE pending=true AND next_attempt_at<=now() AND ($2::int[] IS NULL OR id=ANY($2))
      ORDER BY next_attempt_at,id LIMIT $1 FOR UPDATE SKIP LOCKED`, [limit, onlyIds ?? null])).rows;
    for (const row of rows) {
      try {
        if (row.user_id) {
          // Temporary files are pending even during generation. Reclaim them
          // only after all account writers have settled or their process died.
          const lock = await client.query("SELECT pg_try_advisory_xact_lock(hashtext($1)) AS acquired", [`account:${row.user_id}`]);
          if (!lock.rows[0].acquired) {
            await client.query("UPDATE media_file_cleanup SET next_attempt_at=now()+interval '1 minute' WHERE id=$1", [row.id]);
            continue;
          }
        }
        const file = ownedFilePath(row.category, row.filename);
        try { await removeLocal(file); }
        catch (error: any) { if (error.code !== "ENOENT") throw error; }
        if (row.remote) await removeRemote(`${row.category}/${row.filename}`);
        await client.query("DELETE FROM media_file_cleanup WHERE id=$1", [row.id]);
        removed++;
      } catch {
        // Keep only the file reference, not a deleted user's identifier or a
        // provider error which might contain credentials or personal prompts.
        await client.query(`UPDATE media_file_cleanup SET attempts=attempts+1,
          last_error='File removal failed; retry scheduled',
          next_attempt_at=now()+interval '1 minute' WHERE id=$1`, [row.id]);
      }
    }
    await client.query("COMMIT");
    return removed;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally { client.release(); }
}

let cleanupRunning = false;
export function startMediaCleanupWorker() {
  const tick = async () => {
    if (cleanupRunning) return;
    cleanupRunning = true;
    try { await processMediaCleanup(); }
    catch { console.error("[account-cleanup] File cleanup will retry."); }
    finally { cleanupRunning = false; }
  };
  const timer = setInterval(() => void tick(), 60_000);
  timer.unref();
  void tick();
}
