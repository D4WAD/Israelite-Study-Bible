import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/account-auth';
import { usePrefs } from '@/lib/prefs';
import { publicGet } from '@/lib/offline';
import { errorMessage } from '@/lib/data';
import { Button, Card, Header, Segmented, SkeletonLines, TAB_SPACE } from '@/components/ui';

interface Session { id: string; sequence: number; title: string }
interface Plan { title: string; eras: { id: string; title: string; sessions: Session[] }[] }
interface StudyState { completedSessionIds: string[]; currentSessionId: string | null }
type Filter = 'all' | 'completed' | 'remaining';

/** Mirrors web pages/study-progress.tsx (overview, next session, per-era progress, filter). */
export default function StudyProgressScreen() {
  const c = useColors();
  const { language } = usePrefs(); const es = language === 'es';
  const { user, ownerKey, login, isLoading: authLoading } = useAuth();
  const [filter, setFilter] = useState<Filter>('all');
  const plan = useQuery({ queryKey: ['study-plan'], queryFn: () => publicGet<Plan>('/api/study-plan'), staleTime: 3_600_000 });
  const progress = useQuery({ queryKey: ['study-progress', ownerKey], queryFn: () => api<StudyState>('/api/study-plan/progress'), enabled: !!user });
  const state = user ? progress.data : undefined;
  const sessions = useMemo(() => plan.data?.eras.flatMap(e => e.sessions) ?? [], [plan.data]);
  const done = useMemo(() => new Set(state?.completedSessionIds ?? []), [state]);
  const completed = sessions.filter(s => done.has(s.id)).length;
  const pct = sessions.length ? Math.round(completed / sessions.length * 100) : 0;
  const current = sessions.find(s => s.id === state?.currentSessionId);
  const keep = (s: Session) => filter === 'all' || (filter === 'completed' ? done.has(s.id) : !done.has(s.id));
  const loading = authLoading || plan.isLoading || (!!user && progress.isLoading);

  const Bar = ({ value, label }: { value: number; label: string }) => (
    <View accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: 100, now: Math.round(value) }} style={[s.track, { backgroundColor: c.secondary }]}>
      <View style={{ width: `${value}%`, height: '100%', backgroundColor: c.primary, borderRadius: 4 }} />
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <Header back title={es ? 'Progreso del estudio bíblico' : 'Bible Study Progress'} subtitle={es ? 'Consulta tus sesiones completadas y lo que te falta por estudiar.' : 'Track your completed sessions and see what is left to study.'} />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: TAB_SPACE }}>
        {loading ? <SkeletonLines count={8} /> : !user ? (
          <Card style={{ gap: 10 }}>
            <Text style={[s.h2, { color: c.foreground }]}>{es ? 'Tu progreso, guardado para ti' : 'Your progress, saved for you'}</Text>
            <Text style={[s.body, { color: c.mutedForeground }]}>{es ? 'Inicia sesión para consultar y guardar tu progreso entre dispositivos.' : 'Sign in to view and save your study progress across devices.'}</Text>
            <Button title={es ? 'Iniciar sesión' : 'Sign in'} onPress={() => void login().catch(() => undefined)} testID="progress-sign-in" />
            <Button variant="outline" title={es ? 'Ver sesiones' : 'Browse sessions'} onPress={() => router.navigate('/study')} testID="progress-browse" />
          </Card>
        ) : plan.isError || progress.isError || !plan.data || !state ? (
          <Card style={{ gap: 10 }}>
            <Text style={[s.body, { color: c.destructive }]}>{es ? 'No se pudo cargar tu progreso guardado. Conéctate a internet e inténtalo de nuevo.' : 'Your saved progress could not be loaded. Check your connection and try again.'}</Text>
            {plan.error || progress.error ? <Text style={[s.small, { color: c.mutedForeground }]}>{errorMessage(plan.error ?? progress.error)}</Text> : null}
            <Button variant="outline" title={es ? 'Reintentar' : 'Try again'} onPress={() => { void plan.refetch(); void progress.refetch(); }} testID="progress-retry" />
          </Card>
        ) : <>
          <Card style={{ gap: 12 }}>
            <Text style={[s.h2, { color: c.foreground }]}>{plan.data.title}</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {([[String(completed), es ? 'Completadas' : 'Completed'], [String(sessions.length - completed), es ? 'Pendientes' : 'Remaining'], [`${pct}%`, es ? 'Progreso' : 'Complete']] as const).map(([v, l]) => (
                <View key={l} style={[s.stat, { backgroundColor: c.secondary }]}><Text style={[s.statV, { color: c.primary }]}>{v}</Text><Text style={[s.small, { color: c.mutedForeground }]}>{l}</Text></View>
              ))}
            </View>
            <Bar value={pct} label={es ? 'Sesiones completadas' : 'Sessions completed'} />
            <Text style={[s.small, { color: c.mutedForeground }]}>{completed} / {sessions.length} {es ? 'sesiones completadas' : 'sessions completed'}</Text>
            <Text style={[s.small, { color: c.mutedForeground }]}>{es ? 'Las sesiones omitidas permanecen pendientes. La lectura de hoy se registra por separado.' : "Skipped sessions remain unfinished. Today's check-in is tracked separately."}</Text>
          </Card>
          <Card style={{ gap: 10 }}>
            <Text style={[s.h2, { color: c.foreground }]}>{es ? 'Tu próxima sesión' : 'Your next session'}</Text>
            <Text style={[s.body, { color: c.foreground }]}>{current ? `${current.sequence}. ${current.title}` : es ? 'Has completado todas las sesiones.' : 'You have completed every session.'}</Text>
            <Button icon="book-open" title={es ? 'Ir a las sesiones' : 'Continue studying'} onPress={() => router.navigate('/study')} testID="progress-continue" />
            <Text style={[s.small, { color: c.mutedForeground }]}>{es ? 'Marca las sesiones como completadas o deshaz su finalización en Sesiones de estudio.' : 'Mark sessions complete or undo a completion in Study Sessions.'}</Text>
          </Card>
          <Text style={[s.h2, { color: c.foreground }]}>{es ? 'Tus sesiones' : 'Your sessions'}</Text>
          <Segmented value={filter} onChange={setFilter} testID="progress-filter" options={[{ value: 'all', label: es ? 'Todas' : 'All sessions' }, { value: 'completed', label: es ? 'Completadas' : 'Completed' }, { value: 'remaining', label: es ? 'Pendientes' : 'Remaining' }]} />
          {!sessions.some(keep) ? <Text style={[s.body, { color: c.mutedForeground }]}>{es ? 'No hay sesiones en esta categoría.' : 'No sessions in this category yet.'}</Text> : null}
          {plan.data.eras.map(era => {
            const visible = era.sessions.filter(keep);
            if (!visible.length) return null;
            const ec = era.sessions.filter(x => done.has(x.id)).length;
            return (
              <Card key={era.id} style={{ gap: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}><Text style={[s.era, { color: c.primary, flex: 1 }]}>{era.title}</Text><Text style={[s.small, { color: c.mutedForeground }]}>{ec} / {era.sessions.length}</Text></View>
                <Bar value={ec / era.sessions.length * 100} label={era.title} />
                {visible.map(x => (
                  <View key={x.id} style={s.row} testID={`progress-session-${x.id}`}>
                    <Feather name={done.has(x.id) ? 'check-circle' : 'circle'} size={18} color={done.has(x.id) ? c.primary : c.mutedForeground} />
                    <View style={{ flex: 1 }}>
                      <Text style={[s.body, { color: c.foreground }]}>{x.sequence}. {x.title}</Text>
                      <Text style={[s.small, { color: c.mutedForeground }]}>{done.has(x.id) ? (es ? 'Completada' : 'Completed') : x.id === state.currentSessionId ? (es ? 'Próxima sesión' : 'Next session') : (es ? 'Pendiente' : 'Not completed')}</Text>
                    </View>
                  </View>
                ))}
              </Card>
            );
          })}
        </>}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  h2: { fontFamily: fonts.serifSemi, fontSize: 19 },
  era: { fontFamily: fonts.serifSemi, fontSize: 17 },
  body: { fontFamily: fonts.sans, fontSize: 14.5, lineHeight: 21 },
  small: { fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 18 },
  stat: { flex: 1, borderRadius: 10, padding: 10, alignItems: 'center' },
  statV: { fontFamily: fonts.serifSemi, fontSize: 22 },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  row: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', paddingVertical: 6 },
});
