import { test } from "node:test";
import assert from "node:assert/strict";
import { studyLocalTime, studyReminderSlot, validTimezone, resolveStudySession } from "../shared/study-plan";
import { mapStudyPlan, planSessions, studyPlan, STUDY_BOOK_NAMES } from "./study-plan-data";

test("uploaded plan has 112 unique ordered sessions and explicit book mappings", () => {
  assert.equal(planSessions.length, 112);
  assert.equal(new Set(planSessions.map(s => s.id)).size, 112);
  assert.deepEqual(planSessions.map(s => s.sequence), Array.from({ length: 112 }, (_, i) => i + 1));
  for (const s of planSessions) for (const r of s.readings) assert.ok(STUDY_BOOK_NAMES[r.book_code], r.book_code);
});

test("skip position preserves unfinished sessions and returns to them at the end", () => {
  assert.equal(resolveStudySession(planSessions, [], "session-010"), "session-010");
  assert.equal(resolveStudySession(planSessions, ["session-010"], "session-010"), "session-011");
  assert.equal(resolveStudySession(planSessions, ["session-112"], "session-112"), "session-001");
  assert.equal(resolveStudySession(planSessions, [], "invalid"), "session-001");
  assert.equal(resolveStudySession(planSessions, planSessions.map(s => s.id), "session-010"), null);
});

test("reminders use local times across zones and DST", () => {
  assert.equal(studyReminderSlot(new Date("2026-01-02T15:00:00Z"), "America/Chicago"), 9);
  assert.equal(studyReminderSlot(new Date("2026-07-02T14:00:00Z"), "America/Chicago"), 9);
  assert.equal(studyReminderSlot(new Date("2026-07-03T00:00:00Z"), "America/Chicago"), 19);
  assert.equal(studyReminderSlot(new Date("2026-07-02T03:30:00Z"), "Asia/Kolkata"), 9);
  assert.equal(studyReminderSlot(new Date("2026-03-08T13:59:00Z"), "America/New_York"), 9);
  assert.equal(studyReminderSlot(new Date("2026-11-01T14:00:00Z"), "America/New_York"), 9);
});

test("no stale overnight or dual-slot catchup; local dates cross UTC midnight", () => {
  for (const hour of [0, 8, 10, 18, 20, 23]) {
    assert.equal(studyReminderSlot(new Date(`2026-07-02T${String(hour).padStart(2, "0")}:00:00Z`), "UTC"), null);
  }
  assert.equal(studyLocalTime(new Date("2026-07-03T00:00:00Z"), "America/Chicago").date, "2026-07-02");
  assert.equal(studyLocalTime(new Date("2026-07-02T16:00:00Z"), "Asia/Tokyo").date, "2026-07-03");
  assert.equal(validTimezone("Not/AZone"), false);
  assert.equal(validTimezone(""), false);
});

test("reference mapping fails closed and preserves supplied verse bounds", () => {
  const missing = mapStudyPlan([], []);
  assert.equal(missing.eras[0].sessions[0].readings[0].href, null);
  const r = mapStudyPlan([{ id: 1, name: "Genesis (Bara'ahshayath)" }], Array.from({ length: 11 }, (_, i) => ({
    book_id: 1, chapter: i + 1, first_verse: 1, last_verse: 100,
  }))).eras[0].sessions[0].readings[0];
  assert.equal(r.href, "/?book=1&chapter=1");
  const additions = missing.eras.flatMap(e => e.sessions).flatMap(s => s.readings).find(r => r.book_code === "AddEsth");
  assert.match(additions!.label, /10:4–10:13/);
  assert.equal(missing.id, studyPlan.id);
});
