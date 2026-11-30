import fs from "fs";
import path from "path";
import { Client } from "@replit/object-storage";

/**
 * Durable storage for generated media & clips via Replit Object Storage
 * (App Storage). Files are uploaded after generation and streamed back when
 * the local copy is gone (e.g. after a redeploy).
 *
 * If no bucket is configured yet, everything degrades gracefully to the
 * previous local-disk-only behavior.
 */

let client: Client | null | undefined;

function getClient(): Client | null {
  if (client !== undefined) return client;
  try {
    client = new Client();
  } catch (err) {
    console.warn("[object-store] Object storage unavailable, using local disk only:", err);
    client = null;
  }
  return client;
}

let warnedUnavailable = false;
function warnOnce() {
  if (!warnedUnavailable) {
    warnedUnavailable = true;
    console.warn(
      "[object-store] No App Storage bucket is configured. Generated files will not survive redeploys. " +
      "Create a bucket in the App Storage tool to enable durable storage.",
    );
  }
}

/** Quick probe so we can log clearly at boot whether durable storage is on. */
export async function objectStoreAvailable(): Promise<boolean> {
  const c = getClient();
  if (!c) return false;
  try {
    const res = await c.list({ prefix: "__probe__/", maxResults: 1 } as any);
    if (!res.ok) { warnOnce(); return false; }
    return true;
  } catch {
    warnOnce();
    return false;
  }
}

/**
 * Upload a local file to object storage. Best-effort: a failure is logged
 * but never breaks the generation flow (the local file still works until
 * the next redeploy).
 */
export async function uploadToObjectStore(key: string, localPath: string): Promise<boolean> {
  const c = getClient();
  if (!c) { warnOnce(); return false; }
  try {
    const res = await c.uploadFromFilename(key, localPath, { compress: false });
    if (!res.ok) {
      console.error(`[object-store] Upload failed for ${key}:`, res.error?.message || res.error);
      return false;
    }
    return true;
  } catch (err) {
    console.error(`[object-store] Upload failed for ${key}:`, err);
    return false;
  }
}

/**
 * Restore an object to a local file (atomic via tmp+rename) so the regular
 * sendFile path — including range requests for video seeking — keeps working.
 * Returns true when the local file exists afterwards.
 */
export async function restoreFromObjectStore(key: string, localPath: string): Promise<boolean> {
  const c = getClient();
  if (!c) return false;
  // Ensure the parent directory exists (critical after a redeploy that wiped the local disk).
  const dir = path.dirname(localPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const tmp = `${localPath}.restoring-${process.pid}-${Math.random().toString(36).slice(2, 8)}`;
  try {
    const res = await c.downloadToFilename(key, tmp, { decompress: false });
    if (!res.ok) {
      try { fs.unlinkSync(tmp); } catch {}
      return false;
    }
    fs.renameSync(tmp, localPath);
    return true;
  } catch (err) {
    try { fs.unlinkSync(tmp); } catch {}
    console.error(`[object-store] Restore failed for ${key}:`, err);
    return false;
  }
}

/** Best-effort delete (used when the user deletes a creation/clip). */
export async function deleteFromObjectStore(key: string): Promise<void> {
  const c = getClient();
  if (!c) return;
  try {
    const res = await c.delete(key, { ignoreNotFound: true });
    if (!res.ok) console.error(`[object-store] Delete failed for ${key}:`, res.error?.message || res.error);
  } catch (err) {
    console.error(`[object-store] Delete failed for ${key}:`, err);
  }
}

/** Privacy cleanup cannot treat a failed remote deletion as success. */
export async function deleteFromObjectStoreStrict(key: string): Promise<void> {
  const c = getClient();
  if (!c) throw new Error("Durable storage unavailable");
  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    const result = await Promise.race([
      c.delete(key, { ignoreNotFound: true }),
      new Promise<never>((_, reject) => { timeout = setTimeout(() => reject(new Error("Storage deletion timed out")), 5000); }),
    ]);
    if (!result.ok) throw new Error("Durable storage deletion failed");
  } finally { if (timeout) clearTimeout(timeout); }
}

export const MEDIA_PREFIX = "media/";
export const CLIPS_PREFIX = "clips/";
