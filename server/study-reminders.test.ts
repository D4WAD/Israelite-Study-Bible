import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { pool } from "./db";
import { processStudyReminder } from "./study-reminders";
import { planSessions, studyPlan } from "./study-plan-data";

// Real development persistence with isolated records and a fake delivery function.
// Never invoke the all-user tick and never send network push messages.
test("reminder persistence, dedupe, suppression, retries and self-paced progress", async () => {
  const userId = `study-test-${randomUUID()}`;
  let sends = 0;
  const deliver = async () => { sends++; return { configured: true, delivered: 1, failed: 0 }; };
  const morning = new Date("2026-07-02T14:00:00Z");
  const evening = new Date("2026-07-03T00:00:00Z");
  const count = async (table: "notifications" | "study_reminders") =>
    Number((await pool.query(`SELECT count(*) n FROM ${table} WHERE user_id=$1`, [userId])).rows[0].n);
  try {
    await pool.query("INSERT INTO study_preferences(user_id,timezone) VALUES($1,'America/Chicago')", [userId]);
    await Promise.all([processStudyReminder(userId, morning, deliver), processStudyReminder(userId, morning, deliver)]);
    assert.equal(sends, 1, "concurrent replicas send one slot");
    assert.equal(await count("notifications"), 1);
    assert.equal(await count("study_reminders"), 1);
    await pool.query("INSERT INTO study_checkins(user_id,plan_id,local_date) VALUES($1,$2,'2026-07-02')", [userId, studyPlan.id]);
    await processStudyReminder(userId, evening, deliver);
    assert.equal(sends, 1, "daily completion suppresses evening");
    assert.equal(Number((await pool.query("SELECT count(*) n FROM study_sessions WHERE user_id=$1", [userId])).rows[0].n), 0, "checkin never advances a session");
    await pool.query("DELETE FROM study_checkins WHERE user_id=$1", [userId]);
    await processStudyReminder(userId, evening, deliver);
    assert.equal(sends, 2, "undo re-enables the next unsent slot");
    await processStudyReminder(userId, new Date("2026-07-03T14:00:00Z"), async () => ({ configured: true, delivered: 0, failed: 1 }));
    assert.equal(await count("notifications"), 3);
    await processStudyReminder(userId, new Date("2026-07-03T14:01:00Z"), deliver);
    assert.equal(sends, 3, "transient push failure retries");
    assert.equal(await count("notifications"), 3, "retry does not duplicate in-app reminder");
    await pool.query("UPDATE study_preferences SET reminders_enabled=false WHERE user_id=$1", [userId]);
    await processStudyReminder(userId, new Date("2026-07-04T14:00:00Z"), deliver);
    assert.equal(sends, 3, "opt-out respected");
    await pool.query("UPDATE study_preferences SET reminders_enabled=true WHERE user_id=$1", [userId]);
    for (const s of planSessions) await pool.query("INSERT INTO study_sessions(user_id,plan_id,session_id) VALUES($1,$2,$3)", [userId, studyPlan.id, s.id]);
    await processStudyReminder(userId, new Date("2026-07-04T14:00:00Z"), deliver);
    assert.equal(sends, 3, "finished plan sends no more reminders");
  } finally {
    for (const table of ["study_checkins", "study_sessions", "study_reminders", "study_preferences", "notifications"]) {
      await pool.query(`DELETE FROM ${table} WHERE user_id=$1`, [userId]);
    }
    await pool.end();
  }
});
