import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { StudyPage, includes } from '@/components/StudyPage';
import { Card } from '@/components/ui';
import { EditableText, Expandable, Labeled, ScriptureRefs, studyText, useDeep, useWeb } from '@/lib/study';
import { getLocalizedBio, getLocalizedMisinterpretations, getLocalizedTeachings, type LocalizedMisinterpretation, type LocalizedTeaching } from '@/lib/content/paul-data';

type Item = { kind: 'bio' } | ({ kind: 'mis' } & LocalizedMisinterpretation) | ({ kind: 'teach' } & LocalizedTeaching);
export default function PaulScreen() {
  const c = useColors();
  const { w, lang } = useWeb();
  const p = w.paul;
  const bio = useDeep(() => getLocalizedBio(lang), [lang]);
  const mis = useDeep(() => getLocalizedMisinterpretations(lang), [lang]);
  const teach = useDeep(() => getLocalizedTeachings(lang), [lang]);
  const [tab, setTab] = useState('bio');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const source = tab === 'mis' ? mis : teach;
  const cats = Array.from(new Set(source.map(x => x.category)));
  const body = (s: string, v: string, multiline = true) => <EditableText sectionId={s} value={v} multiline={multiline} style={[studyText.body, { color: c.foreground }]} />;
  const data: Item[] = tab === 'bio' ? [{ kind: 'bio' }] : tab === 'mis'
    ? mis.filter(x => (cat === 'all' || x.category === cat) && includes(q, x.title, x.misinterpretation, x.actualMeaning, x.paulScriptures)).map(x => ({ kind: 'mis' as const, ...x }))
    : teach.filter(x => (cat === 'all' || x.category === cat) && includes(q, x.title, x.summary, x.scriptures)).map(x => ({ kind: 'teach' as const, ...x }));
  return (
    <StudyPage pageId="paul" title={p.title} subtitle={p.subtitle}
      tabs={[{ key: 'bio', label: p.biography }, { key: 'mis', label: `${p.misinterpreted} (${mis.length})` }, { key: 'teach', label: `${p.teachingsTab} (${teach.length})` }]}
      tab={tab} onTab={t => { setTab(t); setCat('all'); }}
      search={tab === 'bio' ? undefined : { value: q, onChange: setQ, placeholder: p.searchPlaceholder }}
      chips={tab === 'bio' ? undefined : [{ key: 'all', label: p.all }, ...cats.map(k => ({ key: k, label: k }))]} chip={cat} onChip={setCat}
      data={data} keyOf={(x, i) => x.kind === 'bio' ? 'bio' : x.slug + i} empty={p.noResults}
      renderItem={({ item: x }) => x.kind === 'bio' ? (
        <View style={{ gap: 12 }}>
          <Card style={{ gap: 10 }}>
            <Text style={[studyText.title, { color: c.foreground, fontSize: 20 }]}>{bio.name}</Text>
            <Text style={[studyText.lead, { color: c.mutedForeground }]}>{bio.formerName}</Text>
            {body('bio-tribe', bio.tribe, false)}
            {body('bio-occupation', bio.occupation, false)}
          </Card>
          <Card style={{ gap: 8 }}><Labeled label={p.conversion}>{body('bio-conversion', bio.conversion)}</Labeled><ScriptureRefs refs={[bio.conversionScripture]} /></Card>
          <Card style={{ gap: 8 }}><Labeled label={p.mission}>{body('bio-mission', bio.mission)}</Labeled></Card>
          <Card style={{ gap: 8 }}><ScriptureRefs label={p.epistlesWritten} refs={bio.epistles} /></Card>
          <Card style={{ gap: 8 }}><Labeled label={p.martyrdom}>{body('bio-martyrdom', bio.martyrdom)}</Labeled></Card>
          <Card style={{ gap: 8 }}>
            <Text style={[studyText.title, { color: c.foreground }]}>{p.peterWarning}</Text>
            <Text style={[studyText.quote, { color: c.foreground }]}>“{bio.keyVerseText}”</Text>
            <ScriptureRefs refs={[bio.keyVerse]} />
          </Card>
        </View>
      ) : x.kind === 'mis' ? (
        <Expandable testID={`mis-${x.slug}`} badge={{ label: x.category }} title={<EditableText sectionId={`misinterpretation-${x.slug}-title`} value={x.title} style={[studyText.title, { color: c.foreground }]} />}>
          <Labeled label={p.commonMisinterpretation}>{body(`misinterpretation-${x.slug}-misinterpretation`, x.misinterpretation)}</Labeled>
          <Labeled label={p.whatPaulActuallyMeant}>{body(`misinterpretation-${x.slug}-actual`, x.actualMeaning)}</Labeled>
          <ScriptureRefs label={p.paulScriptures} refs={x.paulScriptures} />
          <Labeled label={p.yahawashiSaidTheSame}>{body(`misinterpretation-${x.slug}-yahawashi`, x.yahawashiAlignment)}</Labeled>
          <ScriptureRefs refs={x.yahawashiScriptures} />
          <Labeled label={p.torahConfirms}>{body(`misinterpretation-${x.slug}-torah`, x.torahAlignment)}</Labeled>
          <ScriptureRefs refs={x.torahScriptures} />
        </Expandable>
      ) : (
        <Expandable testID={`teaching-${x.slug}`} badge={{ label: x.category }} title={<EditableText sectionId={`teaching-${x.slug}-title`} value={x.title} style={[studyText.title, { color: c.foreground }]} />}>
          {body(`teaching-${x.slug}-summary`, x.summary)}
          <ScriptureRefs refs={x.scriptures} />
          <Labeled label={p.yahawashiTaughtTheSame}>{body(`teaching-${x.slug}-yahawashi`, x.yahawashiParallel)}</Labeled>
          <ScriptureRefs refs={x.yahawashiScriptures} />
          <Labeled label={p.torahFoundation}>{body(`teaching-${x.slug}-torah`, x.torahParallel)}</Labeled>
          <ScriptureRefs refs={x.torahScriptures} />
        </Expandable>
      )} />
  );
}
