import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { api } from '@/lib/api';
import { publicGet } from '@/lib/offline';
import { errorMessage, type Book, type Verse } from '@/lib/data';
import { useWeb } from '@/lib/study';
import { Button, Field, Sheet, Tap } from '@/components/ui';

/* ------------------------------------------------------------------ shared data */
export type CrossRef = { book: string; chapter: number; verseStart: number; verseEnd?: number };
export type NameReplacement = { oldName: string; newName: string };
export type NamePronunciation = { name: string; pronunciation: string };

export function useNameReplacements() {
  const q = useQuery({ queryKey: ['name-replacements'], queryFn: () => publicGet<NameReplacement[]>('/api/name-replacements'), staleTime: 300_000 });
  return useCallback((text: string) => {
    let out = text;
    for (const { oldName, newName } of q.data ?? []) if (out.includes(oldName)) out = out.split(oldName).join(newName);
    return out;
  }, [q.data]);
}
export function usePronunciations() {
  return useQuery({ queryKey: ['name-pronunciations'], queryFn: () => publicGet<NamePronunciation[]>('/api/name-pronunciations'), staleTime: 300_000 });
}
/** Same substitution the website TTS hook applies before speaking (longest names first, whole words). */
export function applyPronunciations(text: string, list: NamePronunciation[] | undefined) {
  if (!list?.length) return text;
  let out = text;
  for (const p of [...list].sort((a, b) => b.name.length - a.name.length)) {
    const esc = p.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out.replace(new RegExp(`\\b${esc}\\b`, 'gi'), p.pronunciation);
  }
  return out;
}

const generatedOnce = new Set<string>();
/** Chapter cross-reference map; mirrors the website's one-time background generate-all for sparse chapters. */
export function useChapterCrossRefs(bookId: number, chapter: number, enabled: boolean) {
  const qc = useQueryClient();
  const key = ['cross-references', bookId, chapter];
  const q = useQuery({
    queryKey: key, enabled, staleTime: 60_000,
    queryFn: () => publicGet<Record<number, CrossRef[]>>(`/api/cross-references/${bookId}/${chapter}`),
  });
  useEffect(() => {
    const k = `${bookId}-${chapter}`;
    if (!enabled || !q.data || Object.keys(q.data).length >= 3 || generatedOnce.has(k)) return;
    generatedOnce.add(k);
    const timers: ReturnType<typeof setTimeout>[] = [];
    void api(`/api/cross-references/${bookId}/${chapter}/generate-all`, { method: 'POST' }).then(() => {
      timers.push(setTimeout(() => void qc.invalidateQueries({ queryKey: ['cross-references', bookId, chapter] }), 10_000));
      timers.push(setTimeout(() => void qc.invalidateQueries({ queryKey: ['cross-references', bookId, chapter] }), 25_000));
    }).catch(() => undefined);
    return () => timers.forEach(clearTimeout);
  }, [enabled, q.data, bookId, chapter, qc]);
  return q;
}

export function resolveBook(books: Book[] | undefined, bookName: string) {
  if (!books) return null;
  const n = bookName.toLowerCase().replace(/\s*\([^)]*\)/g, '').trim();
  return books.find(b => { const m = b.name.toLowerCase().replace(/\s*\([^)]*\)/g, '').trim(); return m === n || m === n + 's' || m + 's' === n || m.startsWith(n); }) ?? null;
}
const refLabel = (r: CrossRef) => `${r.book} ${r.chapter}:${r.verseStart}${r.verseEnd ? `-${r.verseEnd}` : ''}`;
function parseRefInput(input: string): CrossRef | null {
  const m = input.trim().match(/^(.+?)\s+(\d+):(\d+)(?:\s*-\s*(\d+))?$/);
  if (!m) return null;
  return { book: m[1].trim(), chapter: parseInt(m[2], 10), verseStart: parseInt(m[3], 10), ...(m[4] ? { verseEnd: parseInt(m[4], 10) } : {}) };
}

/* ------------------------------------------------------------------ cross references (marginal notes) */
export function CrossRefSheet({ bookId, chapter, verse, urlFor, books, onClose, onNavigate }: {
  bookId: number; chapter: number; verse: number | null; urlFor: (bookId: number, chapter: number) => string; books: Book[] | undefined;
  onClose: () => void; onNavigate: (bookId: number, chapter: number, verse: number) => void;
}) {
  const c = useColors(); const qc = useQueryClient(); const { w } = useWeb(); const t = w.strongs;
  const map = useChapterCrossRefs(bookId, chapter, verse !== null);
  const [local, setLocal] = useState<CrossRef[] | null>(null);
  const refs = local ?? (verse ? map.data?.[verse] ?? [] : []);
  const [preview, setPreview] = useState<CrossRef | null>(null);
  const [center, setCenter] = useState(0);
  const [adding, setAdding] = useState(false); const [input, setInput] = useState(''); const [err, setErr] = useState('');
  const [busy, setBusy] = useState<'gen' | 'add' | number | null>(null);
  useEffect(() => { setLocal(null); setPreview(null); setAdding(false); setInput(''); setErr(''); }, [verse, bookId, chapter]);
  const invalidate = () => qc.invalidateQueries({ queryKey: ['cross-references', bookId, chapter] });

  const target = preview ? resolveBook(books, preview.book) : null;
  const pv = useQuery({
    queryKey: ['xref-preview', target ? urlFor(target.id, preview?.chapter ?? 1) : null],
    queryFn: () => publicGet<Verse[]>(urlFor(target!.id, preview!.chapter)),
    enabled: !!target && !!preview,
  });
  const max = pv.data?.length ?? 999;
  const shown = (pv.data ?? []).filter(v => v.verse >= Math.max(1, center - 2) && v.verse <= Math.min(max, center + 2));

  const generate = async () => {
    if (!verse) return; setBusy('gen');
    try { const d = await api<{ references?: CrossRef[] }>(`/api/cross-references/${bookId}/${chapter}/${verse}/generate`); if (d.references?.length) { setLocal(d.references); void invalidate(); } }
    catch (e) { Alert.alert(t.crossReferences, errorMessage(e)); } finally { setBusy(null); }
  };
  const add = async () => {
    const parsed = parseRefInput(input);
    if (!parsed) { setErr(t.crossRefInvalidFormat); return; }
    if (!verse) return; setErr(''); setBusy('add');
    try { const d = await api<{ references?: CrossRef[] }>(`/api/cross-references/${bookId}/${chapter}/${verse}/add`, { method: 'POST', json: parsed }); setLocal(d.references ?? []); setInput(''); setAdding(false); void invalidate(); }
    catch (e) { setErr(errorMessage(e)); } finally { setBusy(null); }
  };
  const remove = async (i: number) => {
    if (!verse) return; setBusy(i);
    try { const d = await api<{ references?: CrossRef[] }>(`/api/cross-references/${bookId}/${chapter}/${verse}/${i}`, { method: 'DELETE' }); setLocal(d.references ?? []); void invalidate(); }
    catch (e) { Alert.alert(t.crossRefRemove, errorMessage(e)); } finally { setBusy(null); }
  };

  return (
    <Sheet visible={verse !== null} onClose={onClose} title={preview ? `${preview.book} ${preview.chapter}` : t.crossReferences} testID={`cross-ref-popup-${verse ?? 0}`}>
      {preview ? (
        <View style={{ gap: 10 }}>
          <Tap onPress={() => setPreview(null)} testID="button-back-to-refs" style={s.back}><Feather name="chevron-left" size={16} color={c.primary} /><Text style={[s.link, { color: c.primary }]}>{t.crossRefBackToRefs}</Text></Tap>
          {!target ? <Text style={[s.muted, { color: c.mutedForeground }]}>{w.common?.error ?? 'Book not found.'}</Text> :
            pv.isLoading ? <View style={s.row}><ActivityIndicator color={c.primary} /><Text style={[s.muted, { color: c.mutedForeground }]}>{t.crossRefLoadingVerse}</Text></View> :
            pv.isError ? <Button small variant="outline" title="Retry" onPress={() => void pv.refetch()} testID="preview-retry" /> : (
            <View style={{ gap: 4 }}>
              <Tap onPress={() => setCenter(x => Math.max(1, x - 1))} disabled={center - 2 <= 1} testID="button-preview-up" style={s.arrow} accessibilityLabel="Earlier verses"><Feather name="chevron-up" size={18} color={c.mutedForeground} /></Tap>
              {shown.map(v => {
                const hit = v.verse >= preview.verseStart && v.verse <= (preview.verseEnd ?? preview.verseStart);
                return (
                  <View key={v.verse} testID={`preview-verse-${v.verse}`} style={[s.pv, hit && { backgroundColor: c.secondary, borderColor: c.primary }]}>
                    <Text style={[s.pvText, { color: hit ? c.foreground : c.mutedForeground }]}><Text style={{ color: c.primary, fontFamily: fonts.sansBold }}>{v.verse} </Text>{v.text}</Text>
                  </View>
                );
              })}
              <Tap onPress={() => setCenter(x => Math.min(max, x + 1))} disabled={center + 2 >= max} testID="button-preview-down" style={s.arrow} accessibilityLabel="Later verses"><Feather name="chevron-down" size={18} color={c.mutedForeground} /></Tap>
            </View>
          )}
          <Button icon="book-open" title={t.crossRefGoToChapter} disabled={!target} onPress={() => { if (target) { onNavigate(target.id, preview.chapter, preview.verseStart); onClose(); } }} testID="button-go-to-chapter" />
        </View>
      ) : map.isLoading && !local ? (
        <View style={s.row}><ActivityIndicator color={c.primary} /><Text style={[s.muted, { color: c.mutedForeground }]}>{t.crossRefsLoading}</Text></View>
      ) : (
        <View style={{ gap: 10 }}>
          {refs.length ? refs.map((r, i) => (
            <View key={`${refLabel(r)}-${i}`} style={[s.refRow, { borderColor: c.border }]}>
              <Tap onPress={() => { setPreview(r); setCenter(r.verseStart); }} testID={`cross-ref-link-${i}`} style={{ flex: 1, paddingVertical: 10 }}>
                <Text style={[s.refText, { color: c.primary }]}>{refLabel(r)}</Text>
              </Tap>
              <Tap onPress={() => Alert.alert(t.crossRefRemove, refLabel(r), [{ text: w.common.cancel, style: 'cancel' }, { text: t.crossRefRemove, style: 'destructive', onPress: () => void remove(i) }])}
                disabled={busy === i} testID={`cross-ref-remove-${i}`} accessibilityLabel={`${t.crossRefRemove} ${refLabel(r)}`} style={s.icon}>
                {busy === i ? <ActivityIndicator size="small" color={c.mutedForeground} /> : <Feather name="trash-2" size={16} color={c.mutedForeground} />}
              </Tap>
            </View>
          )) : (
            <View style={{ gap: 8 }}>
              <Text style={[s.muted, { color: c.mutedForeground }]}>{map.isError ? errorMessage(map.error) : t.crossRefsNone}</Text>
              <Button variant="outline" title={busy === 'gen' ? t.crossRefsGenerating : t.crossRefsGenerate} loading={busy === 'gen'} disabled={busy === 'gen'} onPress={() => void generate()} testID="button-generate-cross-refs" />
            </View>
          )}
          {adding ? (
            <View style={{ gap: 6 }}>
              <Field value={input} onChangeText={v => { setInput(v); setErr(''); }} placeholder={t.crossRefAddPlaceholder} autoFocus onSubmitEditing={() => void add()} testID="input-add-cross-ref" />
              {err ? <Text style={[s.muted, { color: c.destructive }]}>{err}</Text> : null}
              <View style={s.row}>
                <Button small title={t.crossRefAdd} loading={busy === 'add'} onPress={() => void add()} testID="button-confirm-add-ref" />
                <Button small variant="ghost" title={w.common.cancel} onPress={() => { setAdding(false); setInput(''); setErr(''); }} testID="button-cancel-add-ref" />
              </View>
            </View>
          ) : <Button small variant="ghost" icon="plus" title={t.crossRefAdd} onPress={() => setAdding(true)} testID="button-add-cross-ref" />}
        </View>
      )}
    </Sheet>
  );
}

/* ------------------------------------------------------------------ triple-tap pronunciation */
export function PronunciationSheet({ word, existing, canEdit, onClose, onSpeak }: { word: string | null; existing: string | null; canEdit: boolean; onClose: () => void; onSpeak: (text: string) => void }) {
  const c = useColors(); const qc = useQueryClient(); const { w } = useWeb(); const t = w.strongs;
  const [value, setValue] = useState('');
  useEffect(() => { if (word) setValue(existing ?? ''); }, [word, existing]);
  const display = word ? word.charAt(0).toUpperCase() + word.slice(1) : '';
  const done = (msg: string) => { void qc.invalidateQueries({ queryKey: ['name-pronunciations'] }); Alert.alert(msg); };
  const save = useMutation({ mutationFn: () => api('/api/name-pronunciations', { method: 'POST', json: { name: display, pronunciation: value.trim() } }), onSuccess: () => { done(t.pronunciationSaved); onClose(); }, onError: e => Alert.alert(t.pronunciation, errorMessage(e)) });
  const del = useMutation({ mutationFn: () => api(`/api/name-pronunciations/${encodeURIComponent(display)}`, { method: 'DELETE' }), onSuccess: () => { done(t.pronunciationRemoved); onClose(); }, onError: e => Alert.alert(t.pronunciation, errorMessage(e)) });
  return (
    <Sheet visible={!!word} onClose={onClose} title={t.pronunciation} testID="pronunciation-dialog">
      <View style={{ gap: 12 }}>
        <View><Text style={[s.label, { color: c.mutedForeground }]}>{t.word}</Text><Text style={[s.word, { color: c.foreground }]} testID="pronunciation-word">{display}</Text></View>
        <View style={{ gap: 6 }}>
          <Text style={[s.label, { color: c.mutedForeground }]}>{t.howToSay}</Text>
          {canEdit ? <Field value={value} onChangeText={setValue} placeholder={t.enterPronunciation} autoFocus onSubmitEditing={() => value.trim() && save.mutate()} testID="pronunciation-input" />
            : <Text style={[s.pvText, { color: c.foreground }]}>{existing ?? display}</Text>}
        </View>
        <View style={[s.row, { flexWrap: 'wrap', justifyContent: 'flex-end' }]}>
          <Button small variant="outline" icon="volume-2" title={w.read.readAloud} onPress={() => onSpeak(value.trim() || existing || display)} testID="pronunciation-play" />
          {canEdit && existing ? <Button small variant="destructive" title={t.crossRefRemove} loading={del.isPending} onPress={() => del.mutate()} testID="pronunciation-delete" /> : null}
          <Button small variant="ghost" title={w.common.cancel} onPress={onClose} testID="pronunciation-cancel" />
          {canEdit ? <Button small title={w.common.save} disabled={!value.trim() || save.isPending} loading={save.isPending} onPress={() => save.mutate()} testID="pronunciation-save" /> : null}
        </View>
      </View>
    </Sheet>
  );
}

/* ------------------------------------------------------------------ admin verse edit + validated replace-all */
export function detectWordReplacements(oldText: string, newText: string): { find: string; replace: string }[] {
  const namePattern = /[\w''-]+\s*\([\w''-]+\)/g;
  const extract = (text: string) => { const out: { text: string; index: number }[] = []; let m; const p = new RegExp(namePattern.source, 'g'); while ((m = p.exec(text)) !== null) out.push({ text: m[0], index: m.index }); return out; };
  const oldNames = extract(oldText), newNames = extract(newText);
  const repl = new Map<string, string>();
  if (oldNames.length === newNames.length) for (let i = 0; i < oldNames.length; i++) if (oldNames[i].text !== newNames[i].text) repl.set(oldNames[i].text, newNames[i].text);
  const covered = oldNames.map(n => [n.index, n.index + n.text.length] as [number, number]);
  const inCovered = (pos: number) => covered.some(([a, b]) => pos >= a && pos < b);
  const ow = oldText.split(/\s+/), nw = newText.split(/\s+/);
  if (ow.length === nw.length) {
    let pos = 0;
    for (let i = 0; i < ow.length; i++) {
      const wp = oldText.indexOf(ow[i], pos); pos = wp + ow[i].length;
      if (ow[i] !== nw[i] && !inCovered(wp)) {
        const a = ow[i].replace(/^[^a-zA-Z'(]+|[^a-zA-Z')]+$/g, ''), b = nw[i].replace(/^[^a-zA-Z'(]+|[^a-zA-Z')]+$/g, '');
        if (a.length > 1 && b.length > 1) repl.set(a, b);
      }
    }
  }
  return Array.from(repl.entries()).map(([find, replace]) => ({ find, replace }));
}
type Validation = { find: string; replace: string; affectedVerses: number; strongsEntries: { strongsNumber: string; originalWord: string; definition: string; gloss: string | null; pronunciation: string | null }[]; pronunciation: string };

export function VerseEditSheet({ verse, refLabel, onClose }: { verse: Verse | null; refLabel: string; onClose: () => void }) {
  const c = useColors(); const qc = useQueryClient(); const { w } = useWeb();
  const [text, setText] = useState('');
  const [checking, setChecking] = useState(false);
  const [pending, setPending] = useState<Validation[] | null>(null);
  const [applying, setApplying] = useState(false);
  useEffect(() => { if (verse) setText(verse.text); }, [verse]);
  const original = useRef('');
  const save = useMutation({
    mutationFn: () => { original.current = verse!.text; return api(`/api/verses/${verse!.id}`, { method: 'PUT', json: { text } }); },
    onSuccess: async () => {
      void qc.invalidateQueries({ queryKey: ['chapter', verse!.bookId, verse!.chapter] });
      Alert.alert('Verse updated');
      const repl = detectWordReplacements(original.current, text);
      if (!repl.length) { onClose(); return; }
      setChecking(true);
      const out: Validation[] = [];
      for (const r of repl) {
        try { const d = await api<Omit<Validation, 'find' | 'replace' | 'pronunciation'>>('/api/admin/validate-name-change', { method: 'POST', json: { oldName: r.find, newName: r.replace } }); out.push({ ...d, ...r, pronunciation: '' }); }
        catch { out.push({ ...r, affectedVerses: 0, strongsEntries: [], pronunciation: '' }); }
      }
      setChecking(false); setPending(out);
    },
    onError: e => Alert.alert('Failed to update verse', errorMessage(e)),
  });
  const apply = async () => {
    if (!pending) return; setApplying(true);
    let total = 0, fails = 0;
    for (const v of pending) {
      try { const d = await api<{ count: number }>('/api/admin/replace-all-verses', { method: 'POST', json: { find: v.find, replace: v.replace, pronunciation: v.pronunciation || '' } }); total += d.count ?? 0; }
      catch { fails++; }
    }
    setApplying(false);
    if (total > 0) {
      void qc.invalidateQueries({ queryKey: ['chapter'] });
      void qc.invalidateQueries({ queryKey: ['name-pronunciations'] });
      void qc.invalidateQueries({ queryKey: ['name-replacements'] });
      Alert.alert(`Applied change to ${total} more verse${total === 1 ? '' : 's'} globally`);
    }
    if (fails > 0) Alert.alert(`${fails} replacement${fails === 1 ? '' : 's'} failed to apply globally`);
    setPending(null); onClose();
  };
  const totalAffected = useMemo(() => (pending ?? []).reduce((n, v) => n + v.affectedVerses, 0), [pending]);
  return (
    <Sheet visible={!!verse} onClose={() => { setPending(null); onClose(); }} title={pending ? "Strong's Validation" : `Edit ${refLabel}`} testID={pending ? 'strongs-validation-dialog' : 'verse-editor'}>
      {checking ? <View style={s.row} testID="validation-loading"><ActivityIndicator color={c.primary} /><Text style={[s.muted, { color: c.mutedForeground }]}>Checking Strong's concordance...</Text></View> :
      pending ? (
        <View style={{ gap: 12 }}>
          <Text style={[s.muted, { color: c.mutedForeground }]}>Review the Strong's concordance entries below to confirm the name change aligns with scripture before applying everywhere.</Text>
          {pending.map((v, idx) => (
            <View key={idx} style={[s.val, { borderColor: c.border, backgroundColor: c.card }]} testID={`validation-entry-${idx}`}>
              <View style={s.row}>
                <Text style={[s.refText, { color: c.foreground, flex: 1 }]}>{v.find} <Text style={{ color: c.mutedForeground }}>→</Text> {v.replace}</Text>
                <Text style={[s.badge, { backgroundColor: c.secondary, color: c.secondaryForeground }]}>{v.affectedVerses} verse{v.affectedVerses !== 1 ? 's' : ''}</Text>
              </View>
              {v.strongsEntries.length ? <>
                <Text style={[s.label, { color: c.primary }]}>Strong's entries found</Text>
                {v.strongsEntries.map((e, ei) => (
                  <View key={ei} testID={`strongs-entry-${idx}-${ei}`} style={{ gap: 2 }}>
                    <Text style={[s.pvText, { color: c.foreground }]}><Text style={{ fontFamily: fonts.sansBold, color: c.primary }}>{e.strongsNumber}</Text>  {e.originalWord}{e.pronunciation ? ` (${e.pronunciation})` : ''}</Text>
                    {e.gloss ? <Text style={[s.muted, { color: c.mutedForeground }]}>Gloss: {e.gloss}</Text> : null}
                    <Text style={[s.muted, { color: c.mutedForeground }]}>{e.definition}</Text>
                  </View>
                ))}
              </> : <Text style={[s.muted, { color: c.destructive }]}>No matching Strong's entries found — proceed with caution</Text>}
              <Field value={v.pronunciation} onChangeText={p => setPending(prev => prev ? prev.map((x, i) => i === idx ? { ...x, pronunciation: p } : x) : prev)}
                placeholder="TTS Pronunciation (optional), e.g. Ya-ra-wa-sa-lam" testID={`input-pronunciation-${idx}`} />
            </View>
          ))}
          <View style={[s.row, { justifyContent: 'flex-end' }]}>
            <Button small variant="outline" title="Cancel" onPress={() => { setPending(null); onClose(); }} testID="button-cancel-replacements" />
            <Button small title={`Apply to All ${totalAffected} Verses`} loading={applying} onPress={() => void apply()} testID="button-confirm-replacements" />
          </View>
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          <Field value={text} onChangeText={setText} multiline testID="input-verse-edit" style={{ minHeight: 140, textAlignVertical: 'top', paddingTop: 12, fontFamily: fonts.serif, fontSize: 16 }} />
          <View style={[s.row, { justifyContent: 'flex-end' }]}>
            <Button small variant="ghost" title={w.common.cancel} onPress={onClose} testID="button-cancel-verse-edit" />
            <Button small icon="check" title={w.common.save} disabled={!text.trim() || text === verse?.text} loading={save.isPending} onPress={() => save.mutate()} testID="button-save-verse-edit" />
          </View>
        </View>
      )}
    </Sheet>
  );
}

/* ------------------------------------------------------------------ admin book name / introduction */
export function TextEditSheet({ open, title, initial, multiline, onClose, onSave, testID }: { open: boolean; title: string; initial: string; multiline?: boolean; onClose: () => void; onSave: (v: string) => Promise<unknown>; testID: string }) {
  const { w } = useWeb();
  const [v, setV] = useState(initial); const [busy, setBusy] = useState(false);
  useEffect(() => { if (open) setV(initial); }, [open, initial]);
  const save = async () => { setBusy(true); try { await onSave(v.trim()); onClose(); } catch (e) { Alert.alert(title, errorMessage(e)); } finally { setBusy(false); } };
  return (
    <Sheet visible={open} onClose={onClose} title={title} testID={testID}>
      <View style={{ gap: 10 }}>
        <Field value={v} onChangeText={setV} multiline={multiline} testID={`${testID}-input`} style={multiline ? { minHeight: 220, textAlignVertical: 'top', paddingTop: 12 } : undefined} />
        <View style={[s.row, { justifyContent: 'flex-end' }]}>
          <Button small variant="ghost" title={w.common.cancel} onPress={onClose} testID={`${testID}-cancel`} />
          <Button small icon="check" title={w.common.save} disabled={!v.trim()} loading={busy} onPress={() => void save()} testID={`${testID}-save`} />
        </View>
      </View>
    </Sheet>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 36 },
  link: { fontFamily: fonts.sansMedium, fontSize: 14 },
  muted: { fontFamily: fonts.sans, fontSize: 13.5, lineHeight: 19 },
  arrow: { alignItems: 'center', minHeight: 32, justifyContent: 'center' },
  pv: { borderWidth: 1, borderColor: 'transparent', borderRadius: 8, padding: 8 },
  pvText: { fontFamily: fonts.serif, fontSize: 15, lineHeight: 23 },
  refRow: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth },
  refText: { fontFamily: fonts.sansSemi, fontSize: 15 },
  icon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  label: { fontFamily: fonts.sansSemi, fontSize: 11, letterSpacing: 1, textTransform: 'uppercase' },
  word: { fontFamily: fonts.serifSemi, fontSize: 22, marginTop: 2 },
  val: { borderWidth: 1, borderRadius: 10, padding: 12, gap: 8 },
  badge: { fontFamily: fonts.sansSemi, fontSize: 11, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2, overflow: 'hidden' },
});
