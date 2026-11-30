import React, { useState } from 'react';
import { useColors } from '@/hooks/useColors';
import { StudyPage, includes } from '@/components/StudyPage';
import { EditableText, Expandable, ScriptureRefs, studyText, useDeep, useWeb } from '@/lib/study';
import { getLocalizedLaws, type LawCategory } from '@/lib/content/laws-data';

const CATS: LawCategory[] = ['moral', 'ceremonial', 'civil', 'dietary', 'purity', 'agricultural', 'social', 'judicial'];
export default function LawsScreen() {
  const c = useColors();
  const { w, lang } = useWeb();
  const l = w.laws;
  const data = useDeep(() => getLocalizedLaws(lang), [lang]);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const list = data.filter(x => (cat === 'all' || x.category === cat) && includes(q, x.title, x.summary, x.scriptures));
  return (
    <StudyPage pageId="laws" title={l.title} subtitle={l.subtitle} quote={{ text: l.quote, ref: l.quoteRef }}
      search={{ value: q, onChange: setQ, placeholder: l.searchPlaceholder }}
      chips={[{ key: 'all', label: `${w.disciples.all} (${data.length})` }, ...CATS.map(k => ({ key: k, label: `${l[k]} (${data.filter(x => x.category === k).length})` }))]}
      chip={cat} onChip={setCat} count={`${list.length} ${l.laws}`}
      data={list} keyOf={x => x.id} empty={l.noResults}
      renderItem={({ item: x }) => (
        <Expandable testID={`law-${x.id}`} badge={{ label: l[x.category] }}
          title={<EditableText sectionId={`law-${x.id}-title`} value={x.title} style={[studyText.title, { color: c.foreground }]} />}>
          <EditableText sectionId={`law-${x.id}-summary`} value={x.summary} multiline style={[studyText.body, { color: c.foreground }]} />
          <ScriptureRefs label={l.scriptureReferences} refs={x.scriptures} />
        </Expandable>
      )} />
  );
}
