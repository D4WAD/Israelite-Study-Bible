import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { pool } from "./db";
import { getStudyState } from "./study-plan-routes";
import { setStudyPosition } from "./study-position";
import { processStudyReminder } from "./study-reminders";
import { studyPlan } from "./study-plan-data";

test("premium and admin skip permissions, saved position, reset and reminders", async () => {
  const ids = ["free", "premium", "admin"].map(role => `study-position-test-${role}-${randomUUID()}`);
  const change = async (userId: string, target: string | null) => {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [`study:${userId}`]);
      await setStudyPosition(client, userId, target);
      await client.query("COMMIT");
    } catch (e) { await client.query("ROLLBACK"); throw e; }
    finally { client.release(); }
  };
  try {
    for (let i = 0; i < ids.length; i++) {
      await pool.query("INSERT INTO users(id,is_premium,is_admin) VALUES($1,$2,$3)", [ids[i], i === 1, i === 2]);
      await pool.query("INSERT INTO study_preferences(user_id,timezone) VALUES($1,'UTC')", [ids[i]]);
    }
    await assert.rejects(change(ids[0], "session-010"), (e: any) => e.status === 403);
    assert.equal((await getStudyState(ids[0])).canSkipForward, false);
    for (const id of ids.slice(1)) {
      const before = await getStudyState(id);
      assert.equal(before.canSkipForward, true);
      await change(id, "session-010");
      const skipped = await getStudyState(id);
      assert.equal(skipped.currentSessionId, "session-010");
      assert.equal(skipped.skippedAhead, true);
      assert.deepEqual(skipped.completedSessionIds, []);
      assert.equal(skipped.todayDone, before.todayDone);
      await assert.rejects(change(id, "session-001"), (e: any) => e.status === 409);
      await assert.rejects(change(id, "invalid"), (e: any) => e.status === 400);
      let reminderBody = "";
      await processStudyReminder(id, new Date("2026-07-02T09:00:00Z"), async (_id, payload) => {
        reminderBody = payload.body;
        return { configured: true, delivered: 1, failed: 0 };
      });
      assert.match(reminderBody, /Continue session 10:/);
      await pool.query("INSERT INTO study_sessions(user_id,plan_id,session_id) VALUES($1,$2,'session-010')", [id, studyPlan.id]);
      assert.equal((await getStudyState(id)).currentSessionId, "session-011");
      await change(id, null);
      assert.equal((await getStudyState(id)).currentSessionId, "session-001");
      assert.equal((await getStudyState(id)).skippedAhead, false);
      await assert.rejects(change(id, "session-010"), (e: any) => e.status === 409);
      await change(id, "session-112");
      await pool.query("INSERT INTO study_sessions(user_id,plan_id,session_id) VALUES($1,$2,'session-112')", [id, studyPlan.id]);
      assert.equal((await getStudyState(id)).currentSessionId, "session-001", "skipped sessions remain unfinished");
    }
    assert.equal((await getStudyState(ids[0])).currentSessionId, "session-001", "other user's place is unchanged");
    await change(ids[1], "session-020");
    await pool.query("UPDATE users SET is_premium=false WHERE id=$1", [ids[1]]);
    assert.equal((await getStudyState(ids[1])).currentSessionId, "session-001", "downgraded account cannot keep skipping");
    await assert.rejects(change(ids[1], "session-030"), (e: any) => e.status === 403);
  } finally {
    for (const table of ["study_positions", "study_checkins", "study_sessions", "study_reminders", "study_preferences", "notifications"]) {
      await pool.query(`DELETE FROM ${table} WHERE user_id=ANY($1::varchar[])`, [ids]);
    }
    await pool.query("DELETE FROM users WHERE id=ANY($1::varchar[])", [ids]);
    await pool.end();
  }
});
