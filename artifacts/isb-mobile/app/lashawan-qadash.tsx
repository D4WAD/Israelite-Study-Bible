import React, { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { EditScope, EditToggle, EditableText, Expandable, ScriptureRefs, fmt, useDeep, useWeb } from '@/lib/study';
import { ALPHABET, HALF_TRIBES, TABLE_OF_NATIONS, TWELVE_TRIBES } from '@/lib/content/lashawan-data';
import { HEBREW_VOCABULARY } from '@/lib/content/hebrew-vocab-data';
import { PanelGate } from '@/components/PanelGate';
import { Button, Card, Chip, Header, SearchField, Tap } from '@/components/ui';

const IMG = {
  ancient: require('@/assets/images/lashawan/ancient.jpg'), paleo: require('@/assets/images/lashawan/paleo.jpg'),
  modern: require('@/assets/images/lashawan/modern.jpg'), chart: require('@/assets/images/lashawan/chart.jpg'),
  esAlphabet: require('@/assets/images/lashawan/es-alphabet.jpg'), esNations: require('@/assets/images/lashawan/es-nations.jpg'), esBeast: require('@/assets/images/lashawan/es-beast.jpg'),
};
const PAGE_ID = 'lashawan-qadash';

function Chart({ title, desc, src, testID, onOpen }: { title: string; desc?: string; src: number; testID: string; onOpen: (s: number) => void }) {
  const c = useColors();
  return (
    <View style={{ gap: 8 }}>
      <Text style={[s.h2, { color: c.foreground }]}>{title}</Text>
      {desc ? <Text style={[s.body, { color: c.mutedForeground }]}>{desc}</Text> : null}
      <Tap onPress={() => onOpen(src)} testID={testID} accessibilityLabel={title}><Image source={src} style={[s.chart, { borderColor: c.border }]} contentFit="contain" /></Tap>
    </View>
  );
}

export default function Lashawan() {
  const c = useColors(); const insets = useSafeAreaInsets();
  const { w, lang } = useWeb(); const t = w.lashawan; const es = lang === 'es';
  const [edit, setEdit] = useState(false);
  const [letter, setLetter] = useState<number | null>(null);
  const [q, setQ] = useState(''); const [vl, setVl] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number | null>(null);
  const alphabet = useDeep(() => ALPHABET, []);
  const tribes = useDeep(() => TWELVE_TRIBES, []);
  const halves = useDeep(() => HALF_TRIBES, []);
  const nations = useDeep(() => TABLE_OF_NATIONS, []);
  const vocab = useDeep(() => HEBREW_VOCABULARY, []);
  const letters = useMemo(() => Array.from(new Set(vocab.map(v => v.english[0].toUpperCase()))).sort(), [vocab]);
  const filtered = useMemo(() => {
    let l = vocab; if (vl) l = l.filter(v => v.english[0].toUpperCase() === vl);
    const n = q.trim().toLowerCase(); if (n) l = l.filter(v => v.english.toLowerCase().includes(n) || v.lashawan.toLowerCase().includes(n));
    return l;
  }, [vocab, q, vl]);
  const sel = alphabet.find(a => a.num === letter);

  const header = (
    <View style={{ gap: 22 }}>
      <View style={{ gap: 8, alignItems: 'center' }}>
        <Text style={[s.title, { color: c.foreground }]}>{t.title}</Text>
        <Text style={[s.body, { color: c.mutedForeground, textAlign: 'center' }]}>{t.subtitle}</Text>
        <Button variant="outline" icon="edit-3" title={t.translateNames} onPress={() => router.push('/name-translator')} testID="link-name-translator" />
      </View>
      {es ? <>
        <Chart title={t.sacredAlphabet} desc={t.sacredAlphabetDesc} src={IMG.esAlphabet} testID="img-es-alphabet" onOpen={setZoom} />
        <Chart title={t.tableOfNations} desc={t.tableOfNationsDesc} src={IMG.esNations} testID="img-es-nations" onOpen={setZoom} />
        <Chart title={t.theBeast} desc={t.theBeastDesc} src={IMG.esBeast} testID="img-es-beast" onOpen={setZoom} />
      </> : <>
        <Chart title={t.ancientHebrewSounds} src={IMG.ancient} testID="img-ancient-hebrew" onOpen={setZoom} />
        <Chart title={t.paleoHebrewSounds} src={IMG.paleo} testID="img-paleo-hebrew" onOpen={setZoom} />
        <Chart title={t.ancientWithModern} src={IMG.modern} testID="img-modern-hebrew" onOpen={setZoom} />
        <Chart title={t.completeChart} desc={t.completeChartDesc} src={IMG.chart} testID="img-full-chart" onOpen={setZoom} />
      </>}

      <View style={{ gap: 10 }}>
        <Text style={[s.h2, { color: c.foreground }]}>{t.interactiveRef}</Text>
        <View style={s.grid}>{alphabet.map(a => (
          <Tap key={a.num} onPress={() => setLetter(letter === a.num ? null : a.num)} testID={`button-letter-${a.num}`}
            style={[s.letter, { borderColor: letter === a.num ? c.primary : c.border, backgroundColor: letter === a.num ? c.secondary : c.card }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={[s.meta, { color: c.mutedForeground }]}>{a.num}.</Text><Text style={[s.meta, { color: c.mutedForeground }]}>{a.value}</Text></View>
            <EditableText sectionId={`alphabet-${a.num}-name`} value={a.name} style={[s.letterName, { color: c.primary }]} />
            <EditableText sectionId={`alphabet-${a.num}-sound`} value={a.sound} style={[s.meta, { color: c.foreground }]} />
            <EditableText sectionId={`alphabet-${a.num}-image`} value={es ? a.imageEs : a.image} style={[s.meta, { color: c.mutedForeground }]} />
          </Tap>
        ))}</View>
        {sel ? (
          <Card style={{ gap: 8, borderColor: c.primary }}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
              <EditableText sectionId={`alphabet-${sel.num}-name`} value={sel.name} style={[s.h2, { color: c.primary }]} />
              <Text style={[s.body, { color: c.foreground }]}>({sel.sound})</Text>
              <Text style={[s.meta, { color: c.mutedForeground, marginLeft: 'auto' }]}>{t.value}: {sel.value}</Text>
            </View>
            <Text style={[s.label, { color: c.mutedForeground }]}>{t.pictograph}</Text>
            <EditableText sectionId={`alphabet-${sel.num}-image`} value={es ? sel.imageEs : sel.image} style={[s.body, { color: c.foreground }]} />
            <Text style={[s.label, { color: c.mutedForeground }]}>{t.strongs}</Text>
            <Text style={[s.body, { color: c.foreground }]}>{sel.strongs}</Text>
            <Text style={[s.label, { color: c.mutedForeground }]}>{t.meanings}</Text>
            <EditableText sectionId={`alphabet-${sel.num}-meanings`} value={es ? sel.meaningsEs : sel.meanings} multiline style={[s.body, { color: c.foreground }]} />
          </Card>
        ) : null}
      </View>

      <View style={{ gap: 10 }}>
        <Text style={[s.h2, { color: c.foreground }]}>{t.tribesTitle}</Text>
        <Text style={[s.body, { color: c.mutedForeground }]}>{t.tribesDesc}</Text>
        {tribes.map(tr => (
          <Expandable key={tr.num} testID={`row-tribe-${tr.num}`}
            title={<View><EditableText sectionId={`tribe-${tr.num}-lashawan`} value={tr.lashawan} style={[s.name, { color: c.primary }]} /><Text style={[s.heb, { color: c.foreground }]}>{tr.ancient}  {tr.modern}</Text></View>}
            meta={<Text style={[s.meta, { color: c.mutedForeground }]}>{tr.english} · {t.mother}: {es ? tr.motherEs : tr.mother}</Text>}>
            <Text style={[s.label, { color: c.mutedForeground }]}>{t.meaning}</Text>
            <EditableText sectionId={`tribe-${tr.num}-meaning`} value={es ? tr.meaningEs : tr.meaning} style={[s.body, { color: c.foreground }]} />
            <ScriptureRefs label={t.jacobsBlessing} refs={[tr.verses]} />
            <EditableText sectionId={`tribe-${tr.num}-prophecy`} value={es ? tr.prophecyEs : tr.prophecy} multiline style={[s.quote, { color: c.foreground }]} />
          </Expandable>
        ))}
        <Text style={[s.h3, { color: c.foreground }]}>{t.halfTribesTitle}</Text>
        <Text style={[s.body, { color: c.mutedForeground }]}>{t.halfTribesDesc}</Text>
        {halves.map(tr => (
          <Expandable key={tr.num} testID={`row-halftribe-${tr.num}`}
            title={<View><EditableText sectionId={`halftribe-${tr.num}-lashawan`} value={tr.lashawan} style={[s.name, { color: c.primary }]} /><Text style={[s.heb, { color: c.foreground }]}>{tr.ancient}  {tr.modern}</Text></View>}
            meta={<Text style={[s.meta, { color: c.mutedForeground }]}>{tr.english} · {t.father}: {es ? tr.fatherEs : tr.father}</Text>}>
            <Text style={[s.label, { color: c.mutedForeground }]}>{t.meaning}</Text>
            <EditableText sectionId={`halftribe-${tr.num}-meaning`} value={es ? tr.meaningEs : tr.meaning} style={[s.body, { color: c.foreground }]} />
            <ScriptureRefs label={t.jacobsBlessing} refs={[tr.verses]} />
            <EditableText sectionId={`halftribe-${tr.num}-prophecy`} value={es ? tr.prophecyEs : tr.prophecy} multiline style={[s.quote, { color: c.foreground }]} />
            {tr.verses2 ? <><ScriptureRefs refs={[tr.verses2]} /><EditableText sectionId={`halftribe-${tr.num}-prophecy2`} value={es ? tr.prophecy2Es : tr.prophecy2} multiline style={[s.quote, { color: c.foreground }]} /></> : null}
            {tr.verses3 ? <><ScriptureRefs label={es ? 'Bendición de Moisés' : "Moses' Blessing"} refs={[tr.verses3]} /><EditableText sectionId={`halftribe-${tr.num}-prophecy3`} value={es ? tr.prophecy3Es : tr.prophecy3} multiline style={[s.quote, { color: c.foreground }]} /></> : null}
          </Expandable>
        ))}
      </View>

      <View style={{ gap: 10 }}>
        <Text style={[s.h2, { color: c.foreground }]}>{t.nationsTitle}</Text>
        <Text style={[s.body, { color: c.mutedForeground }]}>{t.nationsDesc}</Text>
        {nations.map(n => (
          <Expandable key={n.num} testID={`row-nation-${n.num}`}
            title={<View><EditableText sectionId={`nation-${n.num}-modern`} value={es ? n.modernEs : n.modern} style={[s.name, { color: c.foreground }]} /><EditableText sectionId={`nation-${n.num}-lashawan`} value={n.lashawan} style={[s.name, { color: c.primary }]} /></View>}
            meta={<Text style={[s.meta, { color: c.mutedForeground }]}>{t.biblical}: {es ? n.biblicalEs : n.biblical}</Text>}>
            <EditableText sectionId={`nation-${n.num}-notes`} value={es ? n.noteEs : n.note} style={[s.body, { color: c.mutedForeground }]} />
            <Text style={[s.label, { color: c.primary }]}>{t.prophecies}</Text>
            {n.prophecies.map((p, pi) => (
              <View key={pi} style={{ gap: 2 }}><ScriptureRefs refs={[p.ref]} /><EditableText sectionId={`nation-${n.num}-prophecy-${pi}`} value={es ? p.textEs : p.text} multiline style={[s.quote, { color: c.foreground }]} /></View>
            ))}
          </Expandable>
        ))}
      </View>

      <View style={{ gap: 10 }}>
        <Text style={[s.h2, { color: c.foreground }]}>{t.hebrewWords}</Text>
        <Text style={[s.body, { color: c.mutedForeground }]}>{fmt(t.hebrewWordsDesc, { count: HEBREW_VOCABULARY.length })}</Text>
        <SearchField value={q} onChangeText={setQ} placeholder={t.searchPlaceholder} testID="input-vocab-search" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          <Chip label={t.all} selected={!vl} onPress={() => setVl(null)} testID="button-vocab-all" />
          {letters.map(l => <Chip key={l} label={l} selected={vl === l} onPress={() => setVl(vl === l ? null : l)} testID={`button-vocab-${l}`} />)}
        </ScrollView>
        <Text style={[s.meta, { color: c.mutedForeground }]}>{fmt(t.showing, { shown: filtered.length, total: HEBREW_VOCABULARY.length })}</Text>
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <Header back title={t.title} right={<EditToggle pageId={PAGE_ID} value={edit} onChange={setEdit} />} />
      <PanelGate panel="lashawan" needsAccount={false} es={es} label={t.title}>
        <EditScope pageId={PAGE_ID} editMode={edit}>
          <FlatList data={filtered} keyExtractor={(v, i) => v.english + i} ListHeaderComponent={header} keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ padding: 16, paddingBottom: 60 + insets.bottom }} initialNumToRender={20}
            ListEmptyComponent={<Text style={[s.body, { color: c.mutedForeground, textAlign: 'center', padding: 20 }]}>{t.noWordsFound}</Text>}
            renderItem={({ item: v }) => (
              <View style={[s.vrow, { borderColor: c.border }]}>
                <View style={{ flex: 1 }}>
                  <Text style={[s.name, { color: c.foreground }]}>{v.english}</Text>
                  <Text style={[s.vl, { color: c.primary }]}>{v.lashawan}</Text>
                  <Text style={[s.meta, { color: c.mutedForeground, fontStyle: 'italic' }]}>{v.transliteration || '—'}{v.strongs ? `  ·  ${v.strongs}` : ''}</Text>
                </View>
                <Text style={[s.heb, { color: c.foreground, fontSize: 20 }]}>{v.hebrew || '—'}</Text>
              </View>
            )} />
        </EditScope>
      </PanelGate>
      <Modal visible={zoom !== null} transparent animationType="fade" onRequestClose={() => setZoom(null)}>
        <View style={[s.zoomBg, { backgroundColor: c.background }]}>
          <ScrollView maximumZoomScale={4} minimumZoomScale={1} centerContent contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
            {zoom !== null ? <Image source={zoom} style={{ width: '100%', aspectRatio: 0.75 }} contentFit="contain" /> : null}
          </ScrollView>
          <Pressable onPress={() => setZoom(null)} style={[s.close, { top: insets.top + 12, backgroundColor: c.card }]} accessibilityLabel="Close" testID="button-close-chart"><Feather name="x" size={22} color={c.foreground} /></Pressable>
        </View>
      </Modal>
    </View>
  );
}
const s = StyleSheet.create({
  title: { fontFamily: fonts.serifSemi, fontSize: 28, textAlign: 'center' },
  h2: { fontFamily: fonts.serifSemi, fontSize: 21 },
  h3: { fontFamily: fonts.serifSemi, fontSize: 17, marginTop: 8 },
  body: { fontFamily: fonts.sans, fontSize: 14.5, lineHeight: 22 },
  quote: { fontFamily: fonts.serifItalic, fontSize: 14.5, lineHeight: 22 },
  meta: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 17 },
  label: { fontFamily: fonts.sansSemi, fontSize: 11, letterSpacing: 1, textTransform: 'uppercase' },
  name: { fontFamily: fonts.sansSemi, fontSize: 14.5 },
  heb: { fontFamily: fonts.serif, fontSize: 16 },
  vl: { fontFamily: fonts.sansBold, fontSize: 14, letterSpacing: 0.5 },
  chart: { width: '100%', aspectRatio: 0.78, borderRadius: 12, borderWidth: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  letter: { width: '31.5%', borderWidth: 1, borderRadius: 12, padding: 9, gap: 1 },
  letterName: { fontFamily: fonts.serifSemi, fontSize: 18 },
  vrow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth },
  zoomBg: { flex: 1 },
  close: { position: 'absolute', right: 16, width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
