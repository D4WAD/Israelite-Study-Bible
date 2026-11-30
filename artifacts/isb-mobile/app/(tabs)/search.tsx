import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { usePrefs } from '@/lib/prefs';
import { publicGet } from '@/lib/offline';
import { openReader } from '@/lib/nav';
import { errorMessage, type CrudensEntry, type DictionaryEntry, type StrongsEntry, type VerseSearchPage } from '@/lib/data';
import { Button, EmptyState, ErrorState, Header, Row, SearchField, Segmented, SkeletonLines, TAB_SPACE, Tap } from '@/components/ui';

type Mode = 'scripture' | 'strongs' | 'dictionary' | 'crudens';

function useDebounced(value: string, ms = 350) {
  const [v, setV] = useState(value);
  useEffect(() => { const id = setTimeout(() => setV(value), ms); return () => clearTimeout(id); }, [value, ms]);
  return v;
}

export default function SearchScreen() {
  const c = useColors();
  const { t, displayBookName, sn } = usePrefs();
  const [mode, setMode] = useState<Mode>('scripture');
  const [text, setText] = useState('');
  const q = useDebounced(text.trim());

  const scripture = useInfiniteQuery({
    queryKey: ['verse-search', q],
    initialPageParam: 0,
    queryFn: ({ pageParam }) => publicGet<VerseSearchPage>(`/api/verses/search?${new URLSearchParams({ query: q, offset: String(pageParam), limit: '50' })}`),
    getNextPageParam: last => last.nextOffset ?? undefined,
    enabled: mode === 'scripture' && q.length > 2,
  });
  const strongs = useQuery({ queryKey: ['strongs-search', q], queryFn: () => publicGet<StrongsEntry[]>(`/api/strongs?query=${encodeURIComponent(q)}`), enabled: mode === 'strongs' && q.length > 0 });
  const dict = useQuery({ queryKey: ['dict-search', q], queryFn: () => publicGet<DictionaryEntry[]>(`/api/dictionary?query=${encodeURIComponent(q)}`), enabled: mode === 'dictionary' && q.length > 0 });
  const crud = useQuery({ queryKey: ['crudens-search', q], queryFn: () => publicGet<CrudensEntry[]>(`/api/crudens?query=${encodeURIComponent(q)}`), enabled: mode === 'crudens' && q.length > 0 });

  const placeholder = mode === 'strongs' ? t.strongsPlaceholder : t.searchPlaceholder;
  const active = mode === 'scripture' ? scripture : mode === 'strongs' ? strongs : mode === 'dictionary' ? dict : crud;
  const needMore = mode === 'scripture' ? q.length < 3 : q.length < 1;

  let body: React.ReactNode;
  if (needMore) body = <EmptyState icon="search" title={t.search} body={mode === 'scripture' ? t.typeMore : placeholder} />;
  else if (active.isLoading) body = <View style={{ padding: 20 }}><SkeletonLines count={8} /></View>;
  else if (active.isError) body = <ErrorState message={errorMessage(active.error)} onRetry={() => active.refetch()} testID="search-retry" />;
  else if (mode === 'scripture') {
    const rows = scripture.data?.pages.flatMap(p => p.results) ?? [];
    body = (
      <FlatList data={rows} keyExtractor={r => String(r.verse.id)} contentContainerStyle={{ padding: 16, paddingBottom: TAB_SPACE }}
        keyboardShouldPersistTaps="handled" ListEmptyComponent={<EmptyState icon="inbox" title={t.noResults} />}
        renderItem={({ item }) => (
          <Tap onPress={() => openReader(item.book.id, item.verse.chapter, item.verse.verse)} testID={`result-${item.verse.id}`}
            accessibilityLabel={`${displayBookName(item.book.name)} ${item.verse.chapter}:${item.verse.verse}`}
            style={[styles.result, { borderBottomColor: c.border }]}>
            <Text style={[styles.ref, { color: c.primary }]}>{displayBookName(item.book.name)} {item.verse.chapter}:{item.verse.verse}</Text>
            <Text style={[styles.verse, { color: c.foreground }]}>{sn(item.verse.text)}</Text>
          </Tap>
        )}
        ListFooterComponent={scripture.hasNextPage ? <Button title={t.loadMore} variant="outline" onPress={() => scripture.fetchNextPage()}
          loading={scripture.isFetchingNextPage} testID="search-load-more" style={{ marginTop: 16 }} /> : undefined}
      />
    );
  } else {
    const list = (mode === 'strongs' ? strongs.data : mode === 'dictionary' ? dict.data : crud.data) ?? [];
    body = (
      <FlatList data={list as (StrongsEntry | DictionaryEntry | CrudensEntry)[]} keyExtractor={r => String(r.id)} keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: TAB_SPACE }} ListEmptyComponent={<EmptyState icon="inbox" title={t.noResults} />}
        renderItem={({ item }) => {
          if ('strongsNumber' in item) return (
            <Row testID={`strongs-${item.strongsNumber}`} title={`${item.strongsNumber}  ${item.originalWord}`}
              subtitle={[item.gloss, item.language].filter(Boolean).join(' · ')} onPress={() => router.push(`/strongs/${item.strongsNumber}`)} />
          );
          if ('definition' in item) return (
            <Row testID={`dict-${item.id}`} title={item.word} subtitle={sn(item.definition).slice(0, 140)}
              onPress={() => router.push({ pathname: '/dictionary', params: { word: item.word } })} />
          );
          return <Row testID={`crudens-${item.id}`} title={item.word} subtitle={item.references.slice(0, 140)}
            onPress={() => router.push({ pathname: '/crudens', params: { word: item.word } })} />;
        }}
      />
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <Header title={t.search} right={<Button small variant="ghost" title={t.apocrypha} icon="feather" onPress={() => router.push('/apocrypha')} testID="search-open-apocrypha" />} />
      <View style={{ padding: 16, gap: 10 }}>
        <Segmented value={mode} onChange={setMode} testID="search-mode" options={[
          { value: 'scripture', label: t.searchScripture }, { value: 'strongs', label: t.strongs },
          { value: 'dictionary', label: t.dictionary }, { value: 'crudens', label: t.concordance },
        ]} />
        <SearchField value={text} onChangeText={setText} placeholder={placeholder} testID="search-input" />
      </View>
      <View style={{ flex: 1 }}>{body}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  result: { paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth },
  ref: { fontFamily: fonts.sansBold, fontSize: 12.5, letterSpacing: 0.4, marginBottom: 4 },
  verse: { fontFamily: fonts.serif, fontSize: 16, lineHeight: 25 },
});
