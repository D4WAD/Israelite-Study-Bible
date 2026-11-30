import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, SectionList, Share, StyleSheet, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { authenticatedFetch } from '@/lib/api';
import { fmt, useWeb } from '@/lib/study';
import {
  CHAR_SETS, ENGLISH_KEYS, EXAMPLE_NAMES, HEBREW_NAME_DIRECTORY, MODE_INFO, STRONGS_NAMES, TRANSLATE_EXAMPLES, transliterateName,
  type DirectoryEntry, type KeyboardMode, type TranslateDirection, type TranslateResult,
} from '@/lib/content/name-translator-data';
import { PanelGate } from '@/components/PanelGate';
import { Button, Card, Chip, Field, Header, Segmented, Skeleton, Tap } from '@/components/ui';

function useCopied() { const [v, set] = useState(false); return { v, copy: (t: string) => { void Clipboard.setStringAsync(t); set(true); setTimeout(() => set(false), 2000); } }; }

function KeyboardPanel({ spelling, setSpelling }: { spelling: string; setSpelling: React.Dispatch<React.SetStateAction<string>> }) {
  const c = useColors(); const { w } = useWeb(); const t = w.keyboard;
  const [mode, setMode] = useState<KeyboardMode>('lashawan_modern');
  const [last, setLast] = useState<{ char: string; name: string } | null>(null);
  const copied = useCopied();
  const heb = mode !== 'english'; const paleo = mode === 'paleo' || mode === 'lashawan_paleo';
  const add = (s: string) => setSpelling(p => p + s);
  const back = () => setSpelling(p => { const a = [...p]; a.pop(); return a.join(''); });
  const modes: KeyboardMode[] = ['english', 'modern', 'paleo', 'lashawan_modern', 'lashawan_paleo'];
  return (
    <View style={{ gap: 12 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        {modes.map(m => <Chip key={m} label={MODE_INFO[m].short} selected={mode === m} onPress={() => setMode(m)} testID={`button-mode-${m}`} />)}
      </ScrollView>
      {MODE_INFO[mode].badge ? <Text style={[s.badge, { color: c.primary, borderColor: c.primary }]}>{MODE_INFO[mode].badge}</Text> : null}
      <Text style={[s.meta, { color: c.mutedForeground }]}>{MODE_INFO[mode].desc}</Text>
      <Card style={{ gap: 8 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          <Button small variant="outline" icon={copied.v ? 'check' : 'copy'} title={copied.v ? t.copied : t.copy} disabled={!spelling} onPress={() => copied.copy(spelling)} testID="button-copy-spelling" />
          <Button small variant="outline" icon="clipboard" title={t.paste} onPress={() => void Clipboard.getStringAsync().then(x => add(x))} testID="button-paste-spelling" />
          <Button small variant="outline" icon="share-2" title={t.share} disabled={!spelling} onPress={() => void Share.share({ message: spelling })} testID="button-share-spelling" />
          <Button small variant="outline" icon="trash-2" title={t.clear} disabled={!spelling} onPress={() => setSpelling('')} testID="button-clear-spelling" />
        </View>
        <Field value={spelling} onChangeText={setSpelling} multiline placeholder={t.spellingPlaceholder} testID="textarea-spelling"
          style={{ minHeight: 80, textAlign: heb ? 'right' : 'left', fontSize: heb ? 24 : 18, writingDirection: heb ? 'rtl' : 'ltr' }} />
        {last ? <Text style={[s.meta, { color: c.mutedForeground }]}><Text style={{ fontSize: 18, color: c.foreground }}>{last.char}</Text>  {last.name}</Text> : null}
      </Card>
      {mode === 'english' ? (
        <View style={{ gap: 6 }}>
          {ENGLISH_KEYS.map((row, ri) => (
            <View key={ri} style={{ flexDirection: 'row', justifyContent: 'center', gap: 4 }}>
              {ri === 2 ? <Tap onPress={back} testID="button-backspace" style={[s.key, s.wide, { backgroundColor: c.secondary, borderColor: c.border }]}><Feather name="delete" size={16} color={c.foreground} /></Tap> : null}
              {row.map(k => <Tap key={k} onPress={() => add(k)} testID={`button-key-${k.toLowerCase()}`} style={[s.key, { backgroundColor: c.card, borderColor: c.border }]}><Text style={[s.keyText, { color: c.foreground }]}>{k}</Text></Tap>)}
            </View>
          ))}
          <Tap onPress={() => add(' ')} testID="button-key-space" style={[s.key, { alignSelf: 'center', width: '60%', backgroundColor: c.card, borderColor: c.border }]}><Text style={[s.meta, { color: c.foreground }]}>{t.space}</Text></Tap>
        </View>
      ) : (
        <View style={s.grid}>
          {CHAR_SETS[mode].map((e, i) => (
            <Tap key={i} onPress={() => { add(e.char); setLast(e); }} testID={`button-char-${e.name.toLowerCase().replace(/[() ]/g, '-')}`} accessibilityLabel={e.name} style={[s.char, { backgroundColor: c.card, borderColor: c.border }]}>
              <Text style={{ fontSize: paleo ? 20 : 24, color: c.foreground }}>{e.char}</Text>
              <Text style={[s.tiny, { color: c.mutedForeground }]}>{e.name}</Text>
            </Tap>
          ))}
          <Tap onPress={() => add(' ')} testID="button-char-space" style={[s.char, { backgroundColor: c.secondary, borderColor: c.border, width: '38%' }]}><Text style={[s.meta, { color: c.foreground }]}>{t.space}</Text></Tap>
          <Tap onPress={back} testID="button-char-backspace" style={[s.char, { backgroundColor: c.secondary, borderColor: c.border }]}><Feather name="delete" size={18} color={c.foreground} /></Tap>
        </View>
      )}
    </View>
  );
}

function TranslatePanel() {
  const c = useColors(); const { w } = useWeb(); const t = w.keyboard;
  const [input, setInput] = useState(''); const [dir, setDir] = useState<TranslateDirection>('english');
  const [script, setScript] = useState<Exclude<KeyboardMode, 'english'>>('modern');
  const [result, setResult] = useState<TranslateResult | null>(null);
  const [loading, setLoading] = useState(false); const [error, setError] = useState<string | null>(null);
  const ctrl = useRef<AbortController | null>(null);
  useEffect(() => () => ctrl.current?.abort(), []);
  const go = async () => {
    if (!input.trim()) return;
    ctrl.current?.abort(); const a = new AbortController(); ctrl.current = a;
    setLoading(true); setError(null); setResult(null);
    try {
      const res = await authenticatedFetch('/api/keyboard-translate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: input.trim(), direction: dir, script }), signal: a.signal });
      if (!res.ok) throw new Error();
      setResult(await res.json() as TranslateResult);
    } catch { if (!a.signal.aborted) setError(t.translateError); } finally { if (ctrl.current === a) setLoading(false); }
  };
  const heb = dir === 'english';
  const box = (label: string, value: string, id: string, big?: boolean, rtl?: boolean) => (
    <View style={{ gap: 2 }}><Text style={[s.label, { color: c.mutedForeground }]}>{label}</Text><Text selectable testID={id} style={[big ? s.big : s.body, { color: c.foreground, textAlign: rtl ? 'right' : 'left' }]}>{value}</Text></View>
  );
  return (
    <View style={{ gap: 12 }}>
      <Button variant="outline" icon="repeat" title={dir === 'english' ? t.englishToHebrew : t.hebrewToEnglish} onPress={() => { setDir(d => d === 'english' ? 'hebrew' : 'english'); setResult(null); }} testID="button-swap-direction" />
      {dir === 'english' ? <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        {([['modern', t.modernHebrew], ['paleo', t.paleoHebrew], ['lashawan_modern', 'LQ Modern'], ['lashawan_paleo', 'LQ Paleo']] as const).map(([k, l]) => <Chip key={k} label={l} selected={script === k} onPress={() => { setScript(k); setResult(null); }} testID={`button-script-${k}`} />)}
      </ScrollView> : null}
      <Card style={{ gap: 10 }}>
        <Field value={input} onChangeText={setInput} multiline placeholder={dir === 'english' ? t.typeEnglish : t.typeHebrew} testID="textarea-translate-input"
          style={{ minHeight: 100, textAlign: dir === 'hebrew' ? 'right' : 'left', fontSize: dir === 'hebrew' ? 20 : 17 }} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
          <Text style={[s.meta, { color: c.mutedForeground }]}>{t.tryExamples}</Text>
          {TRANSLATE_EXAMPLES.map(ex => <Chip key={ex} label={ex} selected={input === ex} onPress={() => setInput(ex)} testID={`button-example-${ex.toLowerCase().replace(/\s+/g, '-')}`} />)}
        </View>
        <Button icon="globe" title={loading ? t.translating : t.translate} loading={loading} disabled={!input.trim() || loading} onPress={() => void go()} testID="button-translate" />
      </Card>
      {loading ? <Card style={{ gap: 8 }}><Skeleton height={24} width="60%" /><Skeleton height={14} /></Card> : null}
      {error ? <Card><Text style={[s.body, { color: c.destructive }]} testID="text-translate-error">{error}</Text><Button small variant="outline" title="Retry" onPress={() => void go()} testID="button-retry-translate" /></Card> : null}
      {result ? <Card style={{ gap: 12 }} >
        {box(heb ? t.hebrewTranslation : t.englishTranslation, result.translation, 'text-translation', true, heb)}
        {result.transliteration ? box(t.transliteration, result.transliteration, 'text-transliteration') : null}
        {result.lashawanTranslation ? box(t.lashawanQadash, result.lashawanTranslation, 'text-lashawan-translation', true, heb) : null}
        {result.lashawanTransliteration ? box(t.lashawanPronunciation, result.lashawanTransliteration, 'text-lashawan-transliteration') : null}
        {result.meaning ? box(t.nameMeaning, result.meaning, 'text-meaning') : null}
      </Card> : null}
    </View>
  );
}

function NameStudy({ name, setName }: { name: string; setName: (n: string) => void }) {
  const c = useColors(); const { w } = useWeb(); const t = w.keyboard; const copied = useCopied();
  const match = STRONGS_NAMES[name.trim().toLowerCase()] ?? null;
  const breakdown = useMemo(() => match
    ? match.letterBreakdown.map(b => ({ original: b.letter, lashawan: b.name, ancient: b.ancient, modern: b.modern, name: b.name, sound: b.sound, pictograph: b.pictograph, isSpace: false }))
    : name.trim() ? transliterateName(name.trim()) : [], [name, match]);
  const lq = match ? match.lashawan : breakdown.map(b => b.isSpace ? ' ' : b.sound).join('');
  const anc = breakdown.map(b => b.isSpace ? ' ' : b.ancient).join('');
  const mod = breakdown.map(b => b.isSpace ? ' ' : b.modern).join('');
  return (
    <View style={{ gap: 12 }}>
      <Card style={{ gap: 8 }}>
        <Text style={[s.label, { color: c.mutedForeground }]}>{t.enterName}</Text>
        <Field value={name} onChangeText={setName} placeholder={t.namePlaceholder} testID="input-name" autoCorrect={false} />
        <Text style={[s.meta, { color: c.mutedForeground }]}>{t.tryNames}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {EXAMPLE_NAMES.map(n => <Chip key={n} label={n} selected={name.toLowerCase() === n.toLowerCase()} onPress={() => setName(n)} testID={`button-example-${n.toLowerCase().replace(/[() ]/g, '-')}`} />)}
        </ScrollView>
      </Card>
      {breakdown.length ? <>
        {match ? <Text style={[s.meta, { color: c.foreground, backgroundColor: c.secondary, padding: 10, borderRadius: 10 }]} testID="badge-strongs">Strong's {match.strongs} — {match.hebrew} — "{match.meaning}"</Text> : null}
        <Card style={{ gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={[s.h, { color: c.foreground, flex: 1 }]}>{t.translationResult}</Text>
            <Button small variant="ghost" icon={copied.v ? 'check' : 'copy'} title={copied.v ? t.copied : t.copy} testID="button-copy-result"
              onPress={() => copied.copy(`${name} → ${lq} | ${t.ancientHebrew}: ${anc} | ${t.modernHebrew}: ${mod}`)} />
          </View>
          {match ? <Text style={[s.meta, { color: c.mutedForeground }]} testID="text-name-meaning">{t.meaningOf} {name}: <Text style={{ color: c.foreground, fontStyle: 'italic' }}>"{match.meaning}"</Text></Text> : null}
          {[[t.english, name, 'english'], [t.lashawanQadash, lq, 'lashawan'], [t.ancientHebrew, anc, 'ancient'], [t.modernHebrew, mod, 'modern']].map(([l, v, id], i) => (
            <View key={id} style={[s.formRow, { borderColor: c.border }]}><Text style={[s.label, { color: c.mutedForeground, width: 110 }]}>{l}</Text>
              <Text selectable testID={`text-${id}-name`} style={[i === 1 ? s.lq : s.formVal, { color: i === 1 ? c.primary : c.foreground, flex: 1, textAlign: i > 1 ? 'right' : 'left' }]}>{v}</Text></View>
          ))}
        </Card>
        <Card style={{ gap: 6 }}>
          <Text style={[s.h, { color: c.foreground }]}>{t.letterBreakdown}</Text>
          <Text style={[s.meta, { color: c.mutedForeground }]}>{match ? fmt(t.strongsBased, { number: match.strongs }) : t.generalTranslit}</Text>
          <View testID="table-breakdown">
            {breakdown.filter(b => !b.isSpace).map((b, i) => (
              <View key={i} style={[s.brow, { borderColor: c.border }]}>
                <Text style={[s.formVal, { color: c.foreground, width: 34 }]}>{b.original}</Text>
                <View style={{ flex: 1 }}><Text style={[s.name, { color: c.foreground }]}>{b.name} <Text style={{ color: c.mutedForeground }}>({b.sound})</Text></Text><Text style={[s.meta, { color: c.mutedForeground }]}>{b.pictograph}</Text></View>
                <Text style={{ fontSize: 20, color: c.foreground }}>{b.ancient}</Text>
                <Text style={{ fontSize: 20, color: c.foreground, width: 28, textAlign: 'right' }}>{b.modern}</Text>
              </View>
            ))}
          </View>
        </Card>
      </> : null}
    </View>
  );
}

function NamesPanel({ name, setName, header }: { name: string; setName: (n: string) => void; header: React.ReactNode }) {
  const c = useColors(); const insets = useSafeAreaInsets(); const { w, lang } = useWeb(); const t = w.keyboard;
  const [q, setQ] = useState('');
  const list = useRef<SectionList<DirectoryEntry>>(null);
  const sections = useMemo(() => {
    const n = q.trim().toLowerCase();
    const f = n ? HEBREW_NAME_DIRECTORY.filter(e => e.english.toLowerCase().includes(n) || e.sacred.toLowerCase().includes(n) || (lang === 'es' ? e.meaningEs : e.meaning).toLowerCase().includes(n)) : HEBREW_NAME_DIRECTORY;
    const m = new Map<string, DirectoryEntry[]>();
    for (const e of f) { const k = e.english[0].toUpperCase(); if (!m.has(k)) m.set(k, []); m.get(k)!.push(e); }
    return Array.from(m.entries()).sort((a, b) => a[0].localeCompare(b[0])).map(([title, data]) => ({ title, data }));
  }, [q, lang]);
  const count = sections.reduce((a, x) => a + x.data.length, 0);
  const avail = new Set(sections.map(x => x.title));
  const study = (n: string) => { setName(n); list.current?.getScrollResponder()?.scrollTo({ y: 0, animated: true }); };
  return (
    <SectionList ref={list} sections={sections} keyExtractor={e => e.english} stickySectionHeadersEnabled={false} keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ padding: 16, paddingBottom: 60 + insets.bottom }} initialNumToRender={20}
      onScrollToIndexFailed={() => undefined}
      ListHeaderComponent={<View style={{ gap: 14, marginBottom: 10 }}>
        {header}
        <NameStudy name={name} setName={setName} />
        <View style={{ gap: 6 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Text style={[s.h, { color: c.foreground, flex: 1 }]}>{t.directoryTitle}</Text><Text style={[s.meta, { color: c.mutedForeground }]} testID="text-directory-count">{fmt(t.directoryCount, { count })}</Text></View>
          <Text style={[s.meta, { color: c.mutedForeground }]}>{t.directorySubtitle}</Text>
          <Field value={q} onChangeText={setQ} placeholder={t.commonNamesSearch} testID="input-directory-search" />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 2 }}>
            {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l => { const si = sections.findIndex(x => x.title === l); return (
              <Tap key={l} disabled={!avail.has(l)} onPress={() => list.current?.scrollToLocation({ sectionIndex: si, itemIndex: 0, viewOffset: 40 })} testID={`button-jump-${l}`} style={s.jump}>
                <Text style={[s.name, { color: avail.has(l) ? c.primary : c.border }]}>{l}</Text>
              </Tap>); })}
          </View>
        </View>
      </View>}
      ListEmptyComponent={<Text style={[s.body, { color: c.mutedForeground, textAlign: 'center', padding: 20 }]} testID="text-directory-empty">{t.commonNamesEmpty}</Text>}
      renderSectionHeader={({ section }) => <Text style={[s.letterHead, { color: c.primary, borderColor: c.border }]} testID={`heading-letter-${section.title}`}>{section.title}</Text>}
      renderItem={({ item: n }) => { const slug = n.english.toLowerCase(); const active = name.trim().toLowerCase() === slug; return (
        <Tap onPress={() => study(n.english)} testID={`card-name-${slug}`} style={[s.card, { backgroundColor: c.card, borderColor: active ? c.primary : c.border }]}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
            <View style={{ flex: 1 }}><Text style={[s.name, { color: c.foreground }]}>{n.english}</Text><Text style={[s.lq, { color: c.primary }]}>{n.sacred}</Text></View>
            {n.community ? <Text style={[s.badge, { color: c.primary, borderColor: c.primary }]} testID={`badge-community-${slug}`}>{t.communityBadge}</Text> : <Feather name="star" size={14} color={c.mutedForeground} />}
          </View>
          <View style={{ flexDirection: 'row', gap: 16 }}>
            <View><Text style={[s.tiny, { color: c.mutedForeground }]}>{t.paleoHebrew}</Text><Text style={{ fontSize: 18, color: c.foreground }}>{n.paleo}</Text></View>
            <View><Text style={[s.tiny, { color: c.mutedForeground }]}>{t.modernHebrew}</Text><Text style={{ fontSize: 18, color: c.foreground }}>{n.modern}</Text></View>
          </View>
          <Text style={[s.meta, { color: c.mutedForeground, fontStyle: 'italic' }]}>"{lang === 'es' ? n.meaningEs : n.meaning}"</Text>
        </Tap>); }} />
  );
}

export default function NameTranslator() {
  const c = useColors(); const insets = useSafeAreaInsets(); const { w, lang } = useWeb(); const t = w.keyboard;
  const [tab, setTab] = useState<'keyboard' | 'translate' | 'names'>('keyboard');
  const [spelling, setSpelling] = useState(''); const [name, setName] = useState('');
  const top = (
    <View style={{ gap: 12 }}>
      <Text style={[s.body, { color: c.mutedForeground }]}>{t.subtitle}</Text>
      <Segmented options={[{ value: 'keyboard', label: t.keyboardTab }, { value: 'translate', label: t.translateTab }, { value: 'names', label: t.hebrewNamesTab }]} value={tab} onChange={setTab} testID="name-translator-tabs" />
    </View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <Header back title={t.title} />
      <PanelGate panel="translator" needsAccount={false} es={lang === 'es'} label={t.title}>
        {tab === 'names' ? <NamesPanel name={name} setName={setName} header={top} /> : (
          <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 60 + insets.bottom, gap: 14 }} keyboardShouldPersistTaps="handled">
            {top}
            {tab === 'keyboard' ? <KeyboardPanel spelling={spelling} setSpelling={setSpelling} /> : <TranslatePanel />}
          </ScrollView>
        )}
      </PanelGate>
    </View>
  );
}
const s = StyleSheet.create({
  h: { fontFamily: fonts.serifSemi, fontSize: 17 },
  body: { fontFamily: fonts.sans, fontSize: 14.5, lineHeight: 22 },
  big: { fontFamily: fonts.serifSemi, fontSize: 24, lineHeight: 34 },
  meta: { fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 18 },
  tiny: { fontFamily: fonts.sans, fontSize: 10 },
  label: { fontFamily: fonts.sansSemi, fontSize: 10.5, letterSpacing: 1, textTransform: 'uppercase' },
  name: { fontFamily: fonts.sansSemi, fontSize: 14 },
  lq: { fontFamily: fonts.sansBold, fontSize: 15, letterSpacing: 0.5 },
  formVal: { fontFamily: fonts.serif, fontSize: 20 },
  badge: { fontFamily: fonts.sansSemi, fontSize: 10.5, borderWidth: 1, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2, alignSelf: 'flex-start' },
  key: { minWidth: 30, height: 42, borderWidth: 1, borderRadius: 8, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  wide: { minWidth: 44 },
  keyText: { fontFamily: fonts.sansSemi, fontSize: 15 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  char: { width: '18%', height: 58, borderWidth: 1, borderRadius: 10, alignItems: 'center', justifyContent: 'center', gap: 2 },
  formRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderTopWidth: StyleSheet.hairlineWidth },
  brow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth },
  jump: { width: 26, height: 28, alignItems: 'center', justifyContent: 'center' },
  letterHead: { fontFamily: fonts.serifSemi, fontSize: 20, paddingTop: 14, paddingBottom: 6 },
  card: { borderWidth: 1, borderRadius: 14, padding: 14, gap: 8, marginBottom: 8 },
});
