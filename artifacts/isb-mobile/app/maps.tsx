import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useColors } from '@/hooks/useColors';
import { StudyPage, includes } from '@/components/StudyPage';
import { Expandable, Labeled, ScriptureRefs, fmt, studyText, useDeep, useWeb } from '@/lib/study';
import { getLocalizedMaps } from '@/lib/content/maps-data';

export default function MapsScreen() {
  const c = useColors();
  const { w, lang } = useWeb();
  const m = w.maps;
  const data = useDeep(() => getLocalizedMaps(lang), [lang]);
  const [q, setQ] = useState('');
  const list = data.filter(x => includes(q, x.title, x.period, x.description, x.keyLocations, x.scriptures));
  return (
    <StudyPage title={m.title} subtitle={fmt(m.subtitle, { count: data.length })} search={{ value: q, onChange: setQ, placeholder: m.searchPlaceholder }}
      data={list} keyOf={x => x.id} empty={m.noResults}
      renderItem={({ item: x, index }) => (
        <Expandable testID={`map-${x.id}`} title={`${index + 1}. ${x.title}`} meta={x.period}>
          {(x.images ?? []).map((src, i) => (
            <Image key={src} source={{ uri: src }} contentFit="contain" transition={200} accessibilityLabel={`${x.title}${(x.images?.length ?? 0) > 1 ? ` (${i + 1})` : ''}`}
              style={{ width: '100%', aspectRatio: 4 / 3, borderRadius: 8, backgroundColor: c.muted }} />
          ))}
          <Text style={[studyText.body, { color: c.foreground }]} selectable>{x.description}</Text>
          <Labeled label={m.keyLocations}><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{x.keyLocations.map(l => <Text key={l} style={[studyText.lead, { color: c.foreground, backgroundColor: c.muted, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 }]}>{l}</Text>)}</View></Labeled>
          {x.notes ? <Text style={[studyText.quote, { color: c.mutedForeground }]}>{x.notes}</Text> : null}
          <ScriptureRefs label={m.scriptures} refs={x.scriptures} />
        </Expandable>
      )} />
  );
}
