import React, { useEffect, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useQuery } from '@tanstack/react-query';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { authenticatedFetch } from '@/lib/api';
import { publicGet } from '@/lib/offline';
import { errorMessage, type Verse } from '@/lib/data';
import { useWeb } from '@/lib/study';
import { RefPicker, useBooks } from '@/components/kit';
import { PanelGate } from '@/components/PanelGate';
import { Button, Card, Chip, Field, Header, Segmented, Skeleton } from '@/components/ui';

type WordEntry = { original: string; transliteration: string; meaning: string; strongs: string | null; partOfSpeech: string };
type Result = { detectedLanguage: 'Hebrew' | 'Aramaic' | 'Greek' | 'Other'; originalText: string; translation: string; transliteration: string; wordBreakdown: WordEntry[]; notes: string };

/* eslint-disable @typescript-eslint/no-explicit-any */
function normalize(raw: any): Result {
  const langs = ['Hebrew', 'Aramaic', 'Greek', 'Other'] as const;
  const str = (v: any) => (typeof v === 'string' ? v : '');
  const wb = Array.isArray(raw?.wordBreakdown) ? raw.wordBreakdown : [];
  return {
    detectedLanguage: langs.includes(raw?.detectedLanguage) ? raw.detectedLanguage : 'Other',
    originalText: str(raw?.originalText), translation: str(raw?.translation), transliteration: str(raw?.transliteration),
    wordBreakdown: wb.slice(0, 60).map((w: any) => ({ original: str(w?.original), transliteration: str(w?.transliteration), meaning: str(w?.meaning), strongs: typeof w?.strongs === 'string' ? w.strongs : null, partOfSpeech: str(w?.partOfSpeech) })),
    notes: str(raw?.notes),
  };
}

function useTranslate() {
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const ctrl = useRef<AbortController | null>(null);
  useEffect(() => () => ctrl.current?.abort(), []);
  const run = async (body: Record<string, string>, fail: string) => {
    ctrl.current?.abort(); const c = new AbortController(); ctrl.current = c;
    setBusy(true);
    try {
      const res = await authenticatedFetch('/api/translator/translate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: c.signal });
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(json?.message || fail);
      setResult(normalize(json));
    } catch (e) { if (!c.signal.aborted) Alert.alert('Translation failed', errorMessage(e) || fail); }
    finally { if (ctrl.current === c) setBusy(false); }
  };
  return { result, busy, run, clear: () => setResult(null) };
}

function Copy({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return <Button small variant="ghost" icon={done ? 'check' : 'copy'} title={done ? 'Copied' : 'Copy'} testID={`button-copy-${label}`}
    onPress={() => { void Clipboard.setStringAsync(text); setDone(true); setTimeout(() => setDone(false), 1500); }} />;
}

function ResultPanel({ r }: { r: Result }) {
  const c = useColors();
  const rtl = r.detectedLanguage === 'Hebrew' || r.detectedLanguage === 'Aramaic';
  return (
    <View style={{ gap: 12 }}>
      {r.originalText ? <Card style={{ gap: 6 }}>
        <View style={s.cardHead}><Text style={[s.h, { color: c.foreground }]}>Original</Text><Text style={[s.badge, { borderColor: c.border, color: c.mutedForeground }]}>{r.detectedLanguage}</Text></View>
        <Text selectable style={[s.orig, { color: c.foreground, textAlign: rtl ? 'right' : 'left', writingDirection: rtl ? 'rtl' : 'ltr' }]}>{r.originalText}</Text>
        <Copy text={r.originalText} label="original-result" />
      </Card> : null}
      <Card style={{ gap: 6 }}>
        <Text style={[s.h, { color: c.foreground }]}>Translation</Text>
        <Text selectable style={[s.body, { color: c.foreground }]}>{r.translation || '—'}</Text>
        {r.translation ? <Copy text={r.translation} label="translation" /> : null}
      </Card>
      {r.transliteration ? <Card style={{ gap: 6 }}><Text style={[s.h, { color: c.foreground }]}>Transliteration</Text><Text selectable style={[s.body, { color: c.foreground, fontStyle: 'italic' }]}>{r.transliteration}</Text><Copy text={r.transliteration} label="transliteration" /></Card> : null}
      {r.wordBreakdown.length ? <Card style={{ gap: 8 }}>
        <Text style={[s.h, { color: c.foreground }]}>Word-by-word</Text>
        {r.wordBreakdown.map((w, i) => (
          <View key={i} style={[s.word, { borderColor: c.border }]}>
            <Text style={[s.origSmall, { color: c.primary, textAlign: rtl ? 'right' : 'left' }]}>{w.original}</Text>
            {w.transliteration ? <Text style={[s.meta, { color: c.mutedForeground, fontStyle: 'italic' }]}>{w.transliteration}</Text> : null}
            <Text style={[s.body, { color: c.foreground }]}>{w.meaning}</Text>
            <View style={{ flexDirection: 'row', gap: 6 }}>{w.strongs ? <Text style={[s.badge, { borderColor: c.border, color: c.mutedForeground }]}>{w.strongs}</Text> : null}{w.partOfSpeech ? <Text style={[s.meta, { color: c.mutedForeground }]}>{w.partOfSpeech}</Text> : null}</View>
          </View>
        ))}
      </Card> : null}
      {r.notes ? <Card style={{ gap: 6 }}><Text style={[s.h, { color: c.foreground }]}>Notes</Text><Text selectable style={[s.body, { color: c.mutedForeground }]}>{r.notes}</Text></Card> : null}
    </View>
  );
}

const Pending = ({ text }: { text: string }) => { const c = useColors(); return <Card style={{ gap: 8 }}><Text style={[s.meta, { color: c.mutedForeground }]}>{text}</Text><Skeleton height={14} /><Skeleton height={14} width="80%" /><Skeleton height={14} width="60%" /></Card>; };

function VerseTab() {
  const c = useColors(); const books = useBooks(); const t = useTranslate();
  const [ref, setRef] = useState<{ bookId?: number; chapter?: string; verse?: string }>({});
  const [sub, setSub] = useState<{ bookId: number; chapter: number; verse: number } | null>(null);
  const chapter = useQuery({ queryKey: ['chapter', sub?.bookId, sub?.chapter, 'isb'], queryFn: () => publicGet<Verse[]>(`/api/books/${sub!.bookId}/chapters/${sub!.chapter}?version=isb`), enabled: !!sub });
  const book = books.data?.find(b => b.id === sub?.bookId);
  const verse = chapter.data?.find(v => v.verse === sub?.verse);
  const lookup = () => {
    const b = ref.bookId, ch = parseInt(ref.chapter ?? '', 10), v = parseInt(ref.verse ?? '', 10);
    if (!b || !ch || !v) return Alert.alert('Missing reference', 'Please pick a book and enter a chapter and verse.');
    t.clear(); setSub({ bookId: b, chapter: ch, verse: v });
  };
  return (
    <View style={{ gap: 12 }}>
      <Card style={{ gap: 10 }}>
        <RefPicker value={ref} onChange={setRef} />
        <Button icon="search" title="Look up verse" onPress={lookup} testID="button-lookup-verse" />
      </Card>
      {sub ? chapter.isLoading ? <Pending text="Loading verse…" /> : chapter.isError ? <Card><Text style={[s.meta, { color: c.destructive }]}>{errorMessage(chapter.error)}</Text><Button small variant="outline" title="Retry" onPress={() => chapter.refetch()} testID="button-retry-verse" /></Card>
        : !verse ? <Card><Text style={[s.meta, { color: c.mutedForeground }]}>Verse not found.</Text></Card> : (
        <Card style={{ gap: 8 }}>
          <Text style={[s.label, { color: c.mutedForeground }]}>{book?.name} {sub.chapter}:{sub.verse} · English (ISB)</Text>
          <Text selectable style={[s.verse, { color: c.foreground }]} testID="text-english">{verse.text}</Text>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <Copy text={verse.text} label="english" />
            <View style={{ flex: 1 }} />
            <Button icon="globe" title="Show original & translate" loading={t.busy} disabled={t.busy} testID="button-translate-verse"
              onPress={() => void t.run({ text: verse.text, mode: 'reference', reference: `${book?.name} ${sub.chapter}:${sub.verse}`, testament: book?.testament ?? '' }, 'Could not translate this verse.')} />
          </View>
        </Card>
      ) : null}
      {t.busy ? <Pending text="Reconstructing original-language text…" /> : null}
      {t.result && !t.busy ? <>
        <Text style={[s.meta, { color: c.mutedForeground, fontStyle: 'italic' }]} testID="text-reconstruction-disclaimer">The original Hebrew/Greek shown here is reconstructed by AI from the English text. For verse-by-verse word study, please cross-reference with Strong's Concordance or a critical edition.</Text>
        <ResultPanel r={t.result} />
      </> : null}
    </View>
  );
}

function CustomTab() {
  const c = useColors(); const t = useTranslate();
  const [input, setInput] = useState(''); const [mode, setMode] = useState('auto');
  return (
    <View style={{ gap: 12 }}>
      <Card style={{ gap: 10 }}>
        <Field value={input} onChangeText={setInput} multiline style={{ minHeight: 120, textAlignVertical: 'top' }} testID="input-custom-text"
          placeholder={"Paste any Hebrew, Greek, or Aramaic passage here — for example, \u200Eבְּרֵאשִׁית בָּרָא אֱלֹהִים — and we'll translate it for you."} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {[['auto', 'Auto-detect'], ['Hebrew', 'Hebrew'], ['Aramaic', 'Aramaic'], ['Greek', 'Greek']].map(([v, l]) => <Chip key={v} label={l} selected={mode === v} onPress={() => setMode(v)} testID={`mode-${v}`} />)}
        </ScrollView>
        <Text style={[s.meta, { color: c.mutedForeground }]}>{input.length}/4000</Text>
        <Button icon="globe" title="Translate" loading={t.busy} disabled={!input.trim() || t.busy} onPress={() => void t.run({ text: input, mode }, 'Could not translate the text. Please try again.')} testID="button-translate-custom" />
      </Card>
      {t.busy ? <Pending text="Translating…" /> : null}
      {t.result && !t.busy ? <ResultPanel r={t.result} /> : null}
    </View>
  );
}

export default function OriginalTranslator() {
  const c = useColors(); const { lang } = useWeb();
  const [tab, setTab] = useState<'verse' | 'custom'>('verse');
  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <Header back title="Original-Text Translator" />
      <PanelGate panel="original-translator" needsAccount={false} es={lang === 'es'} label="Original-Text Translator">
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 60, gap: 14 }} keyboardShouldPersistTaps="handled">
          <Text style={[s.body, { color: c.mutedForeground }]}>Look up any verse and see the original Hebrew, Aramaic, or Greek with a fresh English translation — or paste your own passage in any of those languages and get it translated word-by-word.</Text>
          <Segmented options={[{ value: 'verse', label: 'Verse Lookup' }, { value: 'custom', label: 'Custom Text' }]} value={tab} onChange={setTab} testID="translator-tabs" />
          {tab === 'verse' ? <VerseTab /> : <CustomTab />}
        </ScrollView>
      </PanelGate>
    </View>
  );
}
const s = StyleSheet.create({
  h: { fontFamily: fonts.serifSemi, fontSize: 16 },
  body: { fontFamily: fonts.sans, fontSize: 14.5, lineHeight: 22 },
  verse: { fontFamily: fonts.serif, fontSize: 17, lineHeight: 27 },
  orig: { fontFamily: fonts.serif, fontSize: 22, lineHeight: 34 },
  origSmall: { fontFamily: fonts.serif, fontSize: 19 },
  meta: { fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 18 },
  label: { fontFamily: fonts.sansSemi, fontSize: 11, letterSpacing: 1, textTransform: 'uppercase' },
  badge: { fontFamily: fonts.sans, fontSize: 11, borderWidth: 1, borderRadius: 8, paddingHorizontal: 6, paddingVertical: 1 },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  word: { borderWidth: 1, borderRadius: 10, padding: 10, gap: 3 },
});
