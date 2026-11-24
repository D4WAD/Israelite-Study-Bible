import type { Express } from "express";
import { z } from "zod";
import { pool } from "./db";
import { isAuthenticated } from "./replit_integrations/auth";
import { studyPlan, planSessions, mapStudyPlan } from "./study-plan-data";
import { studyLocalTime, validTimezone, resolveStudySession, type StudyState } from "@shared/study-plan";
import { getStudyPosition, setStudyPosition, StudyPositionError } from "./study-position";

const updateSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("preferences"), timezone: z.string().refine(validTimezone).optional(), remindersEnabled: z.boolean().optional() }),
  z.object({ action: z.literal("checkin"), completed: z.boolean() }),
  z.object({ action: z.literal("session"), sessionId: z.string().refine(id => planSessions.some(s => s.id === id)), completed: z.boolean() }),
  z.object({ action: z.literal("skip"), sessionId: z.string().refine(id => planSessions.some(s => s.id === id)).nullable() }),
]);

export async function getStudyState(userId: string): Promise<StudyState> {
  const pref = (await pool.query("SELECT timezone,reminders_enabled FROM study_preferences WHERE user_id=$1", [userId])).rows[0];
  const date = pref ? studyLocalTime(new Date(), pref.timezone).date : null;
  const [sessions, checkins, position] = await Promise.all([
    pool.query("SELECT session_id FROM study_sessions WHERE user_id=$1 AND plan_id=$2", [userId, studyPlan.id]),
    pool.query("SELECT id FROM study_checkins WHERE user_id=$1 AND plan_id=$2 AND local_date=$3", [userId, studyPlan.id, date]),
    getStudyPosition(userId),
  ]);
  const ids = sessions.rows.map(r => r.session_id as string);
  return { timezone: pref?.timezone || null, remindersEnabled: pref?.reminders_enabled ?? true,
    localDate: date, todayDone: checkins.rowCount! > 0, completedSessionIds: ids,
    currentSessionId: resolveStudySession(planSessions, ids, position.startSessionId),
    canSkipForward: position.canSkipForward, skippedAhead: !!position.startSessionId };
}

export function registerStudyPlanRoutes(app: Express) {
  app.get("/api/study-plan", async (_req, res, next) => {
    try {
      const [books, bounds] = await Promise.all([
        pool.query("SELECT id,name FROM books"),
        pool.query("SELECT book_id,chapter,min(verse)::int first_verse,max(verse)::int last_verse FROM verses GROUP BY book_id,chapter"),
      ]);
      res.json(mapStudyPlan(books.rows, bounds.rows));
    } catch (e) { next(e); }
  });
  app.get("/api/study-plan/progress", isAuthenticated, async (req: any, res, next) => {
    try { res.set("Cache-Control", "no-store").json(await getStudyState(req.user.claims.sub)); } catch (e) { next(e); }
  });
  app.post("/api/study-plan/progress", isAuthenticated, async (req: any, res, next) => {
    const parsed = updateSchema.safeParse(req.body);
    if (!parsed.success) { res.status(400).json({ message: "Choose a valid timezone, session, or completion value." }); return; }
    const userId: string = req.user.claims.sub;
    const input = parsed.data;
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      // Shared lock with scheduler serializes check-ins, preferences and dispatch.
      await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [`study:${userId}`]);
      if (input.action === "skip") {
        await setStudyPosition(client, userId, input.sessionId);
      } else if (input.action === "preferences") {
        const existing = (await client.query("SELECT * FROM study_preferences WHERE user_id=$1", [userId])).rows[0];
        if (!existing && !input.timezone) {
          await client.query("ROLLBACK");
          res.status(400).json({ message: "Set your timezone before enabling reminders." }); return;
        }
        await client.query(`INSERT INTO study_preferences(user_id,timezone,reminders_enabled) VALUES($1,$2,$3)
          ON CONFLICT(user_id) DO UPDATE SET timezone=$2,reminders_enabled=$3`,
          [userId, input.timezone ?? existing.timezone, input.remindersEnabled ?? existing?.reminders_enabled ?? true]);
      } else if (input.action === "session") {
        if (input.completed) await client.query("INSERT INTO study_sessions(user_id,plan_id,session_id) VALUES($1,$2,$3) ON CONFLICT DO NOTHING", [userId, studyPlan.id, input.sessionId]);
        else await client.query("DELETE FROM study_sessions WHERE user_id=$1 AND plan_id=$2 AND session_id=$3", [userId, studyPlan.id, input.sessionId]);
      } else {
        const pref = (await client.query("SELECT timezone FROM study_preferences WHERE user_id=$1", [userId])).rows[0];
        if (!pref) {
          await client.query("ROLLBACK");
          res.status(400).json({ message: "Set your timezone before marking today's study." }); return;
        }
        const date = studyLocalTime(new Date(), pref.timezone).date;
        if (input.completed) {
          await client.query("INSERT INTO study_checkins(user_id,plan_id,local_date) VALUES($1,$2,$3) ON CONFLICT DO NOTHING", [userId, studyPlan.id, date]);
          await client.query(`UPDATE notifications SET read=true WHERE id IN
            (SELECT notification_id FROM study_reminders WHERE user_id=$1 AND plan_id=$2 AND local_date=$3)`, [userId, studyPlan.id, date]);
        } else await client.query("DELETE FROM study_checkins WHERE user_id=$1 AND plan_id=$2 AND local_date=$3", [userId, studyPlan.id, date]);
      }
      await client.query("COMMIT");
      res.set("Cache-Control", "no-store").json(await getStudyState(userId));
    } catch (e) {
      await client.query("ROLLBACK");
      if (e instanceof StudyPositionError) res.status(e.status).json({ message: e.message });
      else next(e);
    }
    finally { client.release(); }
  });
}
