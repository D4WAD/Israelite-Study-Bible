import { useMemo, useState } from "react";
import { Link } from "wouter";
import {
  AlarmClock,
  ArrowDownRight,
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Clock3,
  Compass,
  Globe2,
  LoaderCircle,
  LockKeyhole,
  RotateCcw,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { StudyNavigation } from "@/components/study-navigation";
import {
  useStudyPlan,
  useStudyProgress,
  useUpdateStudyProgress,
} from "@/hooks/use-study-plan";
import { useLanguage } from "@/lib/i18n";
import { validTimezone, type StudyReading, type StudySession } from "@shared/study-plan";

type Language = "en" | "es";

const copy = {
  en: {
    eyebrow: "A steady walk through scripture",
    title: "Study the story\nin its own time.",
    intro: "A self-paced chronological journey through the Bible and Apocrypha. Return to a passage, sit with its question, and continue when you are ready.",
    allUsers: "Free for everyone",
    sessions: "sessions",
    books: "books",
    chapters: "chapters",
    method: "Chronology",
    next: "Your next session",
    allDone: "You have completed every session",
    allDoneNote: "The whole journey is here whenever you want to revisit a passage.",
    continue: "Continue the journey",
    browse: "Browse the full plan",
    completed: "Completed",
    markComplete: "Mark session complete",
    undoSession: "Undo completion",
    read: "Readings",
    reflect: "Study question",
    placement: "Placement note",
    openChapter: "Open first chapter",
    chapterNote: "This link opens the first chapter only. Use the full reference above to read the complete assigned range.",
    noLink: "Reading link unavailable",
    mapping: "Reference note",
    signInTitle: "Keep your place",
    signIn: "Sign in to save session progress, today's check-in, and reminder preferences. You can browse the whole plan without an account.",
    signInAction: "Sign in to save progress",
    today: "Today, in your own time",
    todaySub: "A daily check-in is separate from completing a session. Checking in pauses today's reminders; it never advances your place in the plan.",
    checkedToday: "Today is checked in",
    checkToday: "Mark today's study done",
    undoToday: "Undo today's check-in",
    reminderTitle: "A gentle nudge, on your time",
    reminderCopy: "Choose an IANA timezone and save your preference. Reminders are scheduled for 9:00 AM and 7:00 PM local time while enabled.",
    timezone: "IANA timezone",
    timezonePlaceholder: "For example, America/New_York",
    detect: "Use this device's timezone",
    detected: "Detected",
    saveTimezone: "Save timezone",
    timezoneMissing: "Your saved timezone is not set yet. Add a valid IANA timezone to turn reminders on.",
    timezoneInvalid: "That timezone is not valid. Enter an IANA timezone such as America/New_York or Europe/Madrid.",
    timezoneSaved: "Timezone saved.",
    reminderOn: "Reminders are on",
    reminderOff: "Reminders are paused",
    turnOn: "Resume reminders",
    turnOff: "Pause reminders",
    scheduling: "The updated app must be published with always-on hosting to deliver reminders while you are away.",
    permission: "Phone notifications also need browser permission.",
    phoneLink: "Manage phone notifications",
    planDetails: "About this journey",
    methodLabel: "Chronology method",
    mappingLabel: "Reference mapping",
    loadingPlan: "Opening the study plan…",
    loadingProgress: "Loading your saved place…",
    planError: "The study plan could not be loaded.",
    progressError: "Your saved progress could not be loaded. Your plan is still available to browse.",
    retry: "Try again",
    offline: "You appear to be offline. Reconnect to load the plan and save progress.",
    saving: "Saving…",
    saveFailed: "That change could not be saved. Please try again.",
    saved: "Saved",
    expand: "Show sessions",
    collapse: "Hide sessions",
    progress: "Journey progress",
    completeOf: "of",
    noQuestion: "Read slowly and notice what the passage reveals.",
    skipTitle: "Skip forward",
    skipNote: "Premium and admin users can choose a later session. Earlier sessions stay unfinished, and today's check-in stays unchanged.",
    skipNext: "Skip to next session",
    skipChoose: "Choose a later session",
    skipGo: "Go to session",
    skipReturn: "Return to first unfinished session",
    skipSaved: "Study position saved.",
  },
  es: {
    eyebrow: "Un camino constante por las Escrituras",
    title: "Estudia la historia\nen su propio tiempo.",
    intro: "Un recorrido cronológico y a tu ritmo por la Biblia y los libros apócrifos. Vuelve a un pasaje, considera su pregunta y continúa cuando estés listo.",
    allUsers: "Gratis para todos",
    sessions: "sesiones",
    books: "libros",
    chapters: "capítulos",
    method: "Cronología",
    next: "Tu próxima sesión",
    allDone: "Has completado todas las sesiones",
    allDoneNote: "Todo el recorrido estará aquí cuando quieras volver a un pasaje.",
    continue: "Continuar el recorrido",
    browse: "Explorar todo el plan",
    completed: "Completada",
    markComplete: "Marcar sesión como completada",
    undoSession: "Deshacer finalización",
    read: "Lecturas",
    reflect: "Pregunta de estudio",
    placement: "Nota de ubicación",
    openChapter: "Abrir primer capítulo",
    chapterNote: "Este enlace abre solo el primer capítulo. Usa la referencia completa para leer todo el rango asignado.",
    noLink: "Enlace de lectura no disponible",
    mapping: "Nota de referencia",
    signInTitle: "Guarda tu lugar",
    signIn: "Inicia sesión para guardar el progreso, la lectura de hoy y tus recordatorios. Puedes explorar todo el plan sin una cuenta.",
    signInAction: "Iniciar sesión para guardar",
    today: "Hoy, a tu propio ritmo",
    todaySub: "La lectura diaria es independiente de completar una sesión. Marcarla detiene los recordatorios de hoy; nunca avanza tu lugar en el plan.",
    checkedToday: "Hoy ya está marcado",
    checkToday: "Marcar hoy como completado",
    undoToday: "Deshacer la lectura de hoy",
    reminderTitle: "Un recordatorio a tu hora",
    reminderCopy: "Elige una zona horaria IANA y guarda tu preferencia. Los recordatorios se programan a las 9:00 y 19:00, hora local, mientras estén activos.",
    timezone: "Zona horaria IANA",
    timezonePlaceholder: "Por ejemplo, America/New_York",
    detect: "Usar la zona horaria de este dispositivo",
    detected: "Detectada",
    saveTimezone: "Guardar zona horaria",
    timezoneMissing: "Aún no has guardado una zona horaria. Añade una zona IANA válida para activar los recordatorios.",
    timezoneInvalid: "La zona horaria no es válida. Escribe una zona IANA como America/New_York o Europe/Madrid.",
    timezoneSaved: "Zona horaria guardada.",
    reminderOn: "Recordatorios activos",
    reminderOff: "Recordatorios pausados",
    turnOn: "Reanudar recordatorios",
    turnOff: "Pausar recordatorios",
    scheduling: "La aplicación actualizada debe publicarse con alojamiento permanente para enviar recordatorios cuando no la estés usando.",
    permission: "Las notificaciones del teléfono también requieren permiso del navegador.",
    phoneLink: "Administrar notificaciones del teléfono",
    planDetails: "Sobre este recorrido",
    methodLabel: "Método cronológico",
    mappingLabel: "Correspondencia de referencias",
    loadingPlan: "Abriendo el plan de estudio…",
    loadingProgress: "Cargando tu lugar guardado…",
    planError: "No se pudo cargar el plan de estudio.",
    progressError: "No se pudo cargar tu progreso. Aún puedes explorar el plan.",
    retry: "Intentar de nuevo",
    offline: "Parece que no tienes conexión. Reconéctate para cargar el plan y guardar tu progreso.",
    saving: "Guardando…",
    saveFailed: "No se pudo guardar el cambio. Inténtalo de nuevo.",
    saved: "Guardado",
    expand: "Mostrar sesiones",
    collapse: "Ocultar sesiones",
    progress: "Progreso del recorrido",
    completeOf: "de",
    noQuestion: "Lee despacio y observa lo que revela el pasaje.",
    skipTitle: "Saltar hacia adelante",
    skipNote: "Los usuarios premium y administradores pueden elegir una sesión posterior. Las anteriores siguen pendientes y el registro de hoy no cambia.",
    skipNext: "Saltar a la siguiente sesión",
    skipChoose: "Elegir una sesión posterior",
    skipGo: "Ir a la sesión",
    skipReturn: "Volver a la primera sesión pendiente",
    skipSaved: "Posición de estudio guardada.",
  },
} satisfies Record<Language, Record<string, string>>;

function fullReference(reading: StudyReading) {
  return reading.label;
}

function SessionCard({
  session,
  done,
  current,
  authenticated,
  guest,
  pending,
  onToggle,
  t,
}: {
  session: StudySession;
  done: boolean;
  current: boolean;
  authenticated: boolean;
  guest: boolean;
  pending: boolean;
  onToggle: (session: StudySession, completed: boolean) => void;
  t: Record<string, string>;
}) {
  return (
    <article
      id={`session-${session.sequence}`}
      className={`group rounded-2xl border transition-colors duration-200 ${
        current
          ? "border-primary/35 bg-primary/[0.045] shadow-sm"
          : "border-border/65 bg-card/65 hover:bg-card"
      }`}
    >
      <div className="p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <div className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
            done ? "bg-primary text-primary-foreground" : current ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"
          }`}>
            {done ? <Check className="h-4 w-4" aria-hidden="true" /> : <span className="font-mono text-xs">{String(session.sequence).padStart(2, "0")}</span>}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-serif text-lg leading-snug text-foreground">{session.title}</h3>
              {current && (
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-primary">
                  {t.next}
                </span>
              )}
              {done && <span className="text-xs text-primary">{t.completed}</span>}
            </div>
            {session.placement_note && (
              <p className="mt-2 border-l-2 border-primary/25 pl-3 text-sm leading-relaxed text-muted-foreground">
                <span className="font-medium text-foreground/80">{t.placement}: </span>
                {session.placement_note}
              </p>
            )}
          </div>
          {!guest ? (
            <button
              type="button"
              onClick={() => onToggle(session, !done)}
              disabled={pending || !authenticated}
              aria-label={done ? `${t.undoSession}: ${session.title}` : `${t.markComplete}: ${session.title}`}
              title={!authenticated ? t.progressError : undefined}
              className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-wait disabled:opacity-60 ${
                done ? "border-primary/25 text-primary hover:bg-primary/10" : "border-border text-muted-foreground hover:border-primary/40 hover:text-primary"
              }`}
            >
              {pending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : !authenticated ? <LockKeyhole className="h-4 w-4" /> : done ? <RotateCcw className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
            </button>
          ) : (
            <a href="/api/login" className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary" aria-label={t.signInAction}>
              <LockKeyhole className="h-4 w-4" />
            </a>
          )}
        </div>

        <div className="mt-4 rounded-xl bg-background/75 px-3.5 py-3 sm:ml-12">
          <p className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            <BookOpen className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            {t.read}
          </p>
          <ul className="space-y-2">
            {session.readings.map((reading, index) => (
              <li key={`${reading.book_code}-${reading.start_chapter}-${index}`} className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between">
                <span className="text-sm font-medium leading-relaxed text-foreground">{fullReference(reading)}</span>
                {reading.href ? (
                  <a
                    href={reading.href}
                    className="inline-flex min-h-8 shrink-0 items-center gap-1.5 self-start rounded-lg px-2 text-xs font-medium text-primary underline-offset-4 hover:bg-primary/5 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:self-auto"
                  >
                    {t.openChapter}<ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="text-xs text-muted-foreground">{t.noLink}</span>
                )}
                {reading.mappingNote && (
                  <span className="basis-full text-xs leading-relaxed text-muted-foreground">
                    <span className="font-medium">{t.mapping}: </span>{reading.mappingNote}
                  </span>
                )}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{t.chapterNote}</p>
        </div>

        <div className="mt-4 sm:ml-12">
          <p className="mb-1.5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            {t.reflect}
          </p>
          <p className="font-serif text-base italic leading-relaxed text-foreground/85">
            {session.study_question || t.noQuestion}
          </p>
        </div>
      </div>
    </article>
  );
}

export default function StudyPlanPage() {
  const { language } = useLanguage();
  const { user } = useAuth();
  const t = copy[language === "es" ? "es" : "en"];
  const planQuery = useStudyPlan();
  const progressQuery = useStudyProgress();
  const update = useUpdateStudyProgress();
  const plan = planQuery.data;
  const state = progressQuery.data;
  const [expandedEras, setExpandedEras] = useState<Record<string, boolean>>({});
  const [timezoneDraft, setTimezoneDraft] = useState<string | null>(null);
  const [timezoneError, setTimezoneError] = useState("");
  const [timezoneSaved, setTimezoneSaved] = useState(false);
  const [actionError, setActionError] = useState("");
  const [skipTarget, setSkipTarget] = useState("");
  const [skipSaved, setSkipSaved] = useState(false);

  const sessions = useMemo(() => plan?.eras.flatMap((era) => era.sessions) ?? [], [plan]);
  const doneIds = state?.completedSessionIds ?? [];
  const currentSession = state
    ? sessions.find(session => session.id === state.currentSessionId) ?? null
    : sessions.find(session => !doneIds.includes(session.id)) ?? null;
  const laterSessions = currentSession
    ? sessions.filter(session => session.sequence > currentSession.sequence && !doneIds.includes(session.id))
    : [];
  const completeCount = sessions.filter((session) => doneIds.includes(session.id)).length;
  const percentDone = sessions.length ? Math.round((completeCount / sessions.length) * 100) : 0;

  const isPendingFor = (sessionId: string) =>
    update.isPending &&
    update.variables?.action === "session" &&
    update.variables.sessionId === sessionId;

  const submitUpdate = (payload: Parameters<typeof update.mutate>[0]) => {
    setActionError("");
    setSkipSaved(false);
    update.mutate(payload, {
      onError: () => setActionError(t.saveFailed),
      onSuccess: () => {
        if (payload.action === "skip") {
          setSkipTarget("");
          setSkipSaved(true);
        }
      },
    });
  };

  const toggleSession = (session: StudySession, completed: boolean) => {
    submitUpdate({ action: "session", sessionId: session.id, completed });
  };

  const saveTimezone = () => {
    const value = (timezoneDraft ?? savedTimezone).trim();
    if (!validTimezone(value)) {
      setTimezoneError(t.timezoneInvalid);
      setTimezoneSaved(false);
      return;
    }
    setTimezoneError("");
    setTimezoneSaved(false);
    update.mutate({ action: "preferences", timezone: value }, {
      onSuccess: () => {
        setTimezoneSaved(true);
        setActionError("");
      },
      onError: () => setActionError(t.saveFailed),
    });
  };

  const setReminderPreference = (enabled: boolean) => {
    if (enabled && !state?.timezone) {
      setTimezoneError(t.timezoneMissing);
      return;
    }
    submitUpdate({ action: "preferences", remindersEnabled: enabled });
  };

  const detectTimezone = () => {
    const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (detected && validTimezone(detected)) {
      setTimezoneDraft(detected);
      setTimezoneError("");
      setTimezoneSaved(false);
    } else {
      setTimezoneError(t.timezoneInvalid);
    }
  };

  if (planQuery.isLoading) {
    return (
      <main className="mx-auto min-h-[70dvh] max-w-6xl px-4 py-8 sm:px-8 lg:py-12" aria-busy="true">
        <div className="mb-8 h-5 w-44 animate-pulse rounded bg-muted" />
        <div className="h-44 animate-pulse rounded-3xl bg-muted/70" />
        <div className="mt-8 space-y-3">{[0, 1, 2].map((item) => <div key={item} className="h-32 animate-pulse rounded-2xl bg-muted/60" />)}</div>
      </main>
    );
  }

  if (planQuery.isError || !plan) {
    return (
      <main className="mx-auto flex min-h-[70dvh] max-w-3xl flex-col justify-center px-4 py-12 sm:px-8">
        <div className="rounded-3xl border border-destructive/20 bg-card p-6 shadow-sm sm:p-9">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive"><BookOpen className="h-5 w-5" /></div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">{t.eyebrow}</p>
          <h1 className="mt-2 font-serif text-3xl">{t.planError}</h1>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">{typeof navigator !== "undefined" && !navigator.onLine ? t.offline : t.planError}</p>
          <button type="button" onClick={() => planQuery.refetch()} className="mt-6 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{t.retry}</button>
        </div>
      </main>
    );
  }

  const savedTimezone = state?.timezone ?? "";

  return (
    <main className="mx-auto min-h-[70dvh] max-w-6xl px-4 pb-16 pt-7 sm:px-8 lg:pb-20 lg:pt-10">
      <StudyNavigation />
      <div className="mb-6 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
        <Compass className="h-4 w-4 text-primary" aria-hidden="true" />
        {t.eyebrow}
      </div>

      <section className="relative overflow-hidden rounded-[1.75rem] border border-primary/15 bg-card px-5 py-7 shadow-sm sm:px-9 sm:py-10 lg:px-12 lg:py-12">
        <div className="pointer-events-none absolute -right-14 -top-20 h-64 w-64 rounded-full border border-primary/10" />
        <div className="pointer-events-none absolute -right-2 -top-8 h-44 w-44 rounded-full border border-primary/10" />
        <div className="relative grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/[0.06] px-3 py-1.5 text-xs font-medium text-primary">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              {t.allUsers}
            </div>
            <h1 className="whitespace-pre-line font-serif text-4xl leading-[1.04] tracking-tight text-foreground sm:text-5xl lg:text-6xl">{plan.title || t.title}</h1>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">{plan.description || t.intro}</p>
            <p className="mt-3 max-w-2xl font-serif text-base italic leading-relaxed text-foreground/75">{plan.subtitle}</p>
          </div>
          <div className="rounded-2xl border border-border/60 bg-background/75 p-4 sm:p-5">
            <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{t.progress}</p>
            <div className="mb-3 flex items-end justify-between gap-3">
              <span className="font-serif text-3xl leading-none">{completeCount}<span className="px-1.5 text-muted-foreground/60">/</span>{sessions.length || plan.session_count}</span>
              <span className="text-sm text-muted-foreground">{t.completeOf} {t.sessions}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div className="h-full origin-left rounded-full bg-primary transition-transform duration-500" style={{ transform: `scaleX(${percentDone / 100})` }} />
            </div>
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span>{plan.session_count} {t.sessions}</span><span>{plan.book_count} {t.books}</span><span>{plan.chapter_count} {t.chapters}</span>
            </div>
          </div>
        </div>
      </section>

      {!user ? (
        <section className="mt-5 flex flex-col gap-4 rounded-2xl border border-primary/20 bg-primary/[0.045] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 rounded-xl bg-primary/10 p-2 text-primary"><LockKeyhole className="h-4 w-4" /></div>
            <div><h2 className="font-serif text-lg">{t.signInTitle}</h2><p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">{t.signIn}</p></div>
          </div>
          <a href="/api/login" className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{t.signInAction}</a>
        </section>
      ) : progressQuery.isLoading ? (
        <div className="mt-5 flex items-center gap-3 rounded-2xl border border-border/60 bg-card/70 px-4 py-4 text-sm text-muted-foreground" aria-live="polite">
          <LoaderCircle className="h-4 w-4 animate-spin text-primary" />{t.loadingProgress}
        </div>
      ) : progressQuery.isError ? (
        <section className="mt-5 rounded-2xl border border-destructive/20 bg-card p-4 sm:p-5" role="alert">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm leading-relaxed text-muted-foreground">{typeof navigator !== "undefined" && !navigator.onLine ? t.offline : t.progressError}</p>
            <button type="button" onClick={() => progressQuery.refetch()} className="inline-flex min-h-9 items-center justify-center rounded-lg border border-border px-3 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{t.retry}</button>
          </div>
        </section>
      ) : null}

      {actionError && <p className="mt-4 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">{actionError}</p>}

      {user && state && (
        <section className="mt-5 grid gap-4 lg:grid-cols-[0.88fr_1.12fr]">
          <div className={`rounded-2xl border p-5 sm:p-6 ${state.todayDone ? "border-primary/25 bg-primary/[0.045]" : "border-border/65 bg-card/75"}`}>
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-primary/10 p-2.5 text-primary"><CheckCircle2 className="h-5 w-5" /></div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">{t.today}</p>
                <h2 className="mt-1 font-serif text-xl">{state.todayDone ? t.checkedToday : t.checkToday}</h2>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{t.todaySub}</p>
            <button
              type="button"
              onClick={() => submitUpdate({ action: "checkin", completed: !state.todayDone })}
              disabled={update.isPending}
              className="mt-5 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-primary/25 bg-primary/[0.07] px-4 text-sm font-semibold text-primary transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60 sm:w-auto"
            >
              {update.isPending && update.variables?.action === "checkin" ? <LoaderCircle className="h-4 w-4 animate-spin" /> : state.todayDone ? <RotateCcw className="h-4 w-4" /> : <Check className="h-4 w-4" />}
              {state.todayDone ? t.undoToday : t.checkToday}
            </button>
          </div>

          <div className="rounded-2xl border border-border/65 bg-card/75 p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-primary/10 p-2.5 text-primary"><AlarmClock className="h-5 w-5" /></div>
              <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">{t.reminderTitle}</p><p className="mt-1 text-sm leading-relaxed text-muted-foreground">{t.reminderCopy}</p></div>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto]">
              <div>
                <label htmlFor="study-timezone" className="mb-1.5 block text-xs font-semibold text-foreground">{t.timezone}</label>
                <input
                  id="study-timezone"
                  value={timezoneDraft ?? savedTimezone}
                  onChange={(event) => {
                    setTimezoneDraft(event.target.value);
                    setTimezoneError("");
                    setTimezoneSaved(false);
                  }}
                  placeholder={t.timezonePlaceholder}
                  autoComplete="off"
                  spellCheck={false}
                  className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none transition-shadow placeholder:text-muted-foreground/65 focus-visible:ring-2 focus-visible:ring-ring"
                  aria-invalid={!!timezoneError}
                  aria-describedby={timezoneError ? "timezone-error" : "timezone-help"}
                />
              </div>
              <button type="button" onClick={detectTimezone} className="mt-auto inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border px-3 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <Globe2 className="h-4 w-4 text-primary" />{t.detect}
              </button>
            </div>
            <p id={timezoneError ? "timezone-error" : "timezone-help"} className={`mt-2 text-xs leading-relaxed ${timezoneError ? "text-destructive" : "text-muted-foreground"}`} role={timezoneError ? "alert" : undefined}>
              {timezoneError || (savedTimezone ? `${t.detected}: ${savedTimezone}` : t.timezoneMissing)}
            </p>
            <div className="mt-4 flex flex-col gap-3 border-t border-border/50 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={saveTimezone}
                disabled={update.isPending}
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
              >
                {update.isPending && update.variables?.action === "preferences" && update.variables.timezone ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                {timezoneSaved ? t.saved : t.saveTimezone}
              </button>
              <div className="flex items-center justify-between gap-3">
                <span className={`text-xs font-medium ${state.remindersEnabled ? "text-primary" : "text-muted-foreground"}`}>{state.remindersEnabled ? t.reminderOn : t.reminderOff}</span>
                <button
                  type="button"
                  onClick={() => setReminderPreference(!state.remindersEnabled)}
                  disabled={update.isPending || (!state.timezone && !state.remindersEnabled)}
                  className="inline-flex min-h-9 items-center gap-2 rounded-lg px-2.5 text-xs font-semibold text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-45"
                  aria-pressed={state.remindersEnabled}
                >
                  {update.isPending && update.variables?.action === "preferences" && update.variables.remindersEnabled !== undefined ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : state.remindersEnabled ? <ArrowDownRight className="h-3.5 w-3.5" /> : <ArrowUpRight className="h-3.5 w-3.5" />}
                  {state.remindersEnabled ? t.turnOff : t.turnOn}
                </button>
              </div>
            </div>
            <div className="mt-4 space-y-2 rounded-xl bg-background/75 p-3.5 text-xs leading-relaxed text-muted-foreground">
              <p className="flex items-start gap-2"><Clock3 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />{t.scheduling}</p>
              <p className="flex items-start gap-2"><Smartphone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />{t.permission}</p>
              <Link href="/notifications" className="inline-flex items-center gap-1.5 pt-1 font-semibold text-primary underline-offset-4 hover:underline">{t.phoneLink}<ArrowUpRight className="h-3.5 w-3.5" /></Link>
            </div>
          </div>
        </section>
      )}

      <section className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-10">
        <div className="min-w-0">
          <div className="mb-5 flex items-end justify-between gap-4 border-b border-border/60 pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">{t.browse}</p>
              <h2 className="mt-1 font-serif text-2xl sm:text-3xl">{t.continue}</h2>
            </div>
            <span className="hidden text-xs text-muted-foreground sm:block">{plan.pacing}</span>
          </div>

          {currentSession ? (
            <div className="mb-8">
              {state?.canSkipForward && (
                <section aria-label={t.skipTitle} className="mb-4 min-w-0 space-y-3 rounded-2xl border border-primary/25 bg-primary/[0.045] p-4 sm:p-5">
                  <h3 className="font-serif text-lg">{t.skipTitle}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{t.skipNote}</p>
                  <button
                    type="button"
                    disabled={update.isPending || !laterSessions.length}
                    onClick={() => submitUpdate({ action: "skip", sessionId: laterSessions[0].id })}
                    className="min-h-10 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
                  >
                    {update.isPending && update.variables?.action === "skip" ? t.saving : t.skipNext}
                  </button>
                  <div className="flex min-w-0 flex-col gap-2 sm:flex-row">
                    <label className="min-w-0 flex-1 text-sm">
                      <span className="mb-1 block">{t.skipChoose}</span>
                      <select
                        aria-label={t.skipChoose}
                        value={skipTarget}
                        onChange={event => { setSkipTarget(event.target.value); setSkipSaved(false); }}
                        disabled={update.isPending || !laterSessions.length}
                        className="h-11 w-full min-w-0 rounded-xl border border-input bg-background px-3 text-sm"
                      >
                        <option value="">{t.skipChoose}</option>
                        {laterSessions.map(session => <option key={session.id} value={session.id}>{session.sequence}. {session.title}</option>)}
                      </select>
                    </label>
                    <button type="button" disabled={update.isPending || !laterSessions.some(s => s.id === skipTarget)}
                      onClick={() => submitUpdate({ action: "skip", sessionId: skipTarget })}
                      className="min-h-11 self-end rounded-xl border border-primary/25 px-4 py-2 text-sm font-semibold text-primary disabled:opacity-50">
                      {t.skipGo}
                    </button>
                  </div>
                  {state.skippedAhead && (
                    <button type="button" disabled={update.isPending}
                      onClick={() => submitUpdate({ action: "skip", sessionId: null })}
                      className="min-h-10 text-sm font-medium text-primary underline underline-offset-4 disabled:opacity-50">
                      {t.skipReturn}
                    </button>
                  )}
                  {skipSaved && <p role="status" className="text-sm text-primary">{t.skipSaved}</p>}
                </section>
              )}
              <SessionCard
                session={currentSession}
                done={false}
                current
                authenticated={!!user && !!state}
                guest={!user}
                pending={isPendingFor(currentSession.id)}
                onToggle={toggleSession}
                t={t}
              />
            </div>
          ) : sessions.length > 0 ? (
            <div className="mb-8 rounded-2xl border border-primary/25 bg-primary/[0.045] p-5 sm:p-7">
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-primary/10 p-2.5 text-primary"><CheckCircle2 className="h-5 w-5" /></div>
                <div><h3 className="font-serif text-xl">{t.allDone}</h3><p className="mt-1 text-sm leading-relaxed text-muted-foreground">{t.allDoneNote}</p></div>
              </div>
            </div>
          ) : null}

          <div className="space-y-3">
            {plan.eras.map((era) => {
              const expanded = expandedEras[era.id] ?? (!currentSession || era.sessions.some((session) => session.id === currentSession.id));
              const eraDone = era.sessions.filter((session) => doneIds.includes(session.id)).length;
              return (
                <section key={era.id} className="overflow-hidden rounded-2xl border border-border/65 bg-card/55">
                  <button
                    type="button"
                    onClick={() => setExpandedEras((value) => ({ ...value, [era.id]: !expanded }))}
                    className="flex min-h-[68px] w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-card sm:px-5"
                    aria-expanded={expanded}
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/[0.08] text-primary">
                      {expanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-serif text-lg">{era.title}</span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">{eraDone} / {era.sessions.length} {t.sessions}</span>
                    </span>
                    <span className="font-mono text-[11px] text-muted-foreground">{String(era.sessions[0]?.sequence ?? 0).padStart(2, "0")}–{String(era.sessions.at(-1)?.sequence ?? 0).padStart(2, "0")}</span>
                  </button>
                  {expanded && (
                    <div className="space-y-3 border-t border-border/50 p-3 sm:p-4">
                      {era.sessions.map((session) => (
                        <SessionCard
                          key={session.id}
                          session={session}
                          done={doneIds.includes(session.id)}
                          current={session.id === currentSession?.id}
                          authenticated={!!user && !!state}
                          guest={!user}
                          pending={isPendingFor(session.id)}
                          onToggle={toggleSession}
                          t={t}
                        />
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        </div>

        <aside className="space-y-4 lg:pt-[3.15rem]">
          <div className="rounded-2xl border border-border/65 bg-card/70 p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">{t.planDetails}</p>
            <dl className="mt-4 space-y-4">
              <div><dt className="text-xs text-muted-foreground">{t.methodLabel}</dt><dd className="mt-1 text-sm leading-relaxed">{plan.chronology_method}</dd></div>
              <div className="border-t border-border/50 pt-3"><dt className="text-xs text-muted-foreground">{t.mappingLabel}</dt><dd className="mt-1 text-sm leading-relaxed">{plan.reference_mapping}</dd></div>
              <div className="border-t border-border/50 pt-3"><dt className="text-xs text-muted-foreground">{t.method}</dt><dd className="mt-1 text-sm leading-relaxed">{plan.pacing}</dd></div>
            </dl>
          </div>
          <div className="rounded-2xl border border-primary/15 bg-primary/[0.045] p-5">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary"><BookOpen className="h-4 w-4" /></div>
            <p className="font-serif text-lg">{t.today}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.todaySub}</p>
          </div>
        </aside>
      </section>
    </main>
  );
}
