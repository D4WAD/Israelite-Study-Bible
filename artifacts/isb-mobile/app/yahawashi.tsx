import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useColors } from '@/hooks/useColors';
import { StudyPage, includes } from '@/components/StudyPage';
import { Chip } from '@/components/ui';
import { EditableText, Expandable, Labeled, ScriptureRefs, fmt, studyText, useDeep, useWeb } from '@/lib/study';
import { getLocalizedYahawashi } from '@/lib/content/yahawashi-data';

type Item = { kind: 'g'; i: number } | { kind: 'p'; i: number } | { kind: 't'; i: number } | { kind: 'm'; i: number };
export default function YahawashiScreen() {
  const c = useColors();
  const { w, lang } = useWeb();
  const y = w.yahawashi;
  const data = useDeep(() => getLocalizedYahawashi(lang), [lang]);
  const [tab, setTab] = useState('g');
  const [line, setLine] = useState<'m' | 'l'>('m');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const gen = line === 'm' ? data.genealogy : data.genealogyLuke;
  const fulfilled = data.prophecies.filter(p => p.status === 'Fulfilled').length;
  const src = tab === 'p' ? data.prophecies : tab === 't' ? data.teachings : tab === 'm' ? data.miracles : [];
  const cats = Array.from(new Set(src.map(x => x.category + '|' + x.displayCategory)));
  let items: Item[];
  if (tab === 'g') items = gen.map((x, i) => ({ x, i })).filter(({ x }) => includes(q, x.name, x.note)).map(({ i }) => ({ kind: 'g' as const, i }));
  else if (tab === 'p') items = data.prophecies.map((x, i) => ({ x, i })).filter(({ x }) => (cat === 'all' || x.category === cat) && includes(q, x.title, x.prophecy, x.fulfillment)).map(({ i }) => ({ kind: 'p' as const, i }));
  else if (tab === 't') items = data.teachings.map((x, i) => ({ x, i })).filter(({ x }) => (cat === 'all' || x.category === cat) && includes(q, x.title, x.summary, x.scripture)).map(({ i }) => ({ kind: 't' as const, i }));
  else items = data.miracles.map((x, i) => ({ x, i })).filter(({ x }) => (cat === 'all' || x.category === cat) && includes(q, x.title, x.scripture)).map(({ i }) => ({ kind: 'm' as const, i }));
  const secName = { g: y.genealogy, p: y.prophecies, t: y.teachings, m: y.miracles }[tab as 'g'];
  return (
    <StudyPage pageId="yahawashi" title={y.title} subtitle={y.subtitle}
      intro={<View style={{ gap: 10 }}>
        <Image source={require('@/assets/images/history/yahawashi-revelation-1.png')} style={{ width: '100%', aspectRatio: 16 / 10, borderRadius: 12 }} contentFit="cover" accessibilityLabel={y.title} />
        <Text style={[studyText.lead, { color: c.mutedForeground }]}>{fulfilled} {y.propheciesFulfilled} · {data.prophecies.length - fulfilled} {y.awaitingFulfillment} · {data.miracles.length} {y.recordedMiracles} · {data.teachings.length} {y.teachingsParables}</Text>
        {tab === 'g' ? <View style={{ flexDirection: 'row', gap: 6 }}>
          <Chip label={y.matthewLineage} selected={line === 'm'} onPress={() => setLine('m')} testID="lineage-matthew" />
          <Chip label={y.lukeLineage} selected={line === 'l'} onPress={() => setLine('l')} testID="lineage-luke" />
        </View> : null}
        {tab === 'g' ? <Text style={[studyText.lead, { color: c.foreground }]}>{line === 'm' ? `${y.fromAbraham}. ${y.matthewDesc}` : `${y.fromAdam}. ${y.lukeDesc}`}</Text> : null}
        {tab === 'g' ? <ScriptureRefs refs={[line === 'm' ? 'Matthew 1:1' : 'Luke 3:23']} /> : null}
      </View>}
      tabs={[{ key: 'g', label: y.genealogy }, { key: 'p', label: y.prophecies }, { key: 't', label: y.teachings }, { key: 'm', label: y.miracles }]} tab={tab} onTab={t => { setTab(t); setCat('all'); }}
      search={{ value: q, onChange: setQ, placeholder: fmt(y.searchPlaceholder, { section: secName.toLowerCase() }) }}
      chips={cats.length ? [{ key: 'all', label: w.david.all }, ...cats.map(s => { const [key, label] = s.split('|'); return { key, label }; })] : undefined} chip={cat} onChip={setCat}
      count={`${y.showing} ${items.length} ${y.ofTotal} ${tab === 'g' ? gen.length : src.length}`} data={items} keyOf={x => x.kind + x.i} empty={w.david.noResults}
      renderItem={({ item }) => {
        if (item.kind === 'g') { const x = gen[item.i]; return (
          <View style={{ flexDirection: 'row', gap: 12, paddingVertical: 9, borderBottomWidth: 0.5, borderBottomColor: c.border }}>
            <Text style={[studyText.lead, { color: c.primary, width: 28, textAlign: 'right' }]}>{item.i + 1}</Text>
            <View style={{ flex: 1 }}><Text style={[studyText.title, { color: c.foreground, fontSize: 15.5 }]}>{x.name}</Text>{x.note ? <Text style={[studyText.lead, { color: c.mutedForeground }]}>{x.note}</Text> : null}</View>
          </View>); }
        if (item.kind === 'p') { const x = data.prophecies[item.i]; return (
          <Expandable testID={`yprophecy-${x.slug}`} badge={{ label: x.displayStatus, tone: x.status === 'Fulfilled' ? 'good' : x.status === 'Unfulfilled' ? 'bad' : 'mixed' }} meta={x.displayCategory}
            title={<EditableText sectionId={`prophecy-${x.slug}-title`} value={x.title} style={[studyText.title, { color: c.foreground }]} />}>
            <Labeled label={y.prophecy}><ScriptureRefs refs={[x.prophecy]} /></Labeled>
            <Labeled label={y.fulfillment}>{x.fulfillment ? <ScriptureRefs refs={[x.fulfillment]} /> : <Text style={[studyText.quote, { color: c.mutedForeground }]}>{y.awaitingSecondComing}</Text>}</Labeled>
          </Expandable>); }
        if (item.kind === 't') { const x = data.teachings[item.i]; return (
          <Expandable testID={`yteaching-${x.slug}`} badge={{ label: x.displayCategory }} title={<EditableText sectionId={`teaching-${x.slug}-title`} value={x.title} style={[studyText.title, { color: c.foreground }]} />}>
            <EditableText sectionId={`teaching-${x.slug}-summary`} value={x.summary} multiline style={[studyText.body, { color: c.foreground }]} />
            <ScriptureRefs label={y.scripture} refs={[x.scripture]} />
          </Expandable>); }
        const x = data.miracles[item.i]; return (
          <Expandable testID={`ymiracle-${x.slug}`} badge={{ label: x.displayCategory }} title={<EditableText sectionId={`miracle-${x.slug}-title`} value={x.title} style={[studyText.title, { color: c.foreground }]} />}>
            <ScriptureRefs label={y.scripture} refs={[x.scripture]} />
          </Expandable>);
      }} />
  );
}
