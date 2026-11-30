import { after, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import express from "express";
import { request as httpRequest } from "node:http";
import { setTimeout as delay } from "node:timers/promises";
import { pool } from "./db";
import { deleteAppAccount } from "./account-deletion";
import { acquireAccountLease, accountLeasePool, guardAccountSession, installAccountRouteTracking, protectSessionWrites, sessionAccountGeneration, withOwnedMediaJob } from "./account-lifecycle";
import { ownedFilePath, processMediaCleanup, trackMediaFile, withTemporaryOwnedFiles } from "./media-cleanup";
import { registerAuthRoutes } from "./replit_integrations/auth/routes";
import { ensureClerkDeletionQueue } from "./clerk-auth";

after(async () => { await accountLeasePool.end(); await pool.end(); });
const id = () => `delete-test-${randomUUID()}`;
const insert = async (table: string, fields: Record<string, unknown>) => {
  assert.match(table, /^[a-z_]+$/);
  for (const name of Object.keys(fields)) assert.match(name, /^[a-z_][a-z0-9_]*$/);
  return (await pool.query(`INSERT INTO ${table}(${Object.keys(fields).join(",")})
    VALUES(${Object.keys(fields).map((_, i) => `$${i + 1}`).join(",")}) RETURNING *`, Object.values(fields))).rows[0];
};
const count = async (table: string, userId: string) => Number((await pool.query(`SELECT count(*) n FROM ${table} WHERE user_id=$1`, [userId])).rows[0].n);

test("transactional deletion removes the complete owned-data inventory and preserves others", async () => {
  const owner = id(), other = id();
  const file = `delete-test-${randomUUID()}.png`;
  const privateTables = ["highlights", "notes", "bookmarks", "post_likes", "post_comments", "shared_posts",
    "conversations", "notifications", "custom_feasts", "push_subscriptions", "page_views", "page_content",
    "study_preferences", "study_positions", "study_sessions", "study_checkins", "study_reminders", "media_creations", "video_clips"];
  const historyIds: number[] = [];
  const postIds: number[] = [];
  const queueIds: number[] = [];
  const flagIds: number[] = [];
  const files = [["media", file], ["clips", file], ["upload", file], ["media", `tmp-${file}`]] as const;
  try {
    await insert("users", { id: owner });
    await insert("users", { id: other });
    const post = await insert("shared_posts", { user_id: owner, type: "note", title: "Owned", content: "private" });
    const retained = await insert("shared_posts", { user_id: other, type: "note", title: "Retained", content: "other", likes: 1 });
    postIds.push(post.id, retained.id);
    const reply = await insert("post_comments", { user_id: other, post_id: post.id, content: "dependent reply" });
    await insert("post_comments", { user_id: owner, post_id: retained.id, content: "my comment" });
    await insert("post_likes", { user_id: other, post_id: post.id });
    await insert("post_likes", { user_id: owner, post_id: retained.id });
    flagIds.push((await insert("flags", { reporter_id: other, target_type: "comment", target_id: reply.id, reason: "test" })).id);
    const retainedFlag = await insert("flags", { reporter_id: other, target_type: "post", target_id: retained.id, reason: "test", resolved_by: owner });
    flagIds.push(retainedFlag.id);
    const conversation = await insert("conversations", { user_id: owner, title: "private" });
    await insert("messages", { conversation_id: conversation.id, role: "user", content: "private" });
    const note = await insert("notes", { user_id: owner, book_id: 1, chapter: 1, verse: 1, content: "private" });
    await insert("highlights", { user_id: owner, book_id: 1, chapter: 1, verse: 1, color: "yellow" });
    await insert("bookmarks", { user_id: owner, book_id: 1, chapter: 1 });
    await insert("custom_feasts", { user_id: owner, name: "private", date: "2026-01-01" });
    await insert("push_subscriptions", { user_id: owner, endpoint: "https://example.invalid/test", p256dh: "test", auth: "test" });
    await insert("page_views", { user_id: owner, panel_id: "read" });
    await insert("page_content", { user_id: owner, page_id: "laws", section_id: "test", content: "private" });
    const setting = `user_location_${owner}`;
    await insert("app_settings", { key: setting, value: "{}" });
    const reminderSetting = `sundown_sabbath_begin_${owner}_2026-01-01`;
    const unrelatedSetting = `sundown_sabbath_begin_${other}_2026-01-01`;
    await insert("app_settings", { key: reminderSetting, value: "true" });
    await insert("app_settings", { key: unrelatedSetting, value: "true" });
    await insert("lexicon_study_rate_limits", { requester_key: `user:${owner}`, window_start: new Date(), request_count: 1 });
    await insert("study_preferences", { user_id: owner, timezone: "UTC" });
    for (const table of ["study_sessions", "study_positions"]) await insert(table, { user_id: owner, plan_id: "test", session_id: "session1" });
    await insert("study_checkins", { user_id: owner, plan_id: "test", local_date: "2026-01-01" });
    await insert("study_reminders", { user_id: owner, plan_id: "test", local_date: "2026-01-01", slot: 9 });
    await insert("notifications", { user_id: owner, type: "test", title: "test", message: "private" });
    await insert("notifications", { user_id: other, from_user_id: owner, type: "test", title: "test", message: "private" });
    await insert("notifications", { user_id: other, note_id: note.id, type: "test", title: "test", message: "shared note" });
    const keptNotification = await insert("notifications", { user_id: other, type: "test", title: "keep", message: "unrelated" });
    historyIds.push((await insert("history_entries", { title: id(), year: "test", sort_year: 1, description: "shared editorial content", added_by_user_id: owner, source: "user" })).id);
    await insert("media_creations", { user_id: owner, kind: "image", prompt: "private", file_path: file, input_files: JSON.stringify([file]) });
    await insert("video_clips", { user_id: owner, source_url: "https://example.invalid/test.mp4", start_sec: 0, end_sec: 1, mode: "manual", file_path: file });
    for (const [category, filename] of files) {
      const local = ownedFilePath(category, filename);
      await fs.mkdir(path.dirname(local), { recursive: true });
      await fs.writeFile(local, "disposable test file");
      await trackMediaFile(owner, category, filename, category !== "upload" && !filename.startsWith("tmp-"));
    }
    const ownerSids = [id(), id(), id()];
    await insert("sessions", { sid: ownerSids[0], sess: JSON.stringify({ passport: { user: { claims: { sub: owner } } } }), expire: new Date(Date.now() + 60_000) });
    await insert("sessions", { sid: ownerSids[1], sess: JSON.stringify({ userId: owner }), expire: new Date(Date.now() + 60_000) });
    await insert("sessions", { sid: ownerSids[2], sess: JSON.stringify({ passport: { user: owner } }), expire: new Date(Date.now() + 60_000) });
    const otherSid = id();
    await insert("sessions", { sid: otherSid, sess: JSON.stringify({ passport: { user: { claims: { sub: other } } } }), expire: new Date(Date.now() + 60_000) });
    const generation = await sessionAccountGeneration({ claims: { sub: owner } });
    assert.ok(generation);

    assert.equal((await deleteAppAccount(owner)).cleanupPending, true);
    assert.equal((await pool.query("SELECT id FROM users WHERE id=$1", [owner])).rowCount, 0);
    assert.equal((await pool.query("SELECT id FROM users WHERE id=$1", [other])).rowCount, 1);
    for (const table of privateTables) assert.equal(await count(table, owner), 0, table);
    assert.equal((await pool.query("SELECT id FROM messages WHERE conversation_id=$1", [conversation.id])).rowCount, 0);
    assert.equal((await pool.query("SELECT sid FROM sessions WHERE sid=ANY($1)", [ownerSids])).rowCount, 0);
    assert.equal((await pool.query("SELECT sid FROM sessions WHERE sid=$1", [otherSid])).rowCount, 1);
    assert.equal((await pool.query("SELECT likes FROM shared_posts WHERE id=$1", [retained.id])).rows[0].likes, 0);
    assert.equal((await pool.query("SELECT id FROM post_comments WHERE id=$1", [reply.id])).rowCount, 0);
    assert.equal((await pool.query("SELECT id FROM notifications WHERE id=$1", [keptNotification.id])).rowCount, 1);
    assert.equal((await pool.query("SELECT id FROM flags WHERE id=$1", [flagIds[0]])).rowCount, 0);
    assert.equal((await pool.query("SELECT resolved_by FROM flags WHERE id=$1", [retainedFlag.id])).rows[0].resolved_by, null);
    assert.equal((await pool.query("SELECT added_by_user_id FROM history_entries WHERE id=$1", [historyIds[0]])).rows[0].added_by_user_id, null);
    assert.equal((await pool.query("SELECT key FROM app_settings WHERE key=$1", [setting])).rowCount, 0);
    assert.equal((await pool.query("SELECT key FROM app_settings WHERE key=$1", [reminderSetting])).rowCount, 0);
    assert.equal((await pool.query("SELECT key FROM app_settings WHERE key=$1", [unrelatedSetting])).rowCount, 1);
    assert.equal((await pool.query("SELECT requester_key FROM lexicon_study_rate_limits WHERE requester_key=$1", [`user:${owner}`])).rowCount, 0);
    assert.equal(await sessionAccountGeneration({ claims: { sub: owner }, accountCreatedAt: generation }), null);
    // Fresh external login may create a new account, but old sessions stay invalid.
    await insert("users", { id: owner, created_at: new Date(Date.now() + 1000) });
    assert.equal(await sessionAccountGeneration({ claims: { sub: owner }, accountCreatedAt: generation }), null);
    let revived = false;
    await withOwnedMediaJob("media", 0, owner, async () => { revived = true; });
    assert.equal(revived, false);

    const queued = (await pool.query("SELECT * FROM media_file_cleanup WHERE filename=ANY($1)", [files.map(([, name]) => name)])).rows;
    queueIds.push(...queued.map(row => row.id));
    assert.equal(queued.length, 4);
    assert.ok(queued.every(row => row.pending && row.user_id === null));
    await processMediaCleanup(20, async () => { throw new Error("temporary provider failure"); }, file => fs.unlink(file), queueIds);
    const failed = (await pool.query("SELECT * FROM media_file_cleanup WHERE id=ANY($1)", [queueIds])).rows;
    assert.equal(failed.length, 2, "only remote failures remain");
    assert.ok(failed.every(row => row.attempts === 1 && row.last_error));
    await pool.query("UPDATE media_file_cleanup SET next_attempt_at=now() WHERE id=ANY($1)", [queueIds]);
    const deletedKeys: string[] = [];
    await processMediaCleanup(20, async key => { deletedKeys.push(key); }, file => fs.unlink(file), queueIds);
    assert.deepEqual(deletedKeys.sort(), [`clips/${file}`, `media/${file}`]);
    assert.equal((await pool.query("SELECT id FROM media_file_cleanup WHERE id=ANY($1)", [queueIds])).rowCount, 0);
    for (const [category, filename] of files) await assert.rejects(fs.access(ownedFilePath(category, filename)));
    await pool.query("DELETE FROM sessions WHERE sid=$1", [otherSid]);
  } finally {
    for (const userId of [owner, other]) {
      if ((await pool.query("SELECT id FROM users WHERE id=$1", [userId])).rowCount) await deleteAppAccount(userId);
    }
    await pool.query("DELETE FROM history_entries WHERE id=ANY($1)", [historyIds]);
    await pool.query("DELETE FROM flags WHERE id=ANY($1)", [flagIds]);
    await pool.query("DELETE FROM media_file_cleanup WHERE filename=ANY($1)", [files.map(([, name]) => name)]);
    for (const [category, filename] of files) await fs.unlink(ownedFilePath(category, filename)).catch(() => {});
  }
});

test("failed database deletion rolls back data, sessions, and the cleanup outbox", async () => {
  const userId = id();
  const sid = id();
  const filename = `rollback-${randomUUID()}.png`;
  try {
    await insert("users", { id: userId });
    await insert("study_preferences", { user_id: userId, timezone: "UTC" });
    await insert("sessions", { sid, sess: JSON.stringify({ passport: { user: { claims: { sub: userId } } } }), expire: new Date(Date.now() + 60000) });
    await trackMediaFile(userId, "media", filename);
    const failingPool = { connect: async () => {
      const client = await pool.connect();
      return new Proxy(client, { get(target, property) {
        if (property === "query") return (sql: string, values: any[]) => {
          if (sql === "DELETE FROM users WHERE id=$1") throw new Error("simulated database failure");
          return target.query(sql, values);
        };
        const value = Reflect.get(target, property);
        return typeof value === "function" ? value.bind(target) : value;
      } });
    } } as any;
    await assert.rejects(deleteAppAccount(userId, failingPool), /simulated/);
    assert.equal(await count("study_preferences", userId), 1);
    assert.equal((await pool.query("SELECT sid FROM sessions WHERE sid=$1", [sid])).rowCount, 1);
    const entry = (await pool.query("SELECT user_id,pending FROM media_file_cleanup WHERE filename=$1", [filename])).rows[0];
    assert.deepEqual(entry, { user_id: userId, pending: false });
    assert.ok(await sessionAccountGeneration({ claims: { sub: userId } }));
  } finally {
    await deleteAppAccount(userId);
    await pool.query("DELETE FROM media_file_cleanup WHERE filename=$1", [filename]);
  }
});

test("local removal failures retain a durable retry instead of discarding the file reference", async () => {
  const userId = id();
  const filename = `retry-${randomUUID()}.png`;
  let cleanupId: number | undefined;
  try {
    await insert("users", { id: userId });
    await trackMediaFile(userId, "media", filename, true);
    await deleteAppAccount(userId);
    cleanupId = (await pool.query("SELECT id FROM media_file_cleanup WHERE filename=$1", [filename])).rows[0].id;
    let remoteCalls = 0;
    await processMediaCleanup(1, async () => { remoteCalls++; }, async () => { throw new Error("permission denied"); }, [cleanupId!]);
    const retry = (await pool.query("SELECT * FROM media_file_cleanup WHERE id=$1", [cleanupId])).rows[0];
    assert.equal(retry.attempts, 1);
    assert.equal(retry.user_id, null);
    assert.equal(remoteCalls, 0);
    await pool.query("UPDATE media_file_cleanup SET next_attempt_at=now() WHERE id=$1", [cleanupId]);
    await processMediaCleanup(1, async () => { remoteCalls++; }, async () => {}, [cleanupId!]);
    assert.equal(remoteCalls, 1);
    assert.equal((await pool.query("SELECT id FROM media_file_cleanup WHERE id=$1", [cleanupId])).rowCount, 0);
  } finally {
    await pool.query("DELETE FROM media_file_cleanup WHERE filename=$1", [filename]);
    await pool.query("DELETE FROM users WHERE id=$1", [userId]);
  }
});

test("conflicting legacy file ownership never deletes another user's file", async () => {
  const owner = id(), other = id(), filename = `conflict-${randomUUID()}.png`;
  try {
    await insert("users", { id: owner });
    await insert("users", { id: other });
    for (const userId of [owner, other]) await insert("media_creations", { user_id: userId, kind: "image", prompt: "test", file_path: filename });
    await assert.rejects(deleteAppAccount(owner), (error: any) => error.status === 409);
    assert.equal(await count("media_creations", owner), 1);
    assert.equal(await count("media_creations", other), 1);
    assert.equal((await pool.query("SELECT id FROM media_file_cleanup WHERE filename=$1", [filename])).rowCount, 0);
  } finally {
    await pool.query("DELETE FROM media_creations WHERE user_id=ANY($1)", [[owner, other]]);
    for (const userId of [owner, other]) await deleteAppAccount(userId);
  }
});

test("active requests/jobs block deletion and cannot recreate an erased account", async () => {
  const userId = id();
  await insert("users", { id: userId });
  const release = await acquireAccountLease(userId);
  try {
    await assert.rejects(deleteAppAccount(userId), (error: any) => error.status === 409);
  } finally { await release(); }
  await deleteAppAccount(userId);
  await assert.rejects(acquireAccountLease(userId), (error: any) => error.status === 401);
  await assert.rejects(withOwnedMediaJob("media", 1, userId, async () => { assert.fail("deleted owner's job ran"); }));
});

test("a disconnected chat writer keeps its lease until its final private write settles", async () => {
  const userId = id();
  await insert("users", { id: userId });
  const conversation = await insert("conversations", { user_id: userId, title: "disconnected stream" });
  let finishStream!: () => void;
  let streamFinished!: () => void;
  const canFinish = new Promise<void>(resolve => { finishStream = resolve; });
  const finished = new Promise<void>(resolve => { streamFinished = resolve; });
  const app = express();
  installAccountRouteTracking(app);
  app.use((req: any, _res, next) => { req.dbUser = { id: userId }; next(); });
  app.use(guardAccountSession);
  // Same lifecycle as the real chat route: stream, await AI completion, persist.
  app.post("/chat-stream", async (_req, res) => {
    res.setHeader("Content-Type", "text/event-stream");
    res.write("data: first chunk\n\n");
    await canFinish;
    await insert("messages", { conversation_id: conversation.id, role: "assistant", content: "private assistant text" });
    res.end();
    streamFinished();
  });
  const server = app.listen(0, "127.0.0.1");
  await new Promise<void>(resolve => server.once("listening", resolve));
  try {
    const request = httpRequest(`http://127.0.0.1:${(server.address() as any).port}/chat-stream`, { method: "POST" });
    request.on("error", () => {});
    await new Promise<void>((resolve, reject) => {
      request.once("response", response => {
        response.once("data", () => { request.destroy(); resolve(); });
        response.on("error", () => {});
      });
      request.once("error", reject);
      request.end();
    });
    await delay(20); // Allow the server's socket-close event, not stream completion.
    await assert.rejects(deleteAppAccount(userId), (error: any) => error.status === 409);
    finishStream();
    await finished;
    // Unlock is asynchronous; wait for the settled writer's DB lease to release.
    let deleted = false;
    for (let attempt = 0; attempt < 100 && !deleted; attempt++) {
      try { await deleteAppAccount(userId); deleted = true; }
      catch (error: any) { if (error.status !== 409) throw error; await delay(10); }
    }
    assert.ok(deleted, "deletion succeeds after the disconnected writer settles");
    assert.equal((await pool.query("SELECT id FROM messages WHERE conversation_id=$1", [conversation.id])).rowCount, 0);
    assert.equal((await pool.query("SELECT id FROM users WHERE id=$1", [userId])).rowCount, 0);
  } finally {
    finishStream();
    await finished;
    await new Promise<void>(resolve => server.close(() => resolve()));
    if ((await pool.query("SELECT id FROM users WHERE id=$1", [userId])).rowCount) await deleteAppAccount(userId);
  }
});

test("repeated clip jobs reclaim source videos, partial downloads, and extracted audio", async () => {
  const userId = id();
  const filenames: string[] = [];
  await insert("users", { id: userId });
  try {
    for (let job = 0; job < 3; job++) {
      const release = await acquireAccountLease(userId);
      const jobFiles = [`src-${randomUUID()}.mp4`, `src-${randomUUID()}.mp4.part`, `src-${randomUUID()}-audio-000.mp3`];
      filenames.push(...jobFiles);
      try {
        await withTemporaryOwnedFiles(userId, "clips", async track => {
          for (const filename of jobFiles) {
            await track(filename);
            const file = ownedFilePath("clips", filename);
            await fs.mkdir(path.dirname(file), { recursive: true });
            await fs.writeFile(file, "disposable video");
          }
          const entries = (await pool.query("SELECT id FROM media_file_cleanup WHERE filename=ANY($1)", [jobFiles])).rows;
          await processMediaCleanup(20, async () => { assert.fail("temporary source reached remote storage"); }, file => fs.unlink(file), entries.map(row => row.id));
          for (const filename of jobFiles) await fs.access(ownedFilePath("clips", filename));
          if (job === 1) throw new Error("simulated clip job failure");
        }).catch(error => { if (job !== 1 || error.message !== "simulated clip job failure") throw error; });
      } finally { await release(); }
      for (const filename of jobFiles) await assert.rejects(fs.access(ownedFilePath("clips", filename)));
      assert.equal((await pool.query("SELECT id FROM media_file_cleanup WHERE filename=ANY($1)", [jobFiles])).rowCount, 0);
    }
  } finally {
    await pool.query("DELETE FROM media_file_cleanup WHERE filename=ANY($1)", [filenames]);
    for (const filename of filenames) await fs.unlink(ownedFilePath("clips", filename)).catch(() => {});
    await deleteAppAccount(userId);
  }
});

test("late session saves cannot restore a deleted account's identity or tokens", async () => {
  const userId = id();
  await insert("users", { id: userId });
  const generation = await sessionAccountGeneration({ claims: { sub: userId } });
  const data = { passport: { user: { claims: { sub: userId }, accountCreatedAt: generation } } };
  let finishSave!: () => void;
  let startedSave!: () => void;
  const started = new Promise<void>(resolve => { startedSave = resolve; });
  let saves = 0;
  const save = protectSessionWrites((_sid, _data, callback) => {
    saves++;
    finishSave = () => callback?.();
    startedSave();
  });
  const completed = new Promise<void>((resolve, reject) => save("test-session", data, error => error ? reject(error) : resolve()));
  await started;
  await assert.rejects(deleteAppAccount(userId), (error: any) => error.status === 409);
  finishSave();
  await completed;
  await deleteAppAccount(userId);
  await new Promise<void>((resolve, reject) => save("late-session", data, error => error ? reject(error) : resolve()));
  assert.equal(saves, 1, "late save was discarded, not persisted");
  // A fresh login does not authorize an earlier account generation's saves.
  await insert("users", { id: userId, created_at: new Date(Date.now() + 1000) });
  await new Promise<void>((resolve, reject) => save("old-generation", data, error => error ? reject(error) : resolve()));
  assert.equal(saves, 1);
  await deleteAppAccount(userId);
});

test("concurrent session saves reuse their request leases instead of exhausting the pool", async () => {
  const userId = id();
  await insert("users", { id: userId });
  const app = express();
  installAccountRouteTracking(app);
  app.use((req: any, _res, next) => { req.dbUser = { id: userId }; next(); });
  app.use(guardAccountSession);
  let arrived = 0, saved = 0;
  let startSaves!: () => void;
  const barrier = new Promise<void>(resolve => { startSaves = resolve; });
  const save = protectSessionWrites((_sid, _data, callback) => {
    saved++;
    setTimeout(() => callback?.(), 1);
  });
  app.post("/session-save", async (_req, res) => {
    if (++arrived === 8) startSaves();
    await barrier;
    await new Promise<void>((resolve, reject) => save(id(), { passport: { user: { claims: { sub: userId } } } }, error => error ? reject(error) : resolve()));
    res.json({ ok: true });
  });
  const server = app.listen(0, "127.0.0.1");
  await new Promise<void>(resolve => server.once("listening", resolve));
  try {
    const url = `http://127.0.0.1:${(server.address() as any).port}/session-save`;
    const responses = await Promise.all(Array.from({ length: 8 }, () => fetch(url, { method: "POST" })));
    assert.ok(responses.every(response => response.status === 200));
    assert.equal(saved, 8);
  } finally {
    startSaves();
    await new Promise<void>(resolve => server.close(() => resolve()));
    for (let attempt = 0; ; attempt++) {
      try { await deleteAppAccount(userId); break; }
      catch (error: any) { if (error.status !== 409 || attempt === 99) throw error; await delay(10); }
    }
  }
});

test("temporary-source cleanup failures and crashed jobs leave retryable references", async () => {
  const userId = id(), filename = `src-${randomUUID()}.mp4`;
  const crashed = `src-${randomUUID()}.mp4.part`;
  await insert("users", { id: userId });
  let release: (() => Promise<void>) | undefined = await acquireAccountLease(userId);
  try {
    // A directory causes unlink to fail deterministically without permissions tricks.
    await withTemporaryOwnedFiles(userId, "clips", async track => {
      await track(filename);
      await fs.mkdir(ownedFilePath("clips", filename), { recursive: true });
    });
    const entry = (await pool.query("SELECT * FROM media_file_cleanup WHERE filename=$1", [filename])).rows[0];
    assert.equal(entry.pending, true);
    assert.equal(entry.user_id, null);
    assert.equal(entry.attempts, 1);
    await fs.rmdir(ownedFilePath("clips", filename));
    await pool.query("UPDATE media_file_cleanup SET next_attempt_at=now() WHERE id=$1", [entry.id]);
    await processMediaCleanup(1, undefined, undefined, [entry.id]);
    assert.equal((await pool.query("SELECT id FROM media_file_cleanup WHERE id=$1", [entry.id])).rowCount, 0);

    await trackMediaFile(userId, "clips", crashed, false, pool, true);
    await fs.writeFile(ownedFilePath("clips", crashed), "partial source");
    await release();
    release = undefined;
    const orphan = (await pool.query("SELECT id FROM media_file_cleanup WHERE filename=$1", [crashed])).rows[0];
    await processMediaCleanup(1, undefined, undefined, [orphan.id]);
    await assert.rejects(fs.access(ownedFilePath("clips", crashed)));
    assert.equal((await pool.query("SELECT id FROM media_file_cleanup WHERE id=$1", [orphan.id])).rowCount, 0);
  } finally {
    await release?.();
    await fs.rmdir(ownedFilePath("clips", filename)).catch(() => {});
    await fs.unlink(ownedFilePath("clips", crashed)).catch(() => {});
    await pool.query("DELETE FROM media_file_cleanup WHERE filename=ANY($1)", [[filename, crashed]]);
    await deleteAppAccount(userId);
  }
});

test("only a confirmed authenticated non-admin can delete their own account", async () => {
  await ensureClerkDeletionQueue();
  const userId = id(), otherId = id(), adminId = id();
  await insert("users", { id: userId });
  await insert("users", { id: otherId });
  await insert("users", { id: adminId, is_admin: true });
  const app = express();
  installAccountRouteTracking(app);
  app.use(express.json());
  // Test-only authentication adapter. Never installed by the application.
  app.use(async (req: any, _res, next) => {
    const sub = req.headers["x-test-user"];
    req.dbUser = sub && (await pool.query("SELECT id,created_at AS \"createdAt\" FROM users WHERE id=$1", [sub])).rows[0];
    req.auth = Object.assign(() => ({ userId: sub ? `clerk-fixture-${sub}` : null, sessionId: sub ? "sess_fixture" : null, tokenType: "session_token", isAuthenticated: !!sub }),
      { [Symbol.for("@clerk/express.auth")]: true });
    next();
  });
  app.use(guardAccountSession);
  registerAuthRoutes(app, () => {});
  const server = app.listen(0, "127.0.0.1");
  await new Promise<void>(resolve => server.once("listening", resolve));
  const base = `http://127.0.0.1:${(server.address() as any).port}`;
  const request = (path: string, sub?: string, body?: unknown, method = "DELETE") => fetch(base + path, {
    method, headers: { "Content-Type": "application/json", ...(sub ? { "x-test-user": sub } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  try {
    assert.equal((await request("/api/auth/account", undefined, { confirm: true })).status, 401);
    assert.equal((await request("/api/auth/account", userId)).status, 400);
    assert.equal((await request("/api/auth/account", userId, { confirm: false })).status, 400);
    assert.equal((await request("/api/auth/account", userId, { confirm: true, userId: otherId })).status, 400);
    assert.equal((await request(`/api/admin/users/${otherId}`, userId)).status, 403);
    assert.equal((await request("/api/auth/account", adminId, { confirm: true })).status, 400);
    await assert.rejects(deleteAppAccount(adminId), (error: any) => error.status === 400);
    const response = await request("/api/auth/account", userId, { confirm: true });
    assert.equal(response.status, 200);
    assert.match(response.headers.get("set-cookie")!, /connect.sid=;/);
    assert.deepEqual(await response.json(), { success: true, cleanupPending: false });
    assert.equal((await request("/api/account", userId, undefined, "GET")).status, 401);
    assert.equal((await pool.query("SELECT 1 FROM clerk_account_cleanup WHERE clerk_user_id=$1", [`clerk-fixture-${userId}`])).rowCount, 1);
    assert.equal((await pool.query("SELECT id FROM users WHERE id=ANY($1)", [[otherId, adminId]])).rowCount, 2);
    assert.throws(() => ownedFilePath("media", "../someone-else.png"), /Unsafe/);
    assert.throws(() => ownedFilePath("clips", "/etc/passwd"), /Unsafe/);
  } finally {
    await new Promise<void>(resolve => server.close(() => resolve()));
    for (const sub of [userId, otherId]) if ((await pool.query("SELECT id FROM users WHERE id=$1", [sub])).rowCount) await deleteAppAccount(sub);
    await pool.query("DELETE FROM users WHERE id=$1", [adminId]);
    await pool.query("DELETE FROM clerk_account_cleanup WHERE clerk_user_id=$1", [`clerk-fixture-${userId}`]);
  }
});
