import React, { useMemo, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { api, apiOrigin } from '@/lib/api';
import { useAuth } from '@/lib/account-auth';
import { publicGet } from '@/lib/offline';
import { errorMessage } from '@/lib/data';
import { ScriptureRefs, useWeb } from '@/lib/study';
import { Button, Card, EmptyState, ErrorState, Field, Header, IconButton, SearchField, Sheet, SkeletonLines, Tap } from '@/components/ui';
import { Feather } from '@expo/vector-icons';

interface Entry { id: number; title: string; year: string; sortYear: number; period: string | null; description: string; references: string | null; imageUrl: string | null; source?: string | null }
type Suggestion = Omit<Entry, 'id' | 'imageUrl' | 'source'>;
type Form = { title: string; year: string; sortYear: string; period: string; description: string; references: string; imageUrl: string };
const EMPTY: Form = { title: '', year: '', sortYear: '', period: '', description: '', references: '', imageUrl: '' };
const EXAMPLES = [
  'Israelites in West Africa before the slave trade', 'Hebrew communities in Europe during the Dark Ages', 'Israelite presence in the Byzantine Empire',
  'Black Hebrew Israelites in 19th-century America', 'Falasha (Beta Israel) kingdoms in Ethiopia', 'Sephardic Israelites under Islamic Iberia',
];
const img = (u: string) => (u.startsWith('/') ? apiOrigin() + u : u);
const toPayload = (f: Form) => {
  const sortYear = parseInt(f.sortYear, 10);
  if (!f.title.trim() || !f.year.trim() || !f.description.trim() || isNaN(sortYear)) return null;
  return { title: f.title.trim(), year: f.year.trim(), sortYear, period: f.period.trim() || null, description: f.description.trim(), references: f.references.trim() || null, imageUrl: f.imageUrl.trim() || null };
};

export default function HistoryScreen() {
  const c = useColors();
  const qc = useQueryClient();
  const { w } = useWeb();
  const h = w.history;
  const { user, login } = useAuth();
  const isAdmin = !!user?.isAdmin;
  const [q, setQ] = useState('');
  const [form, setForm] = useState<Form | null>(null);
  const [editing, setEditing] = useState<Entry | null>(null);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiQ, setAiQ] = useState('');
  const [added, setAdded] = useState<Set<string>>(new Set());
  const list = useQuery({ queryKey: ['history'], queryFn: () => publicGet<Entry[]>('/api/history') });
  const refresh = () => qc.invalidateQueries({ queryKey: ['history'] });
  const save = useMutation({
    mutationFn: (p: object) => editing ? api(`/api/history/${editing.id}`, { method: 'PATCH', json: p }) : api('/api/history', { method: 'POST', json: p }),
    onSuccess: () => { void refresh(); setForm(null); Alert.alert(h.saved); }, onError: e => Alert.alert(h.saveFailed, errorMessage(e)),
  });
  const del = useMutation({ mutationFn: (id: number) => api(`/api/history/${id}`, { method: 'DELETE' }), onSuccess: () => { void refresh(); }, onError: e => Alert.alert(h.deleteFailed, errorMessage(e)) });
  const ai = useMutation({
    mutationFn: (query: string) => api<{ query: string; entries: Suggestion[] }>('/api/history/ai-search', { method: 'POST', json: { query } }),
    onSuccess: () => setAdded(new Set()), onError: e => Alert.alert('AI research', errorMessage(e) || 'AI research failed. Please try again.'),
  });
  const addAi = useMutation({
    mutationFn: (e: Suggestion) => api<Entry>('/api/history', { method: 'POST', json: { ...e, imageUrl: null, source: 'ai-research' } }),
    onSuccess: e => { setAdded(s => new Set(s).add(e.title)); void refresh(); }, onError: () => Alert.alert('Could not add to timeline.'),
  });
  const filtered = useMemo(() => {
    const s = q.toLowerCase().trim();
    return (list.data ?? []).filter(e => !s || e.title.toLowerCase().includes(s) || e.description.toLowerCase().includes(s) || (e.period ?? '').toLowerCase().includes(s) || e.year.toLowerCase().includes(s));
  }, [list.data, q]);
  const existing = new Set((list.data ?? []).map(e => e.title));
  const runAi = () => {
    const s = aiQ.trim();
    if (s.length < 3) return Alert.alert('Please enter at least 3 characters.');
    if (!user) return Alert.alert('Sign in to use AI research and add findings to the timeline.', undefined, [{ text: w.common.cancel }, { text: 'Sign in', onPress: () => void login().catch(() => {}) }]);
    ai.mutate(s);
  };
  const openEdit = (e: Entry | null) => { setEditing(e); setForm(e ? { title: e.title, year: e.year, sortYear: String(e.sortYear), period: e.period ?? '', description: e.description, references: e.references ?? '', imageUrl: e.imageUrl ?? '' } : EMPTY); };

  const head = (
    <View style={{ gap: 14, paddingBottom: 10 }}>
      <Text style={[styles.lead, { color: c.mutedForeground }]}>{h.subtitle}</Text>
      <Card style={{ padding: 0, borderColor: c.primary }}>
        <Tap onPress={() => setAiOpen(o => !o)} testID="button-toggle-ai-research" accessibilityState={{ expanded: aiOpen }} style={styles.aiHead}>
          <Feather name="zap" size={18} color={c.primary} />
          <View style={{ flex: 1 }}><Text style={[styles.title, { color: c.foreground }]}>AI history research</Text><Text style={[styles.meta, { color: c.mutedForeground }]}>Find documented events and add them to the community timeline</Text></View>
          <Feather name={aiOpen ? 'chevron-up' : 'chevron-down'} size={18} color={c.mutedForeground} />
        </Tap>
        {aiOpen ? (
          <View style={{ padding: 14, paddingTop: 0, gap: 10 }}>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <View style={{ flex: 1 }}><SearchField value={aiQ} onChangeText={setAiQ} onSubmit={runAi} placeholder="Ask about a period, place or people" testID="input-ai-research" /></View>
              <Button title="Research" onPress={runAi} loading={ai.isPending} testID="button-ai-research" />
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {EXAMPLES.map(x => <Tap key={x} onPress={() => setAiQ(x)} testID={`ai-example-${x.slice(0, 12)}`} style={[styles.example, { borderColor: c.border }]}><Text style={[styles.meta, { color: c.foreground }]}>{x}</Text></Tap>)}
            </View>
            {ai.data && !ai.data.entries.length ? <Text style={[styles.meta, { color: c.destructive }]}>No documented events came back for that query. Try being more specific (e.g. 'Israelite communities in Spain before 1492').</Text> : null}
            {ai.data?.entries.map(e => {
              const done = added.has(e.title) || existing.has(e.title);
              return (
                <View key={e.title} style={[styles.sugg, { borderColor: c.border, backgroundColor: c.background }]}>
                  <Text style={[styles.year, { color: c.primary }]}>{e.year}{e.period ? ` · ${e.period}` : ''}</Text>
                  <Text style={[styles.title, { color: c.foreground }]}>{e.title}</Text>
                  <Text style={[styles.body, { color: c.foreground }]}>{e.description}</Text>
                  {e.references ? <ScriptureRefs refs={e.references.split(';').map(s => s.trim())} /> : null}
                  <Button small variant={done ? 'outline' : 'primary'} icon={done ? 'check' : 'plus'} title={done ? 'Added' : 'Add to timeline'} disabled={done}
                    loading={addAi.isPending && addAi.variables?.title === e.title} onPress={() => addAi.mutate(e)} testID={`button-add-ai-${e.sortYear}`} style={{ alignSelf: 'flex-start' }} />
                </View>
              );
            })}
          </View>
        ) : null}
      </Card>
      <SearchField value={q} onChangeText={setQ} placeholder={w.common.search ?? 'Search...'} testID="input-history-search" />
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <Header back title={h.title} right={isAdmin ? <IconButton icon="plus" label={h.addEntry} onPress={() => openEdit(null)} testID="button-add-history" /> : undefined} />
      {list.isLoading ? <View style={{ padding: 16 }}><SkeletonLines count={10} /></View> : list.isError ? <ErrorState message={errorMessage(list.error)} onRetry={() => list.refetch()} testID="history-retry" /> : (
        <FlatList data={filtered} keyExtractor={e => String(e.id)} ListHeaderComponent={head} contentContainerStyle={{ padding: 16, paddingBottom: 60 }} keyboardShouldPersistTaps="handled"
          ListEmptyComponent={<EmptyState icon="clock" title={isAdmin ? h.emptyAdmin : h.empty} />}
          renderItem={({ item: e }) => (
            <View style={styles.tl}>
              <View style={[styles.rail, { backgroundColor: c.border }]}><View style={[styles.dot, { backgroundColor: c.primary }]} /></View>
              <Card style={{ flex: 1, gap: 8, marginBottom: 12 }}>
                {e.imageUrl ? <Image source={{ uri: img(e.imageUrl) }} style={styles.img} contentFit="cover" accessibilityLabel={e.title} /> : null}
                <Text style={[styles.year, { color: c.primary }]}>{e.year}{e.period ? ` · ${e.period}` : ''}{e.source === 'community' || e.source === 'ai-research' ? ` · ${e.source === 'ai-research' ? 'Community · AI' : 'Community'}` : ''}</Text>
                <Text style={[styles.title, { color: c.foreground }]}>{e.title}</Text>
                <Text style={[styles.body, { color: c.foreground }]} selectable>{e.description}</Text>
                {e.references ? <ScriptureRefs refs={e.references.split(';').map(s => s.trim())} /> : null}
                {isAdmin ? (
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <Button small variant="outline" icon="edit-2" title={h.editEntry} onPress={() => openEdit(e)} testID={`button-edit-history-${e.id}`} />
                    <Button small variant="ghost" icon="trash-2" title={h.deleteEntry} onPress={() => Alert.alert(h.confirmDelete, e.title, [{ text: h.cancel, style: 'cancel' }, { text: h.deleteEntry, style: 'destructive', onPress: () => del.mutate(e.id) }])} testID={`button-delete-history-${e.id}`} />
                  </View>
                ) : null}
              </Card>
            </View>
          )} />
      )}
      <Sheet visible={!!form} onClose={() => setForm(null)} title={editing ? h.editEntry : h.addEntry} testID="history-form">
        {form ? (
          <View style={{ gap: 10 }}>
            {([['title', h.eventTitle, h.titlePlaceholder], ['year', h.year, h.yearPlaceholder], ['sortYear', h.sortYear, h.sortYearHelp], ['period', h.period, h.periodPlaceholder], ['description', h.description, h.descriptionPlaceholder], ['references', h.references, h.referencesPlaceholder], ['imageUrl', h.imageUrl, h.imageUrlPlaceholder]] as [keyof Form, string, string][]).map(([k, label, ph]) => (
              <View key={k} style={{ gap: 4 }}>
                <Text style={[styles.meta, { color: c.mutedForeground }]}>{label}</Text>
                <Field value={form[k]} onChangeText={v => setForm(f => f && ({ ...f, [k]: v }))} placeholder={ph} testID={`input-history-${k}`} multiline={k === 'description'}
                  keyboardType={k === 'sortYear' ? 'numbers-and-punctuation' : 'default'} autoCapitalize={k === 'imageUrl' ? 'none' : 'sentences'} style={k === 'description' ? { minHeight: 110, paddingTop: 10 } : undefined} />
              </View>
            ))}
            <Button title={h.save} onPress={() => { const p = toPayload(form); if (!p) return Alert.alert(h.saveFailed, `${h.eventTitle}, ${h.year}, ${h.sortYear}, ${h.description}`); save.mutate(p); }} loading={save.isPending} testID="button-save-history" />
          </View>
        ) : null}
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  lead: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 21 },
  aiHead: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  title: { fontFamily: fonts.serifSemi, fontSize: 16.5 },
  meta: { fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 17 },
  body: { fontFamily: fonts.sans, fontSize: 14.5, lineHeight: 22 },
  year: { fontFamily: fonts.sansBold, fontSize: 12 },
  example: { borderWidth: 1, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 5 },
  sugg: { borderWidth: 1, borderRadius: 10, padding: 12, gap: 6 },
  tl: { flexDirection: 'row', gap: 10 },
  rail: { width: 2, alignItems: 'center', marginLeft: 6 },
  dot: { width: 12, height: 12, borderRadius: 6, marginTop: 18 },
  img: { width: '100%', aspectRatio: 16 / 9, borderRadius: 8 },
});
