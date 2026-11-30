import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { usePrefs } from '@/lib/prefs';
import { publicGet } from '@/lib/offline';
import { openReader } from '@/lib/nav';
import { errorMessage, type CrudensEntry, type DictionaryEntry, type VerseSearchPage } from '@/lib/data';
import { Card, EmptyState, ErrorState, Header, Row, SearchField, SectionLabel, SkeletonLines, Tap } from '@/components/ui';

/** Shared screen for the Bible Dictionary (/dictionary) and Cruden's Concordance (/crudens). */
export function WordEntryScreen({ kind }: { kind: 'dictionary' | 'crudens' }) {
  const c = useColors();
  const { t, sn, displayBookName } = usePrefs();
  const params = useLocalSearchParams<{ word?: string }>();
  const word = params.word ? String(params.word) : '';
  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  useEffect(() => { const id = setTimeout(() => setQ(text.trim()), 350); return () => clearTimeout(id); }, [text]);
  const base = kind === 'dictionary' ? '/api/dictionary' : '/api/crudens';
  const title = kind === 'dictionary' ? t.dictionary : `${t.concordance} Concordance`;

  const search = useQuery({ queryKey: [kind, 'search', q], queryFn: () => publicGet<(DictionaryEntry | CrudensEntry)[]>(`${base}?query=${encodeURIComponent(q)}`), enabled: !word && q.length > 0 });
  const entry = useQuery({
    queryKey: [kind, 'entry', word],
    queryFn: () => publicGet<DictionaryEntry | CrudensEntry>(`${base}/${encodeURIComponent(word)}`), enabled: !!word,
  });
  const related = useQuery({
    queryKey: ['verse-search', word, 'related'],
    queryFn: () => publicGet<VerseSearchPage>(`/api/verses/search?${new URLSearchParams({ query: word, offset: '0', limit: '20' })}`),
    enabled: !!word && word.length > 2,
  });

  if (!word) {
    return (
      <View style={{ flex: 1, backgroundColor: c.background }}>
        <Header back title={title} />
        <View style={{ padding: 16 }}><SearchField value={text} onChangeText={setText} placeholder={t.searchPlaceholder} testID={`${kind}-search`} /></View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 60 }}>
          {!q ? <EmptyState icon={kind === 'dictionary' ? 'book' : 'list'} title={title} body={t.searchPlaceholder} /> :
           search.isLoading ? <SkeletonLines /> :
           search.isError ? <ErrorState message={errorMessage(search.error)} onRetry={() => search.refetch()} testID={`${kind}-retry`} /> :
           !search.data?.length ? <EmptyState icon="inbox" title={t.noResults} /> :
           search.data.map(item => (
             <Row key={item.id} testID={`${kind}-row-${item.id}`} title={item.word}
               subtitle={('definition' in item ? sn(item.definition) : item.references).slice(0, 140)}
               onPress={() => router.push({ pathname: kind === 'dictionary' ? '/dictionary' : '/crudens', params: { word: item.word } })} />
           ))}
        </ScrollView>
      </View>
    );
  }

  const e = entry.data;
  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <Header back title={word} subtitle={title} />
      <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 60, gap: 18 }}>
        {entry.isLoading ? <SkeletonLines count={8} /> :
         entry.isError ? ((entry.error as { status?: number }).status === 404 ? <EmptyState icon="help-circle" title={word} body={t.noResults} /> :
           <ErrorState message={errorMessage(entry.error)} onRetry={() => entry.refetch()} testID={`${kind}-entry-retry`} />) : e ? (
          <Card>
            <Text style={[styles.word, { color: c.foreground }]}>{e.word}</Text>
            <Text selectable style={[styles.body, { color: c.foreground }]}>{'definition' in e ? sn(e.definition) : e.references}</Text>
          </Card>
        ) : null}
        <View>
          <SectionLabel>{t.verses}</SectionLabel>
          {related.isLoading ? <SkeletonLines count={4} /> : related.isError ? <ErrorState message={errorMessage(related.error)} onRetry={() => related.refetch()} testID={`${kind}-related-retry`} /> :
            !related.data?.results.length ? <Text style={[styles.body, { color: c.mutedForeground }]}>{t.noResults}</Text> :
            related.data.results.map(r => (
              <Tap key={r.verse.id} onPress={() => openReader(r.book.id, r.verse.chapter, r.verse.verse)} testID={`${kind}-verse-${r.verse.id}`}
                accessibilityLabel={`${displayBookName(r.book.name)} ${r.verse.chapter}:${r.verse.verse}`} style={[styles.occ, { borderBottomColor: c.border }]}>
                <Text style={[styles.ref, { color: c.primary }]}>{displayBookName(r.book.name)} {r.verse.chapter}:{r.verse.verse}</Text>
                <Text style={[styles.verse, { color: c.foreground }]}>{sn(r.verse.text)}</Text>
              </Tap>
            ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  word: { fontFamily: fonts.serifSemi, fontSize: 26, marginBottom: 10 },
  body: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 23 },
  occ: { paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  ref: { fontFamily: fonts.sansBold, fontSize: 12.5, marginBottom: 3 },
  verse: { fontFamily: fonts.serif, fontSize: 15.5, lineHeight: 24 },
});
