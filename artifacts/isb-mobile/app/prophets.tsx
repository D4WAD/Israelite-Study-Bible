import React, { useState } from 'react';
import { Text } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { StudyPage, includes } from '@/components/StudyPage';
import { EditableText, Expandable, Labeled, ScriptureRefs, fmt, studyText, useDeep, useWeb } from '@/lib/study';
import { getLocalizedProphets } from '@/lib/content/prophets-data';

export default function ProphetsScreen() {
  const c = useColors();
  const { w, lang } = useWeb();
  const p = w.prophets;
  const data = useDeep(() => getLocalizedProphets(lang), [lang]);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const cats: Record<string, string> = { Major: p.major, Minor: p.minor, 'Pre-Exilic': p.preExilic, 'Non-Writing': p.nonWriting };
  const list = data.filter(x => (cat === 'all' || x.category === cat) && includes(q, x.name, x.kings));
  return (
    <StudyPage pageId="prophets" title={p.title} subtitle={fmt(p.subtitle, { count: data.length })}
      search={{ value: q, onChange: setQ, placeholder: p.searchPlaceholder }}
      chips={[{ key: 'all', label: w.disciples.all }, ...Object.entries(cats).map(([key, label]) => ({ key, label }))]} chip={cat} onChip={setCat}
      data={list} keyOf={x => x.slug} empty={p.noResults}
      renderItem={({ item: x }) => (
        <Expandable testID={`prophet-${x.slug}`} badge={{ label: x.displayCategory }}
          title={<EditableText sectionId={`prophet-${x.slug}-name`} value={x.name} style={[studyText.title, { color: c.foreground }]} />}
          meta={<EditableText sectionId={`prophet-${x.slug}-years`} value={x.yearsActive} style={[studyText.lead, { color: c.mutedForeground }]} />}>
          {x.kings.length ? <Labeled label={p.kingsDuringLifetime}><Text style={[studyText.body, { color: c.foreground }]}>{x.kings.join(', ')}</Text></Labeled> : null}
          <EditableText sectionId={`prophet-${x.slug}-notes`} value={x.notes} multiline style={[studyText.body, { color: c.foreground }]} />
          <ScriptureRefs label={p.scriptures} refs={x.scriptures} />
        </Expandable>
      )} />
  );
}
