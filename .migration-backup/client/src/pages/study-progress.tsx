import { useState } from "react";
import { Link } from "wouter";
import { BookOpen, CheckCircle2, Circle, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { StudyNavigation } from "@/components/study-navigation";
import { useAuth } from "@/hooks/use-auth";
import { useStudyPlan, useStudyProgress } from "@/hooks/use-study-plan";
import { useLanguage } from "@/lib/i18n";

export default function StudyProgressPage() {
  const { language } = useLanguage();
  const es = language === "es";
  const { user, isLoading: authLoading } = useAuth();
  const planQuery = useStudyPlan();
  const progressQuery = useStudyProgress();
  const [filter, setFilter] = useState("all");
  const plan = planQuery.data;
  // Do not show another account's cached progress while authentication changes.
  const state = user ? progressQuery.data : undefined;
  const sessions = plan?.eras.flatMap(era => era.sessions) ?? [];
  const done = new Set(state?.completedSessionIds ?? []);
  const completed = sessions.filter(session => done.has(session.id)).length;
  const remaining = sessions.length - completed;
  const percentage = sessions.length ? Math.round(completed / sessions.length * 100) : 0;
  const current = sessions.find(session => session.id === state?.currentSessionId);
  const failed = planQuery.isError || progressQuery.isError;
  const loading = authLoading || planQuery.isLoading || (!!user && progressQuery.isLoading);

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 pb-20 sm:px-8">
      <StudyNavigation />
      <header>
        <h1 className="font-serif text-3xl font-bold">{es ? "Progreso del estudio bíblico" : "Bible Study Progress"}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {es ? "Consulta tus sesiones completadas y lo que te falta por estudiar." : "Track your completed sessions and see what is left to study."}
        </p>
      </header>

      {loading ? (
        <div className="flex items-center gap-2 py-8" role="status"><LoaderCircle className="h-5 w-5 animate-spin" />{es ? "Cargando progreso…" : "Loading progress…"}</div>
      ) : !user ? (
        <section className="rounded-xl border bg-card p-6 space-y-3">
          <h2 className="font-serif text-xl">{es ? "Tu progreso, guardado para ti" : "Your progress, saved for you"}</h2>
          <p className="text-sm text-muted-foreground">{es ? "Inicia sesión para consultar y guardar tu progreso entre dispositivos." : "Sign in to view and save your study progress across devices."}</p>
          <Button asChild><a href="/api/login">{es ? "Iniciar sesión" : "Sign in"}</a></Button>
          <Button asChild variant="outline" className="ml-2"><Link href="/study-plan">{es ? "Ver sesiones" : "Browse sessions"}</Link></Button>
        </section>
      ) : failed || !plan || !state ? (
        <section className="rounded-xl border bg-card p-6 space-y-3" role="alert">
          <p>{es ? "No se pudo cargar tu progreso guardado. Conéctate a internet e inténtalo de nuevo." : "Your saved progress could not be loaded. Check your connection and try again."}</p>
          <Button variant="outline" onClick={() => { void planQuery.refetch(); void progressQuery.refetch(); }}>{es ? "Reintentar" : "Try again"}</Button>
        </section>
      ) : (
        <>
          <section className="rounded-xl border bg-card p-5 space-y-4" aria-label={es ? "Resumen del progreso" : "Progress overview"}>
            <h2 className="font-serif text-xl">{plan.title}</h2>
            <div className="grid grid-cols-3 gap-3 text-center">
              {[
                [completed, es ? "Completadas" : "Completed"],
                [remaining, es ? "Pendientes" : "Remaining"],
                [`${percentage}%`, es ? "Progreso" : "Complete"],
              ].map(([value, label]) => (
                <div key={label} className="rounded-lg bg-muted/60 px-2 py-4">
                  <p className="text-2xl font-semibold text-primary">{value}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{label}</p>
                </div>
              ))}
            </div>
            <Progress value={percentage} aria-label={es ? "Sesiones completadas" : "Sessions completed"} />
            <p className="text-sm text-muted-foreground">{completed} / {sessions.length} {es ? "sesiones completadas" : "sessions completed"}</p>
            <p className="text-xs text-muted-foreground">{es ? "Las sesiones omitidas permanecen pendientes. La lectura de hoy se registra por separado." : "Skipped sessions remain unfinished. Today's check-in is tracked separately."}</p>
          </section>

          <section className="rounded-xl border bg-card p-5 space-y-3">
            <h2 className="font-serif text-xl">{es ? "Tu próxima sesión" : "Your next session"}</h2>
            {current ? (
              <p className="text-sm">{current.sequence}. {current.title}</p>
            ) : (
              <p className="text-sm">{es ? "Has completado todas las sesiones." : "You have completed every session."}</p>
            )}
            <Button asChild><Link href="/study-plan"><BookOpen className="mr-2 h-4 w-4" />{es ? "Ir a las sesiones" : "Continue studying"}</Link></Button>
            <p className="text-xs text-muted-foreground">
              {es ? "Marca las sesiones como completadas o deshaz su finalización en Sesiones de estudio." : "Mark sessions complete or undo a completion in Study Sessions."}
            </p>
          </section>

          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-xl">{es ? "Tus sesiones" : "Your sessions"}</h2>
              <label className="flex items-center gap-2 text-sm">
                {es ? "Mostrar" : "Show"}
                <select value={filter} onChange={event => setFilter(event.target.value)} className="min-h-11 rounded-lg border bg-background px-3">
                  <option value="all">{es ? "Todas" : "All sessions"}</option>
                  <option value="completed">{es ? "Completadas" : "Completed"}</option>
                  <option value="remaining">{es ? "Pendientes" : "Remaining"}</option>
                </select>
              </label>
            </div>
            {sessions.filter(session => filter === "all" || (filter === "completed" ? done.has(session.id) : !done.has(session.id))).length === 0 && (
              <p className="rounded-xl border p-5 text-sm text-muted-foreground">{es ? "No hay sesiones en esta categoría." : "No sessions in this category yet."}</p>
            )}
            {plan.eras.map(era => {
              const eraCompleted = era.sessions.filter(session => done.has(session.id)).length;
              const visible = era.sessions.filter(session => filter === "all" || (filter === "completed" ? done.has(session.id) : !done.has(session.id)));
              if (!visible.length) return null;
              return (
                <section key={era.id} className="rounded-xl border bg-card p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-serif text-lg">{era.title}</h3>
                    <span className="shrink-0 text-sm text-muted-foreground">{eraCompleted} / {era.sessions.length}</span>
                  </div>
                  <Progress value={eraCompleted / era.sessions.length * 100} aria-label={era.title} />
                  <ul className="divide-y">
                    {visible.map(session => (
                      <li key={session.id} className="flex items-start gap-3 py-3 text-sm">
                        {done.has(session.id) ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />}
                        <div>
                          <p>{session.sequence}. {session.title}</p>
                          <p className="mt-1 text-xs text-muted-foreground">{done.has(session.id)
                            ? (es ? "Completada" : "Completed")
                            : session.id === state.currentSessionId ? (es ? "Próxima sesión" : "Next session")
                            : (es ? "Pendiente" : "Not completed")}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </section>
        </>
      )}
    </div>
  );
}
