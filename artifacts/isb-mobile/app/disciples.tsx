import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { StudyPage, includes } from '@/components/StudyPage';
import { EditableText, Expandable, Labeled, ScriptureRefs, studyText, useDeep, useWeb } from '@/lib/study';
import { getLocalizedDisciples } from '@/lib/content/disciples-data';

export default function DisciplesScreen() {
  const c = useColors();
  const { w, lang } = useWeb();
  const d = w.disciples;
  const data = useDeep(() => getLocalizedDisciples(lang), [lang]);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const raw = { 'Inner Circle': d.innerCircle, 'The Twelve': d.theTwelve, Replaced: d.replaced } as Record<string, string>;
  const list = data.filter(x => (cat === 'all' || x.category === cat || raw[cat] === x.category) && includes(q, x.name, x.sacredName, x.teachings, x.scriptures, x.notes));
  return (
    <StudyPage pageId="disciples" title={d.title} subtitle={d.subtitle} search={{ value: q, onChange: setQ, placeholder: d.searchPlaceholder }}
      chips={[{ key: 'all', label: d.all }, ...Object.entries(raw).map(([key, label]) => ({ key, label }))]} chip={cat} onChip={setCat}
      data={list} keyOf={x => x.slug} empty={d.noResults}
      renderItem={({ item: x }) => (
        <Expandable testID={`disciple-${x.slug}`} badge={{ label: x.category }}
          title={<View><EditableText sectionId={`disciple-${x.slug}-name`} value={x.name} style={[studyText.title, { color: c.foreground }]} />
            <EditableText sectionId={`disciple-${x.slug}-sacred`} value={x.sacredName} style={[studyText.lead, { color: c.primary }]} /></View>}
          meta={x.alsoKnown}>
          <Labeled label={d.occupation}><EditableText sectionId={`disciple-${x.slug}-occupation`} value={x.occupation} style={[studyText.body, { color: c.foreground }]} /></Labeled>
          <Labeled label={d.called}><ScriptureRefs refs={[x.calledIn]} /></Labeled>
          {x.martyrdom ? <Labeled label={d.martyrdom}><EditableText sectionId={`disciple-${x.slug}-martyrdom`} value={x.martyrdom} multiline style={[studyText.body, { color: c.foreground }]} /></Labeled> : null}
          <Labeled label={d.keyTeachings}>{x.teachings.map((t, i) => <Text key={i} style={[studyText.body, { color: c.foreground }]}>• {t}</Text>)}</Labeled>
          <EditableText sectionId={`disciple-${x.slug}-notes`} value={x.notes} multiline style={[studyText.body, { color: c.foreground }]} />
          <ScriptureRefs label={d.scriptures} refs={x.scriptures} />
        </Expandable>
      )} />
  );
}
