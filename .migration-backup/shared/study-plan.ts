export interface StudyReading {
  book_code: string;
  start_chapter: number;
  end_chapter: number;
  start_verse?: number;
  end_verse?: number;
  label: string;
  href: string | null;
  mappingNote?: string;
}
export interface StudySession {
  id: string;
  sequence: number;
  title: string;
  study_question?: string;
  placement_note?: string;
  readings: StudyReading[];
}
export interface StudyPlan {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  pacing: string;
  session_count: number;
  book_count: number;
  chapter_count: number;
  chronology_method: string;
  reference_mapping: string;
  eras: { id: string; title: string; sessions: StudySession[] }[];
}
export interface StudyState {
  timezone: string | null;
  remindersEnabled: boolean;
  localDate: string | null;
  todayDone: boolean;
  completedSessionIds: string[];
  currentSessionId: string | null;
  canSkipForward: boolean;
  skippedAhead: boolean;
}

// A saved position changes where study resumes, never the completion records.
// At the end, return to any earlier unfinished sessions rather than claiming
// that skipped sessions were completed.
export function resolveStudySession(
  sessions: { id: string; sequence: number }[],
  completedIds: string[],
  startSessionId: string | null = null,
): string | null {
  const start = sessions.find(s => s.id === startSessionId)?.sequence ?? 0;
  return (sessions.find(s => s.sequence >= start && !completedIds.includes(s.id)) ??
    sessions.find(s => !completedIds.includes(s.id)))?.id ?? null;
}

export function validTimezone(timezone: string): boolean {
  if (!timezone || timezone.length > 100) return false;
  try { new Intl.DateTimeFormat("en", { timeZone: timezone }).format(); return true; }
  catch { return false; }
}

export function studyLocalTime(now: Date, timezone: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(now);
  const value = (type: string) => parts.find(p => p.type === type)!.value;
  return { date: `${value("year")}-${value("month")}-${value("day")}`, hour: Number(value("hour")), minute: Number(value("minute")) };
}

// Only catch up within the scheduled hour: never send both slots or overnight alerts.
export function studyReminderSlot(now: Date, timezone: string): 9 | 19 | null {
  const { hour } = studyLocalTime(now, timezone);
  return hour === 9 ? 9 : hour === 19 ? 19 : null;
}
