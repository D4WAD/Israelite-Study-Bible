import { pool } from "./db";
import { AccountDeletionError } from "./account-lifecycle";
import { trackMediaFile } from "./media-cleanup";

// Public/shared scripture, global editorial overrides, and shared history stay.
const PERSONAL_TABLES = [
  "study_reminders", "study_checkins", "study_sessions", "study_positions", "study_preferences",
  "push_subscriptions", "custom_feasts", "page_views", "page_content", "bookmarks",
  "post_likes", "post_comments", "shared_posts", "conversations", "notes", "highlights",
  "media_creations", "video_clips",
] as const;

export async function deleteAppAccount(userId: string, connectionPool: Pick<typeof pool, "connect"> = pool, clerkUserId?: string) {
  const client = await connectionPool.connect();
  try {
    await client.query("BEGIN");
    // Active requests and generation jobs hold shared leases. Never erase their
    // only cleanup references while they can still create files or child rows.
    const lock = await client.query("SELECT pg_try_advisory_xact_lock(hashtext($1)) AS acquired", [`account:${userId}`]);
    if (!lock.rows[0].acquired) throw new AccountDeletionError(409, "Your account is busy with another request or media job. Wait for it to finish, then try deleting again.");
    const user = (await client.query("SELECT is_admin FROM users WHERE id=$1 FOR UPDATE", [userId])).rows[0];
    if (!user) throw new AccountDeletionError(404, "This app account no longer exists.");
    if (user.is_admin) throw new AccountDeletionError(400, "Admin accounts cannot be deleted. Please contact another admin.");
    // Serialize with the reminder scheduler, which runs outside HTTP sessions.
    await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [`study:${userId}`]);

    // Register legacy files too. New jobs register filenames before writing.
    const media = (await client.query("SELECT file_path,input_files FROM media_creations WHERE user_id=$1", [userId])).rows;
    const clips = (await client.query("SELECT file_path FROM video_clips WHERE user_id=$1", [userId])).rows;
    for (const item of media) {
      if (item.file_path) await trackMediaFile(userId, "media", item.file_path, true, client);
      for (const filename of item.input_files ?? []) await trackMediaFile(userId, "upload", filename, false, client);
    }
    for (const clip of clips) if (clip.file_path) await trackMediaFile(userId, "clips", clip.file_path, true, client);
    const conflictingFile = await client.query(`SELECT 1 FROM media_file_cleanup f WHERE f.user_id=$1 AND (
      (f.category='media' AND EXISTS(SELECT 1 FROM media_creations m WHERE m.user_id<>$1 AND m.file_path=f.filename)) OR
      (f.category='clips' AND EXISTS(SELECT 1 FROM video_clips c WHERE c.user_id<>$1 AND c.file_path=f.filename)) OR
      (f.category='upload' AND EXISTS(SELECT 1 FROM media_creations m WHERE m.user_id<>$1 AND m.input_files ? f.filename)))
      LIMIT 1`, [userId]);
    if (conflictingFile.rowCount) throw new AccountDeletionError(409, "A media file has conflicting ownership. Your account was not deleted. Please contact an app administrator.");
    const cleanup = await client.query(`UPDATE media_file_cleanup
      SET user_id=NULL,pending=true,next_attempt_at=now() WHERE user_id=$1 RETURNING id`, [userId]);

    // Remove flags on all deleted comments, including other people's replies
    // to the deleted user's posts; remove flags filed by the deleted user.
    await client.query(`DELETE FROM flags WHERE reporter_id=$1 OR
      (target_type='post' AND target_id IN (SELECT id FROM shared_posts WHERE user_id=$1)) OR
      (target_type='comment' AND target_id IN (SELECT id FROM post_comments WHERE user_id=$1
        OR post_id IN (SELECT id FROM shared_posts WHERE user_id=$1))) OR
      (target_type='note' AND target_id IN (SELECT id FROM notes WHERE user_id=$1))`, [userId]);
    await client.query("UPDATE flags SET resolved_by=NULL WHERE resolved_by=$1", [userId]);
    // Maintain cached like counts on retained posts.
    await client.query(`UPDATE shared_posts p SET likes=GREATEST(0,COALESCE(p.likes,0)-(
      SELECT count(*)::int FROM post_likes l WHERE l.post_id=p.id AND l.user_id=$1))
      WHERE p.id IN (SELECT post_id FROM post_likes WHERE user_id=$1)`, [userId]);
    await client.query("DELETE FROM post_likes WHERE post_id IN (SELECT id FROM shared_posts WHERE user_id=$1)", [userId]);
    await client.query("DELETE FROM post_comments WHERE post_id IN (SELECT id FROM shared_posts WHERE user_id=$1)", [userId]);
    await client.query(`DELETE FROM notifications WHERE user_id=$1 OR from_user_id=$1
      OR note_id IN (SELECT id FROM notes WHERE user_id=$1)`, [userId]);
    await client.query("DELETE FROM messages WHERE conversation_id IN (SELECT id FROM conversations WHERE user_id=$1)", [userId]);
    await client.query("UPDATE history_entries SET added_by_user_id=NULL WHERE added_by_user_id=$1", [userId]);
    // Rate limiter keys are identifiers only; never remove unrelated buckets.
    await client.query("DELETE FROM lexicon_study_rate_limits WHERE requester_key=$1 OR requester_key=$2", [userId, `user:${userId}`]);
    await client.query(`DELETE FROM app_settings WHERE key=$2 OR
      substring(key from '^sundown_(?:feast|sabbath_begin|sabbath_end)_(.*)_[0-9]{4}-[0-9]{2}-[0-9]{2}(?:_|$)')=$1`,
      [userId, `user_location_${userId}`]);
    for (const table of PERSONAL_TABLES) await client.query(`DELETE FROM ${table} WHERE user_id=$1`, [userId]);
    // Passport stores the complete OIDC user under passport.user, not userId.
    await client.query(`DELETE FROM sessions WHERE sess->>'userId'=$1
      OR sess#>>'{passport,user,claims,sub}'=$1
      OR sess#>>'{passport,user}'=$1`, [userId]);
    if (clerkUserId) {
      // Persist before deleting the local bridge, so still-valid JWTs cannot
      // recreate it and a provider outage does not lose the cleanup obligation.
      await client.query("INSERT INTO clerk_account_cleanup(clerk_user_id) VALUES($1) ON CONFLICT DO NOTHING", [clerkUserId]);
    }
    await client.query("DELETE FROM users WHERE id=$1", [userId]);
    await client.query("COMMIT");
    return { cleanupPending: !!cleanup.rowCount };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally { client.release(); }
}
