import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { StudyPage, includes } from '@/components/StudyPage';
import { EditableText, Expandable, Labeled, ScriptureRefs, studyText, useDeep, useWeb } from '@/lib/study';
import { getLocalizedKings, type LocalizedKing } from '@/lib/content/kings-data';

type Row = LocalizedKing & { section: 'united' | 'judah' | 'israel' };
export default function KingsScreen() {
  const c = useColors();
  const { w, lang } = useWeb();
  const k = w.kings;
  const data = useDeep(() => getLocalizedKings(lang), [lang]);
  const [section, setSection] = useState('all');
  const [q, setQ] = useState('');
  const all: Row[] = [...data.united.map(x => ({ ...x, section: 'united' as const })), ...data.judah.map(x => ({ ...x, section: 'judah' as const })), ...data.israel.map(x => ({ ...x, section: 'israel' as const }))];
  const list = all.filter(x => (section === 'all' || x.section === section) && includes(q, x.displayName, x.prophets, x.priests, x.scriptures));
  const good = all.filter(x => x.character === 'good').length, evil = all.filter(x => x.character === 'evil').length;
  const charLabel = (ch: string) => ch === 'good' ? k.righteous : ch === 'evil' ? k.wicked : k.mixed;
  const secLabel = { united: k.unitedKingdom, judah: k.judah, israel: k.israel };
  return (
    <StudyPage pageId="kings" title={k.kings} subtitle={k.subtitle}
      tabs={[{ key: 'all', label: w.common?.all ?? 'All' }, { key: 'united', label: k.unitedKingdom }, { key: 'judah', label: k.judah }, { key: 'israel', label: k.israel }]}
      tab={section} onTab={setSection} search={{ value: q, onChange: setQ, placeholder: w.search?.placeholder ?? '' }}
      count={`${all.length} ${k.kings} · ${good} ${k.righteous} · ${evil} ${k.wicked}`}
      intro={section !== 'all' ? <Text style={[studyText.lead, { color: c.mutedForeground }]}>{section === 'united' ? k.unitedSubtitle : section === 'judah' ? `${k.judahTitle} — ${k.judahSubtitle}` : `${k.israelTitle} — ${k.israelSubtitle}`}</Text> : null}
      data={list} keyOf={x => x.section + x.slug} empty={w.search?.noResults ?? ''}
      renderItem={({ item: x }) => (
        <Expandable testID={`king-${x.slug}`} badge={{ label: charLabel(x.character), tone: x.character === 'good' ? 'good' : x.character === 'evil' ? 'bad' : 'mixed' }}
          title={<EditableText sectionId={`king-${x.slug}-name`} value={x.displayName} style={[studyText.title, { color: c.foreground }]} />}
          meta={<View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
            <EditableText sectionId={`king-${x.slug}-reign`} value={x.reignYears} style={[studyText.lead, { color: c.mutedForeground }]} />
            <Text style={[studyText.lead, { color: c.mutedForeground }]}>·</Text>
            <EditableText sectionId={`king-${x.slug}-length`} value={x.displayReignLength} style={[studyText.lead, { color: c.mutedForeground }]} />
            <Text style={[studyText.lead, { color: c.mutedForeground }]}>· {secLabel[x.section]}</Text>
          </View>}>
          {x.prophets.length ? <Labeled label={k.prophets}><Text style={[studyText.body, { color: c.foreground }]}>{x.prophets.join(', ')}</Text></Labeled> : null}
          {x.priests.length ? <Labeled label={k.priests}><Text style={[studyText.body, { color: c.foreground }]}>{x.priests.join(', ')}</Text></Labeled> : null}
          <EditableText sectionId={`king-${x.slug}-notes`} value={x.displayNotes} multiline style={[studyText.body, { color: c.foreground }]} />
          <ScriptureRefs label={k.scriptures} refs={x.scriptures} />
        </Expandable>
      )} />
  );
}
