import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/account-auth';
import { usePrefs } from '@/lib/prefs';
import { publicGet } from '@/lib/offline';
import { openReader } from '@/lib/nav';
import { errorMessage, parseReaderHref } from '@/lib/data';
import { Field } from '@/components/ui';
import { Button, Card, Chip, EmptyState, ErrorState, Header, SectionLabel, Sheet, SkeletonLines, TAB_SPACE, Tap } from '@/components/ui';

interface Reading { label: string; href: string | null; mappingNote?: string }
interface Session { id: string; sequence: number; title: string; study_question?: string; placement_note?: string; readings: Reading[] }
interface Plan { id: string; title: string; subtitle: string; description: string; pacing: string; session_count: number; book_count: number; chapter_count: number; eras: { id: string; title: string; sessions: Session[] }[] }
interface StudyState { timezone: string | null; remindersEnabled: boolean; localDate: string | null; todayDone: boolean; completedSessionIds: string[]; currentSessionId: string | null; canSkipForward: boolean; skippedAhead: boolean }
type Update = { action: 'checkin'; completed: boolean } | { action: 'session'; sessionId: string; completed: boolean } | { action: 'skip'; sessionId: string | null } | { action: 'preferences'; timezone?: string; remindersEnabled?: boolean };
type Filter = 'all' | 'remaining' | 'completed';

const validTimezone = (v: string) => { if (!v || v.length > 64) return false; try { new Intl.DateTimeFormat('en-US', { timeZone: v }).format(0); return true; } catch { return false; } };
const TZ = {
  en: { placeholder: 'For example, America/New_York', detect: "Use this device's timezone", detected: 'Detected', save: 'Save timezone', saved: 'Saved', savedMsg: 'Timezone saved.',
    missing: 'Your saved timezone is not set yet. Add a valid IANA timezone to turn reminders on.', invalid: 'That timezone is not valid. Enter an IANA timezone such as America/New_York or Europe/Madrid.' },
  es: { placeholder: 'Por ejemplo, America/New_York', detect: 'Usar la zona horaria de este dispositivo', detected: 'Detectada', save: 'Guardar zona horaria', saved: 'Guardado', savedMsg: 'Zona horaria guardada.',
    missing: 'Aún no has guardado una zona horaria. Añade una zona IANA válida para activar los recordatorios.', invalid: 'La zona horaria no es válida. Escribe una zona IANA como America/New_York o Europe/Madrid.' },
};
const deviceZone = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || null; } catch { return null; } };

export default function StudyScreen() {
  const c = useColors();
  const qc = useQueryClient();
  const { t, language: lang } = usePrefs();
  const [tzDraft, setTzDraft] = useState<string | null>(null);
  const [tzError, setTzError] = useState('');
  const [tzSaved, setTzSaved] = useState(false);
  const { user, ownerKey, login } = useAuth();
  const [filter, setFilter] = useState<Filter>('all');
  const [era, setEra] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [skipOpen, setSkipOpen] = useState(false);

  const plan = useQuery({ queryKey: ['study-plan'], queryFn: () => publicGet<Plan>('/api/study-plan'), staleTime: 3_600_000 });
  const key = ['study-progress', ownerKey];
  const progress = useQuery({ queryKey: key, queryFn: () => api<StudyState>('/api/study-plan/progress'), enabled: !!user, refetchInterval: 60_000 });
  const update = useMutation({
    mutationFn: (u: Update) => api<StudyState>('/api/study-plan/progress', { method: 'POST', json: u }),
    onSuccess: s => { qc.setQueryData(key, s); },
    onError: e => Alert.alert(t.planTitle, errorMessage(e)),
  });
  // Register this device's time zone once if the account has none (matches web behaviour; manual choices preserved).
  const registered = useRef<string | null>(null);
  useEffect(() => {
    const zone = deviceZone();
    if (progress.data && !progress.data.timezone && zone && registered.current !== ownerKey) {
      registered.current = ownerKey;
      update.mutate({ action: 'preferences', timezone: zone });
    }
  }, [progress.data, ownerKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const saveTz = () => {
    const value = (tzDraft ?? progress.data?.timezone ?? '').trim();
    if (!validTimezone(value)) { setTzError(TZ[lang].invalid); setTzSaved(false); return; }
    setTzError('');
    update.mutate({ action: 'preferences', timezone: value }, { onSuccess: () => { setTzSaved(true); setTzDraft(null); }, onError: e => setTzError(errorMessage(e)) });
  };
  const sessions = useMemo(() => plan.data?.eras.flatMap(e => e.sessions) ?? [], [plan.data]);
  const s = progress.data;
  const done = new Set(s?.completedSessionIds ?? []);
  const current = sessions.find(x => x.id === s?.currentSessionId) ?? null;
  const later = current ? sessions.filter(x => x.sequence > current.sequence) : [];
  const pct = sessions.length ? Math.round((done.size / sessions.length) * 1000) / 10 : 0;

  const header = <Header title={t.planTitle} subtitle={plan.data ? `${plan.data.session_count} ${t.sessions} · ${plan.data.book_count} books · ${plan.data.chapter_count} chapters` : undefined} />;
  if (plan.isLoading) return <View style={{ flex: 1, backgroundColor: c.background }}>{header}<View style={{ padding: 20 }}><SkeletonLines count={12} /></View></View>;
  if (plan.isError || !plan.data) return <View style={{ flex: 1, backgroundColor: c.background }}>{header}<ErrorState message={errorMessage(plan.error)} onRetry={() => plan.refetch()} testID="plan-retry" /></View>;

  const busy = (a: Update['action'], id?: string) => update.isPending && update.variables?.action === a && (!id || (update.variables as { sessionId?: string }).sessionId === id);

  const SessionCard = ({ x }: { x: Session }) => {
    const complete = done.has(x.id);
    const expanded = open === x.id;
    return (
      <Card style={[{ marginBottom: 10, padding: 0, overflow: 'hidden' }, x.id === current?.id && { borderColor: c.primary }]}>
        <Tap onPress={() => setOpen(expanded ? null : x.id)} testID={`session-${x.id}`} accessibilityLabel={`${x.sequence}. ${x.title}`}
          accessibilityState={{ expanded }} style={styles.sessionHead}>
          <View style={[styles.seq, { backgroundColor: complete ? c.primary : c.secondary }]}>
            {complete ? <Feather name="check" size={15} color={c.primaryForeground} /> : <Text style={[styles.seqText, { color: c.secondaryForeground }]}>{x.sequence}</Text>}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.sessionTitle, { color: c.foreground }]}>{x.title}</Text>
            <Text style={[styles.small, { color: c.mutedForeground }]} numberOfLines={1}>{x.readings.map(r => r.label).join(' · ')}</Text>
          </View>
          <Feather name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={c.mutedForeground} />
        </Tap>
        {expanded ? (
          <View style={{ paddingHorizontal: 16, paddingBottom: 16, gap: 10 }}>
            {x.study_question ? <Text style={[styles.question, { color: c.foreground }]}>{x.study_question}</Text> : null}
            {x.placement_note ? <Text style={[styles.small, { color: c.mutedForeground }]}>{x.placement_note}</Text> : null}
            {x.readings.map((r, i) => {
              const dest = parseReaderHref(r.href);
              return (
                <Tap key={i} disabled={!dest} onPress={() => dest && openReader(dest.book, dest.chapter, dest.verse)} testID={`reading-${x.id}-${i}`}
                  accessibilityLabel={r.label} style={[styles.reading, { borderColor: c.border, backgroundColor: c.background }]}>
                  <Feather name="book-open" size={15} color={c.primary} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.readingText, { color: c.foreground }]}>{r.label}</Text>
                    {r.mappingNote ? <Text style={[styles.small, { color: c.mutedForeground }]}>{r.mappingNote}</Text> : null}
                  </View>
                  {dest ? <Feather name="arrow-right" size={15} color={c.mutedForeground} /> : null}
                </Tap>
              );
            })}
            {user ? (
              <Button small variant={complete ? 'outline' : 'primary'} icon={complete ? 'rotate-ccw' : 'check'} title={complete ? t.undo : t.complete}
                loading={busy('session', x.id)} testID={`session-toggle-${x.id}`} onPress={() => update.mutate({ action: 'session', sessionId: x.id, completed: !complete })} />
            ) : null}
          </View>
        ) : null}
      </Card>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      {header}
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: TAB_SPACE, gap: 16 }}>
        <Text style={[styles.desc, { color: c.mutedForeground }]}>{plan.data.subtitle}. {plan.data.pacing}</Text>
        {!user ? (
          <Card><EmptyState icon="user" title={t.progress} body={t.signInStudy}
            action={<Button title={t.signIn} onPress={() => login().catch(e => Alert.alert(t.signIn, errorMessage(e)))} testID="study-sign-in" />} /></Card>
        ) : progress.isLoading ? <SkeletonLines count={5} /> : progress.isError ? (
          <ErrorState message={errorMessage(progress.error)} onRetry={() => progress.refetch()} testID="progress-retry" />
        ) : s ? (
          <>
            <Card style={{ gap: 12 }}>
              <SectionLabel>{t.progress}</SectionLabel>
              <Text style={[styles.big, { color: c.foreground }]}>{done.size} <Text style={[styles.small, { color: c.mutedForeground }]}>{t.of} {sessions.length} {t.sessions} · {pct}%</Text></Text>
              <View style={[styles.bar, { backgroundColor: c.muted }]}><View style={[styles.barFill, { backgroundColor: c.primary, width: `${pct}%` }]} /></View>
              {current ? (
                <View style={{ gap: 6 }}>
                  <Text style={[styles.small, { color: c.mutedForeground }]}>{t.nextSession}</Text>
                  <Text style={[styles.sessionTitle, { color: c.foreground }]}>{current.sequence}. {current.title}</Text>
                  <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                    {parseReaderHref(current.readings[0]?.href ?? null) ? <Button small icon="book-open" title={t.read} testID="next-read"
                      onPress={() => { const d = parseReaderHref(current.readings[0].href)!; openReader(d.book, d.chapter, d.verse); }} /> : null}
                    <Button small variant="outline" title={t.complete} icon="check" testID="next-complete" loading={busy('session', current.id)}
                      onPress={() => update.mutate({ action: 'session', sessionId: current.id, completed: true })} />
                  </View>
                </View>
              ) : <Text style={[styles.body, { color: c.foreground }]}>{lang === 'es' ? 'Has completado todas las sesiones.' : 'All sessions are complete.'}</Text>}
            </Card>
            <Card style={{ gap: 10 }}>
              <View style={styles.line}>
                <Feather name={s.todayDone ? 'check-circle' : 'circle'} size={20} color={s.todayDone ? c.primary : c.mutedForeground} />
                <Text style={[styles.body, { color: c.foreground, flex: 1 }]}>{s.todayDone ? t.todayDone : t.markToday}{s.localDate ? ` · ${s.localDate}` : ''}</Text>
              </View>
              <Button small variant={s.todayDone ? 'outline' : 'primary'} title={s.todayDone ? t.undo : t.markToday} testID="checkin-toggle"
                disabled={!s.timezone} loading={busy('checkin')} onPress={() => update.mutate({ action: 'checkin', completed: !s.todayDone })} />
              <View style={[styles.line, { marginTop: 6 }]}>
                <Text style={[styles.body, { color: c.foreground, flex: 1 }]}>{t.reminders}</Text>
                <Switch value={s.remindersEnabled} disabled={!s.timezone || busy('preferences')} testID="reminders-switch" accessibilityLabel={t.reminders}
                  trackColor={{ true: c.primary, false: c.border }} onValueChange={v => update.mutate({ action: 'preferences', remindersEnabled: v })} />
              </View>
              <Text style={[styles.small, { color: c.foreground, fontFamily: fonts.sansSemi }]}>{t.timezone}</Text>
              <Field value={tzDraft ?? s.timezone ?? ''} onChangeText={v => { setTzDraft(v); setTzError(''); setTzSaved(false); }} placeholder={TZ[lang].placeholder}
                autoCapitalize="none" autoCorrect={false} testID="input-timezone" accessibilityLabel={t.timezone} onSubmitEditing={saveTz} />
              <Text style={[styles.small, { color: tzError ? c.destructive : c.mutedForeground }]} testID="timezone-help">
                {tzError || (tzSaved ? TZ[lang].savedMsg : s.timezone ? `${TZ[lang].detected}: ${s.timezone}` : TZ[lang].missing)}
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                <Button small title={tzSaved ? TZ[lang].saved : TZ[lang].save} icon="check" testID="button-save-timezone" loading={busy('preferences') && !!(update.variables as { timezone?: string })?.timezone} onPress={saveTz} />
                {deviceZone() ? <Button small variant="outline" icon="globe" title={TZ[lang].detect} testID="timezone-device" onPress={() => { setTzDraft(deviceZone()!); setTzError(''); setTzSaved(false); }} /> : null}
              </View>
            </Card>
            {s.canSkipForward ? (
              <Card style={{ gap: 8, borderColor: c.primary }}>
                <Text style={[styles.sessionTitle, { color: c.foreground }]}>{t.skipTitle}</Text>
                <Text style={[styles.small, { color: c.mutedForeground }]}>{t.skipNote}</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {later[0] ? <Button small title={t.skipNext} testID="skip-next" loading={busy('skip')} onPress={() => update.mutate({ action: 'skip', sessionId: later[0].id })} /> : null}
                  {later.length ? <Button small variant="outline" title={t.skipChoose} testID="skip-choose" onPress={() => setSkipOpen(true)} /> : null}
                  {s.skippedAhead ? <Button small variant="ghost" title={t.skipReturn} testID="skip-return" onPress={() => update.mutate({ action: 'skip', sessionId: null })} /> : null}
                </View>
              </Card>
            ) : null}
          </>
        ) : null}

        <View style={{ gap: 8 }}>
          <View style={styles.chips}>
            {(['all', 'remaining', 'completed'] as Filter[]).map(f => <Chip key={f} label={t[f]} selected={filter === f} onPress={() => setFilter(f)} testID={`filter-${f}`} />)}
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
            <Chip label={t.all} selected={era === null} onPress={() => setEra(null)} testID="era-all" />
            {plan.data.eras.map(e => <Chip key={e.id} label={e.title} selected={era === e.id} onPress={() => setEra(e.id)} testID={`era-${e.id}`} />)}
          </ScrollView>
        </View>
        {plan.data.eras.filter(e => !era || e.id === era).map(e => {
          const list = e.sessions.filter(x => filter === 'all' || (filter === 'completed' ? done.has(x.id) : !done.has(x.id)));
          if (!list.length) return null;
          return (
            <View key={e.id}>
              <Text style={[styles.era, { color: c.primary }]}>{e.title}</Text>
              {list.map(x => <SessionCard key={x.id} x={x} />)}
            </View>
          );
        })}
      </ScrollView>

      <Sheet visible={skipOpen} onClose={() => setSkipOpen(false)} title={t.skipChoose} testID="skip-sheet">
        {later.map(x => (
          <Tap key={x.id} onPress={() => { setSkipOpen(false); update.mutate({ action: 'skip', sessionId: x.id }); }} testID={`skip-to-${x.id}`}
            accessibilityLabel={`${x.sequence}. ${x.title}`} style={[styles.skipRow, { borderBottomColor: c.border }]}>
            <Text style={[styles.body, { color: c.foreground }]}>{x.sequence}. {x.title}</Text>
          </Tap>
        ))}
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  desc: { fontFamily: fonts.serifItalic, fontSize: 15, lineHeight: 22 },
  big: { fontFamily: fonts.serifSemi, fontSize: 34 },
  bar: { height: 8, borderRadius: 4, overflow: 'hidden' },
  barFill: { height: 8, borderRadius: 4 },
  body: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 21 },
  small: { fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 17 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  era: { fontFamily: fonts.serifSemi, fontSize: 19, marginBottom: 10, marginTop: 6 },
  sessionHead: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  seq: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  seqText: { fontFamily: fonts.sansBold, fontSize: 12.5 },
  sessionTitle: { fontFamily: fonts.serifSemi, fontSize: 16.5 },
  question: { fontFamily: fonts.serifItalic, fontSize: 15, lineHeight: 22 },
  reading: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderRadius: 9, padding: 12 },
  readingText: { fontFamily: fonts.sansMedium, fontSize: 14.5 },
  skipRow: { paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth },
});
