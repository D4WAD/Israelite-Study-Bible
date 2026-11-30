import React, { useState } from 'react';
import { Text } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { StudyPage, includes } from '@/components/StudyPage';
import { EditableText, Expandable, Labeled, ScriptureRefs, fmt, studyText, usePageContent, useDeep, useWeb } from '@/lib/study';
import { getLocalizedDavid } from '@/lib/content/david-data';

type Item = { kind: 'p'; i: number } | { kind: 's'; i: number } | { kind: 'c'; i: number };
export default function DavidScreen() {
  const c = useColors();
  const { w, lang } = useWeb();
  const d = w.david;
  const pc = usePageContent('david');
  const data = useDeep(() => getLocalizedDavid(lang), [lang]);
  const [tab, setTab] = useState('p');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const status = (s: string) => s === 'Fulfilled' ? d.fulfilled : s === 'Unfulfilled' ? d.unfulfilled : d.partiallyFulfilled;
  const total = tab === 'p' ? data.prophecies.length : tab === 's' ? data.psalms.length : data.children.length;
  const items: Item[] = tab === 'p'
    ? data.prophecies.map((x, i) => ({ x, i })).filter(({ x }) => (cat === 'all' || x.category === cat) && includes(q, x.prophecy, x.fulfillment, x.psalmRef)).map(({ i }) => ({ kind: 'p' as const, i }))
    : tab === 's' ? data.psalms.map((x, i) => ({ x, i })).filter(({ x }) => (cat === 'all' || x.category === cat) && includes(q, x.title, x.theme, x.keyVerse, String(x.number))).map(({ i }) => ({ kind: 's' as const, i }))
    : data.children.map((x, i) => ({ x, i })).filter(({ x }) => includes(q, x.name, x.mother, x.note)).map(({ i }) => ({ kind: 'c' as const, i }));
  const cats = tab === 'p' ? Array.from(new Set(data.prophecies.map(x => [x.category, x.displayCategory] as const).map(a => a.join('|'))))
    : tab === 's' ? Array.from(new Set(data.psalms.map(x => [x.category, x.displayCategory].join('|')))) : [];
  const sec = tab === 'p' ? d.prophecies : tab === 's' ? d.psalms : d.children;
  return (
    <StudyPage pageId="david" title={pc.get('title', d.title)} subtitle={pc.get('subtitle', d.subtitle)} quote={{ text: pc.get('quote', d.quote), ref: 'Acts 13:22' }}
      tabs={[{ key: 'p', label: d.prophecies }, { key: 's', label: d.psalms }, { key: 'c', label: d.children }]} tab={tab} onTab={t => { setTab(t); setCat('all'); }}
      intro={<><EditableText sectionId="title" value={d.title} style={[studyText.title, { color: c.foreground }]} /></>}
      search={{ value: q, onChange: setQ, placeholder: fmt(d.searchPlaceholder, { section: sec.toLowerCase() }) }}
      chips={cats.length ? [{ key: 'all', label: d.all }, ...cats.map(s => { const [key, label] = s.split('|'); return { key, label }; })] : undefined} chip={cat} onChip={setCat}
      count={`${d.showing} ${items.length} ${d.ofTotal} ${total}`} data={items} keyOf={x => x.kind + x.i} empty={d.noResults}
      renderItem={({ item }) => {
        if (item.kind === 'p') { const x = data.prophecies[item.i]; return (
          <Expandable testID={`david-prophecy-${item.i}`} badge={{ label: status(x.status), tone: x.status === 'Fulfilled' ? 'good' : x.status === 'Unfulfilled' ? 'bad' : 'mixed' }}
            title={<EditableText sectionId={`prophecy-${x.psalmRef}`} value={x.prophecy} style={[studyText.title, { color: c.foreground }]} />} meta={x.displayCategory}>
            <Labeled label={d.prophecy}><ScriptureRefs refs={[x.psalmRef]} /></Labeled>
            <Labeled label={d.fulfillmentLabel}><EditableText sectionId={`fulfillment-${x.psalmRef}`} value={x.fulfillment} multiline style={[studyText.body, { color: c.foreground }]} /></Labeled>
            <ScriptureRefs refs={[x.fulfillmentRef]} />
          </Expandable>); }
        if (item.kind === 's') { const x = data.psalms[item.i]; return (
          <Expandable testID={`david-psalm-${x.number}`} badge={{ label: x.displayCategory }} title={<EditableText sectionId={`psalm-${x.number}-title`} value={x.title} style={[studyText.title, { color: c.foreground }]} />} meta={`Psalm ${x.number}`}>
            <Labeled label={d.theme}><EditableText sectionId={`psalm-${x.number}-theme`} value={x.theme} multiline style={[studyText.body, { color: c.foreground }]} /></Labeled>
            <Labeled label={d.keyVerse}><Text style={[studyText.quote, { color: c.foreground }]}>“{x.keyVerse}”</Text></Labeled>
            <ScriptureRefs refs={[x.keyVerseRef, `Psalms ${x.number}`]} />
          </Expandable>); }
        const x = data.children[item.i]; return (
          <Expandable testID={`david-child-${item.i}`} title={<EditableText sectionId={`child-${item.i}-name`} value={x.name} style={[studyText.title, { color: c.foreground }]} />} meta={`${d.mother}: ${x.mother} · ${d.birthplace}: ${x.birthplace}`}>
            <Labeled label={d.about}><EditableText sectionId={`child-${item.i}-note`} value={x.note} multiline style={[studyText.body, { color: c.foreground }]} /></Labeled>
            <ScriptureRefs refs={[x.scripture]} />
          </Expandable>);
      }} />
  );
}
