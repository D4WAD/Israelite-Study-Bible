import React, { useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { usePrefs } from '@/lib/prefs';
import { publicGet } from '@/lib/offline';
import { openReader } from '@/lib/nav';
import { errorMessage } from '@/lib/data';
import { Button, Card, Chip, EmptyState, ErrorState, Header, SearchField, SectionLabel, Segmented, SkeletonLines, Tap } from '@/components/ui';

type Source = { title: string; url: string; license: string; revision: string; attribution: string };
type GreekVerse = { book: string; chapter: number; verse: number; tokens: { sourceId: number; text: string }[] };
type Concordance = { word: string; totalVerses: number; nextOffset: number | null; source: string; results: { bookId: number; bookName: string; chapter: number; verse: number; text: string }[]; books: { id: number; name: string }[]; dictionary: { word: string; definition: string } | null };
type Lexicon = { entries: { id: string; traditionalId: string; headword: string; transliteration: string; morphology: string; gloss: string; definition: string }[]; source: Source; total: number };
type GreekBooks = { books: { code: string; name: string; chapters: number[] }[]; source: Source };
type GreekChapter = { verses: GreekVerse[]; chapters: number[]; source: Source };
type Occurrences = { results: GreekVerse[]; totalVerses: number; totalTokens: number; nextOffset: number | null; source: Source };
type Mode = 'concordance' | 'lexicon' | 'text' | 'occurrences';

function SourceNote({ s }: { s?: Source }) {
  const c = useColors();
  if (!s) return null;
  return (
    <Tap onPress={() => void Linking.openURL(s.url)} testID="apocrypha-source" accessibilityLabel={`Source: ${s.title}`} haptic={false}>
      <Text style={[styles.src, { color: c.mutedForeground }]}>Source: {s.title} · {s.license} · rev {s.revision.slice(0, 10)}. {s.attribution}</Text>
    </Tap>
  );
}

export default function ApocryphaResearch() {
  const c = useColors();
  const { t, sn } = usePrefs();
  const [mode, setMode] = useState<Mode>('concordance');
  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  const [bookFilter, setBookFilter] = useState<number | undefined>();
  const [greekBook, setGreekBook] = useState<string | null>(null);
  const [greekChapter, setGreekChapter] = useState<number | null>(null);
  const [greekWord, setGreekWord] = useState('');

  const conc = useInfiniteQuery({
    queryKey: ['apoc-conc', q, bookFilter], initialPageParam: 0,
    queryFn: ({ pageParam }) => publicGet<Concordance>(`/api/apocrypha/concordance?word=${encodeURIComponent(q)}&offset=${pageParam}${bookFilter ? `&bookId=${bookFilter}` : ''}`),
    getNextPageParam: l => l.nextOffset ?? undefined, enabled: mode === 'concordance' && !!q,
  });
  const lex = useQuery({ queryKey: ['apoc-lex', q], queryFn: () => publicGet<Lexicon>(`/api/apocrypha/greek/lexicon?q=${encodeURIComponent(q)}`), enabled: mode === 'lexicon' && !!q });
  const books = useQuery({ queryKey: ['apoc-greek-books'], queryFn: () => publicGet<GreekBooks>('/api/apocrypha/greek/books'), enabled: mode === 'text', staleTime: Infinity });
  const chapter = useQuery({
    queryKey: ['apoc-greek-ch', greekBook, greekChapter],
    queryFn: () => publicGet<GreekChapter>(`/api/apocrypha/greek/chapter?book=${greekBook}&chapter=${greekChapter}`), enabled: mode === 'text' && !!greekBook && greekChapter !== null,
  });
  const occ = useInfiniteQuery({
    queryKey: ['apoc-occ', greekWord], initialPageParam: 0,
    queryFn: ({ pageParam }) => publicGet<Occurrences>(`/api/apocrypha/greek/occurrences?word=${encodeURIComponent(greekWord)}&offset=${pageParam}`),
    getNextPageParam: l => l.nextOffset ?? undefined, enabled: mode === 'occurrences' && !!greekWord,
  });
  const submit = () => { if (mode === 'occurrences') setGreekWord(text.trim()); else { setQ(text.trim()); setBookFilter(undefined); } };
  const findOccurrences = (w: string) => { setMode('occurrences'); setText(w); setGreekWord(w); };

  const verseRow = (v: GreekVerse, key: string) => (
    <View key={key} style={[styles.row, { borderBottomColor: c.border }]}>
      <Text style={[styles.ref, { color: c.primary }]}>{books.data?.books.find(b => b.code === v.book)?.name ?? v.book} {v.chapter}:{v.verse}</Text>
      <Text style={[styles.greek, { color: c.foreground }]}>
        {v.tokens.map((tok, i) => (
          <Text key={tok.sourceId} onPress={() => findOccurrences(tok.text.replace(/[^\p{Script=Greek}\p{M}]/gu, ''))} accessibilityRole="link" testID={`greek-token-${tok.sourceId}`}>
            {tok.text}{i < v.tokens.length - 1 ? ' ' : ''}
          </Text>
        ))}
      </Text>
    </View>
  );

  let body: React.ReactNode = null;
  if (mode === 'concordance') {
    const first = conc.data?.pages[0];
    body = !q ? <EmptyState icon="feather" title={t.apocryphaResearch} body="Find every Apocrypha verse containing an English word or phrase." /> :
      conc.isLoading ? <SkeletonLines /> : conc.isError ? <ErrorState message={errorMessage(conc.error)} onRetry={() => conc.refetch()} testID="conc-retry" /> : first ? (
      <View style={{ gap: 12 }}>
        <Text style={[styles.body, { color: c.foreground }]}>{first.totalVerses} {t.verses}</Text>
        {first.dictionary ? <Card><SectionLabel>{t.dictionary}</SectionLabel><Text style={[styles.body, { color: c.foreground }]}>{sn(first.dictionary.definition)}</Text></Card> : null}
        <View style={styles.chips}>
          <Chip label={t.all} selected={!bookFilter} onPress={() => setBookFilter(undefined)} testID="conc-book-all" />
          {first.books.map(b => <Chip key={b.id} label={b.name} selected={bookFilter === b.id} onPress={() => setBookFilter(b.id)} testID={`conc-book-${b.id}`} />)}
        </View>
        {conc.data!.pages.flatMap(p => p.results).map(r => (
          <Tap key={`${r.bookId}-${r.chapter}-${r.verse}`} onPress={() => openReader(r.bookId, r.chapter, r.verse)} testID={`conc-${r.bookId}-${r.chapter}-${r.verse}`}
            accessibilityLabel={`${r.bookName} ${r.chapter}:${r.verse}`} style={[styles.row, { borderBottomColor: c.border }]}>
            <Text style={[styles.ref, { color: c.primary }]}>{r.bookName} {r.chapter}:{r.verse}</Text>
            <Text style={[styles.verse, { color: c.foreground }]}>{sn(r.text)}</Text>
          </Tap>
        ))}
        {conc.hasNextPage ? <Button title={t.loadMore} variant="outline" onPress={() => conc.fetchNextPage()} loading={conc.isFetchingNextPage} testID="conc-more" /> : null}
        <Text style={[styles.src, { color: c.mutedForeground }]}>Source: {first.source}</Text>
      </View>
    ) : null;
  } else if (mode === 'lexicon') {
    body = !q ? <EmptyState icon="type" title="Greek lexicon" body="Search an English gloss, a Greek form or a lexicon identifier." /> :
      lex.isLoading ? <SkeletonLines /> : lex.isError ? <ErrorState message={errorMessage(lex.error)} onRetry={() => lex.refetch()} testID="lex-retry" /> :
      !lex.data?.entries.length ? <EmptyState icon="inbox" title={t.noResults} /> : (
      <View style={{ gap: 10 }}>
        {lex.data.entries.map(e => (
          <Card key={e.id}>
            <Text style={[styles.head, { color: c.foreground }]}>{e.headword} <Text style={[styles.small, { color: c.mutedForeground }]}>{e.transliteration} · {e.traditionalId || e.id}</Text></Text>
            <Text style={[styles.gloss, { color: c.primary }]}>{e.gloss}</Text>
            {e.morphology ? <Text style={[styles.small, { color: c.mutedForeground }]}>{e.morphology}</Text> : null}
            <Text selectable style={[styles.body, { color: c.foreground, marginTop: 6 }]}>{e.definition}</Text>
            <Button small variant="ghost" title={t.occurrences} icon="search" onPress={() => findOccurrences(e.headword)} testID={`lex-occ-${e.id}`} style={{ alignSelf: 'flex-start', marginTop: 6 }} />
          </Card>
        ))}
        <SourceNote s={lex.data.source} />
      </View>
    );
  } else if (mode === 'text') {
    const book = books.data?.books.find(b => b.code === greekBook);
    body = books.isLoading ? <SkeletonLines /> : books.isError ? <ErrorState message={errorMessage(books.error)} onRetry={() => books.refetch()} testID="greek-books-retry" /> : (
      <View style={{ gap: 12 }}>
        <View style={styles.chips}>{books.data?.books.map(b => <Chip key={b.code} label={b.name} selected={b.code === greekBook} onPress={() => { setGreekBook(b.code); setGreekChapter(b.chapters[0] ?? null); }} testID={`greek-book-${b.code}`} />)}</View>
        {book ? <View style={styles.chips}>{book.chapters.map(ch => <Chip key={ch} label={String(ch)} selected={ch === greekChapter} onPress={() => setGreekChapter(ch)} testID={`greek-ch-${ch}`} />)}</View> : null}
        {!book ? <EmptyState icon="book-open" title="Greek source text" body="Choose a book to read the Greek text. Tap any word to list its occurrences." /> :
          chapter.isLoading ? <SkeletonLines /> : chapter.isError ? <ErrorState message={errorMessage(chapter.error)} onRetry={() => chapter.refetch()} testID="greek-ch-retry" /> :
          chapter.data ? <>{chapter.data.verses.map(v => verseRow(v, `${v.chapter}-${v.verse}`))}<SourceNote s={chapter.data.source} /></> : null}
      </View>
    );
  } else {
    const first = occ.data?.pages[0];
    body = !greekWord ? <EmptyState icon="hash" title={t.occurrences} body="Enter a Greek form (accents optional). Inflected forms are matched exactly, never guessed." /> :
      occ.isLoading ? <SkeletonLines /> : occ.isError ? <ErrorState message={errorMessage(occ.error)} onRetry={() => occ.refetch()} testID="occ-retry" /> : first ? (
      <View style={{ gap: 8 }}>
        <Text style={[styles.body, { color: c.foreground }]}>{first.totalTokens} × in {first.totalVerses} {t.verses}</Text>
        {occ.data!.pages.flatMap(p => p.results).map((v, i) => verseRow(v, `${i}-${v.book}-${v.chapter}-${v.verse}`))}
        {occ.hasNextPage ? <Button title={t.loadMore} variant="outline" onPress={() => occ.fetchNextPage()} loading={occ.isFetchingNextPage} testID="occ-more" /> : null}
        <SourceNote s={first.source} />
      </View>
    ) : null;
  }

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <Header back title={t.apocryphaResearch} />
      <View style={{ padding: 16, gap: 10 }}>
        <Segmented value={mode} onChange={m => { setMode(m); setText(m === 'occurrences' ? greekWord : q); }} testID="apoc-mode" options={[
          { value: 'concordance', label: 'Concordance' }, { value: 'lexicon', label: 'Lexicon' }, { value: 'text', label: 'Greek text' }, { value: 'occurrences', label: 'Forms' },
        ]} />
        {mode !== 'text' ? (
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <View style={{ flex: 1 }}><SearchField value={text} onChangeText={setText} onSubmit={submit} placeholder={mode === 'occurrences' ? 'λόγος' : t.searchPlaceholder} testID="apoc-input" /></View>
            <Button title={t.search} onPress={submit} testID="apoc-submit" disabled={!text.trim()} />
          </View>
        ) : null}
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 60 }}>{body}</ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  ref: { fontFamily: fonts.sansBold, fontSize: 12.5, marginBottom: 3 },
  verse: { fontFamily: fonts.serif, fontSize: 15.5, lineHeight: 24 },
  greek: { fontFamily: fonts.serif, fontSize: 19, lineHeight: 30 },
  body: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 22 },
  small: { fontFamily: fonts.sans, fontSize: 12.5 },
  head: { fontFamily: fonts.serifSemi, fontSize: 22 },
  gloss: { fontFamily: fonts.sansSemi, fontSize: 15, marginTop: 2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  src: { fontFamily: fonts.sans, fontSize: 11.5, lineHeight: 16, marginTop: 10 },
});
