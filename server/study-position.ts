import type { PoolClient } from "pg";
import { pool } from "./db";
import { planSessions, studyPlan } from "./study-plan-data";
import { resolveStudySession } from "@shared/study-plan";
import { withStorePremium } from "./billing";

export class StudyPositionError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export async function getStudyPosition(userId: string, client: Pick<PoolClient, "query"> = pool) {
  const row = (await client.query(`SELECT u.is_admin,u.is_premium,u.created_at,p.session_id
    FROM users u LEFT JOIN study_positions p ON p.user_id=u.id AND p.plan_id=$2 WHERE u.id=$1`,
    [userId, studyPlan.id])).rows[0];
  const user = row ? await withStorePremium({
    id: userId, createdAt: row.created_at, isAdmin: row.is_admin, isPremium: row.is_premium,
  }) : null;
  const canSkipForward = !!(user?.isAdmin || user?.isPremium);
  return { canSkipForward, startSessionId: canSkipForward ? row?.session_id ?? null : null };
}

// Caller holds the user's study transaction lock. Roles always come from DB,
// never submitted flags or potentially stale login claims.
export async function setStudyPosition(client: PoolClient, userId: string, sessionId: string | null) {
  const position = await getStudyPosition(userId, client);
  if (!position.canSkipForward) throw new StudyPositionError(403, "Skipping ahead is available to premium and admin users.");
  if (sessionId === null) {
    await client.query("DELETE FROM study_positions WHERE user_id=$1 AND plan_id=$2", [userId, studyPlan.id]);
    return;
  }
  const target = planSessions.find(s => s.id === sessionId);
  if (!target) throw new StudyPositionError(400, "Choose a valid study session.");
  const completed = (await client.query("SELECT session_id FROM study_sessions WHERE user_id=$1 AND plan_id=$2", [userId, studyPlan.id])).rows.map(r => r.session_id as string);
  const currentId = resolveStudySession(planSessions, completed, position.startSessionId);
  const current = planSessions.find(s => s.id === currentId);
  if (!current || target.sequence <= current.sequence || completed.includes(target.id)) {
    throw new StudyPositionError(409, "Choose a later unfinished session.");
  }
  await client.query(`INSERT INTO study_positions(user_id,plan_id,session_id) VALUES($1,$2,$3)
    ON CONFLICT(user_id,plan_id) DO UPDATE SET session_id=excluded.session_id`, [userId, studyPlan.id, sessionId]);
}
