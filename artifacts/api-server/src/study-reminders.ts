import { pool } from "./db";
import { sendPushToUser } from "./push";
import { planSessions, studyPlan } from "./study-plan-data";
import { studyLocalTime, studyReminderSlot, validTimezone, resolveStudySession } from "@shared/study-plan";
import { getStudyPosition } from "./study-position";

/** Per-user DB transaction lock prevents two replicas or a simultaneous check-in
 * from dispatching the same reminder. A crashed transaction rolls back the claim.
 * External push is at-least-once after a process crash; a stable tag replaces it
 * rather than stacking duplicate browser notifications.
 */
export async function processStudyReminder(userId: string, now: Date, deliver = sendPushToUser) {
  const client = await pool.connect();
  let committed = false;
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [`study:${userId}`]);
    const pref = (await client.query("SELECT timezone,reminders_enabled FROM study_preferences WHERE user_id=$1", [userId])).rows[0];
    if (!pref?.reminders_enabled || !validTimezone(pref.timezone)) return;
    const slot = studyReminderSlot(now, pref.timezone);
    if (slot === null) return;
    const { date, minute } = studyLocalTime(now, pref.timezone);
    const checkin = await client.query("SELECT id FROM study_checkins WHERE user_id=$1 AND plan_id=$2 AND local_date=$3", [userId, studyPlan.id, date]);
    if (checkin.rowCount) return;
    const completed = (await client.query("SELECT session_id FROM study_sessions WHERE user_id=$1 AND plan_id=$2", [userId, studyPlan.id])).rows.map(r => r.session_id);
    const position = await getStudyPosition(userId, client);
    const currentId = resolveStudySession(planSessions, completed, position.startSessionId);
    const current = planSessions.find(s => s.id === currentId);
    if (!current) return; // The full plan is finished.
    await client.query(`INSERT INTO study_reminders(user_id,plan_id,local_date,slot)
      VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING`, [userId, studyPlan.id, date, slot]);
    const reminder = (await client.query(`SELECT * FROM study_reminders WHERE user_id=$1 AND plan_id=$2 AND local_date=$3 AND slot=$4`,
      [userId, studyPlan.id, date, slot])).rows[0];
    const title = slot === 9 ? "Time for Bible study" : "Your Bible study reminder";
    const message = `Continue session ${current.sequence}: ${current.title}. Mark today's study done to stop today's reminders.`;
    if (!reminder.notification_id) {
      const notification = await client.query(`INSERT INTO notifications(user_id,type,title,message) VALUES($1,'study_reminder',$2,$3) RETURNING id`, [userId, title, message]);
      await client.query("UPDATE study_reminders SET notification_id=$2 WHERE id=$1", [reminder.id, notification.rows[0].id]);
    }
    if (!reminder.push_finished) {
      const result = await deliver(userId, { title, body: message, url: "/study-plan",
        tag: `study-${date}-${slot}`, renotify: false, ttl: Math.max(60, (60 - minute) * 60) });
      if (result.configured && result.delivered > 0 && result.failed === 0) {
        await client.query("UPDATE study_reminders SET push_finished=true WHERE id=$1", [reminder.id]);
      }
    }
    await client.query("COMMIT");
    committed = true;
  } finally {
    // Also releases locks on early returns; no user identifiers in logs.
    if (!committed) await client.query("ROLLBACK").catch(() => {});
    client.release();
  }
}

let running = false;
export async function runStudyReminderTick(now = new Date()) {
  if (running) return;
  running = true;
  try {
    let after = "";
    for (;;) {
      const batch = (await pool.query(`SELECT user_id FROM study_preferences WHERE reminders_enabled=true AND user_id>$1 ORDER BY user_id LIMIT 100`, [after])).rows;
      if (!batch.length) break;
      for (let i = 0; i < batch.length; i += 5) {
        await Promise.all(batch.slice(i, i + 5).map(async row => {
          try { await processStudyReminder(row.user_id, now); }
          catch { console.error("[study-reminders] A reminder could not be processed; it will retry within the scheduled hour."); }
        }));
      }
      after = batch[batch.length - 1].user_id;
    }
  } finally { running = false; }
}

export function startStudyReminderScheduler() {
  // Never send real users notifications from previews, tests, or local builds.
  if (process.env.NODE_ENV !== "production") return;
  const tick = () => runStudyReminderTick().catch(() => console.error("[study-reminders] Scheduler unavailable; retrying next minute."));
  setTimeout(tick, 15_000).unref();
  setInterval(tick, 60_000).unref();
}
