import React, { useMemo, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { usePrefs } from '@/lib/prefs';
import { publicGet } from '@/lib/offline';
import { openReader } from '@/lib/nav';
import { errorMessage, type StrongsEntry, type StrongsUsage, type VerseWithBook } from '@/lib/data';
import { Card, Chip, EmptyState, ErrorState, Header, SectionLabel, SkeletonLines, Tap } from '@/components/ui';

export default function StrongsDetail() {
  const c = useColors();
  const { t, displayBookName, sn } = usePrefs();
  const { number, fromBook, fromChapter, fromVerse, phrase, surface, token } = useLocalSearchParams<{ number: string; fromBook?: string; fromChapter?: string; fromVerse?: string; phrase?: string; surface?: string; token?: string }>();
  const { language } = usePrefs(); const es = language === 'es';
  const hasCtx = !!(fromBook && fromChapter && fromVerse);
  const n = String(number ?? '').toUpperCase();
  const [bookFilter, setBookFilter] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(false);

  const entry = useQuery({ queryKey: ['strongs', n], queryFn: () => publicGet<StrongsEntry>(`/api/strongs/${n}`), enabled: !!n });
  const usage = useQuery({ queryKey: ['strongs-usage', n], queryFn: () => publicGet<StrongsUsage>(`/api/strongs/${n}/usage`), enabled: !!entry.data });
  const verses = useQuery({ queryKey: ['strongs-verses', n], queryFn: () => publicGet<VerseWithBook[]>(`/api/strongs/${n}/verses`), enabled: !!entry.data });

  const filtered = useMemo(() => (verses.data ?? []).filter(v => bookFilter === null || v.book.id === bookFilter), [verses.data, bookFilter]);
  const shown = showAll ? filtered : filtered.slice(0, 30);
  const e = entry.data;
  const isHebrew = n.startsWith('H');
  const full = isHebrew ? e?.geseniusDefinition : e?.greekLexiconDefinition;

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <Header back title={`${t.strongs} ${n}`} subtitle={e ? `${e.language}${e.partOfSpeech ? ` · ${e.partOfSpeech}` : ''}` : undefined} />
      <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 60, gap: 18 }}>
        {entry.isLoading ? <SkeletonLines count={10} /> :
         entry.isError ? ((entry.error as { status?: number }).status === 404
           ? <EmptyState icon="help-circle" title={`${n}`} body="This Strong's number is not in the source lexicon." />
           : <ErrorState message={errorMessage(entry.error)} onRetry={() => entry.refetch()} testID="strongs-retry" />) :
         e ? (
          <>
            <View style={styles.hero}>
              <Text style={[styles.orig, { color: c.foreground }]} selectable>{e.originalWord}</Text>
              {e.pronunciation ? <Text style={[styles.pron, { color: c.mutedForeground }]}>{e.pronunciation}</Text> : null}
              {e.gloss ? <Text style={[styles.gloss, { color: c.primary }]}>{sn(e.gloss)}</Text> : null}
            </View>
            {hasCtx ? (
              <Card>
                <SectionLabel>{es ? 'En contexto' : 'In context'}</SectionLabel>
                {phrase ? <Text style={[styles.body, { color: c.foreground }]}>{`\u201C${phrase}\u201D`}</Text> : null}
                <Text style={[styles.src, { color: c.mutedForeground }]}>
                  {surface ? `${es ? 'Forma en la fuente' : 'Source form'}: ${surface}` : ''}{token ? `${surface ? ' · ' : ''}${es ? 'Token de fuente' : 'Source token'} #${Number(token) + 1}` : ''}
                </Text>
                <Tap onPress={() => openReader(fromBook!, fromChapter!, fromVerse!)} testID="strongs-context-open" accessibilityLabel={es ? 'Volver al versículo' : 'Back to verse'}>
                  <Text style={[styles.src, { color: c.primary }]}>{es ? 'Volver al versículo' : 'Back to verse'} \u2192</Text>
                </Tap>
              </Card>
            ) : null}
            <Card>
              <SectionLabel>{t.definition}</SectionLabel>
              <Text selectable style={[styles.body, { color: c.foreground }]}>{sn(e.definition)}</Text>
              {e.etymology ? <><SectionLabel style={{ marginTop: 14 }}>{t.etymology}</SectionLabel><Text selectable style={[styles.body, { color: c.foreground }]}>{e.etymology}</Text></> : null}
              <Tap onPress={() => e.definitionSourceUrl && void Linking.openURL(e.definitionSourceUrl)} disabled={!e.definitionSourceUrl} testID="strongs-source"
                accessibilityLabel={`${t.source}: ${e.definitionSource}`} haptic={false}>
                <Text style={[styles.src, { color: c.mutedForeground }]}>{t.source}: {e.definitionSource} ({e.definitionSourceVersion}){e.definitionSourceUrl ? ' ↗' : ''}</Text>
              </Tap>
            </Card>
            <Card>
              <SectionLabel>{isHebrew ? t.gesenius : t.thayer}</SectionLabel>
              {full ? <Text selectable style={[styles.body, { color: c.foreground }]}>{full}</Text>
                : <Text style={[styles.body, { color: c.mutedForeground }]}>{t.fullUnavailable}</Text>}
            </Card>
            <View>
              <SectionLabel>{t.usage}</SectionLabel>
              {usage.isLoading ? <SkeletonLines count={3} /> : usage.isError ? <ErrorState message={errorMessage(usage.error)} onRetry={() => usage.refetch()} testID="usage-retry" /> : usage.data ? (
                <>
                  <Text style={[styles.body, { color: c.foreground }]}>{usage.data.totalVerseCount} {t.verses}</Text>
                  {usage.data.translations.length ? (
                    <Text style={[styles.small, { color: c.mutedForeground }]}>{t.translatedAs}: {usage.data.translations.map(x => `${x.text} (${x.count})`).join(', ')}</Text>
                  ) : null}
                  <View style={styles.chips}>
                    <Chip label={t.all} selected={bookFilter === null} onPress={() => setBookFilter(null)} testID="occ-filter-all" />
                    {usage.data.books.map(b => (
                      <Chip key={b.id} label={`${displayBookName(b.name)} ${b.verseCount}`} selected={bookFilter === b.id} onPress={() => setBookFilter(b.id)} testID={`occ-filter-${b.id}`} />
                    ))}
                  </View>
                </>
              ) : null}
            </View>
            <View>
              <SectionLabel>{t.occurrences}</SectionLabel>
              {verses.isLoading ? <SkeletonLines count={6} /> : verses.isError ? <ErrorState message={errorMessage(verses.error)} onRetry={() => verses.refetch()} testID="occ-retry" /> :
                !filtered.length ? <Text style={[styles.small, { color: c.mutedForeground }]}>{t.noResults}</Text> : (
                <>
                  {shown.map(v => (
                    <Tap key={v.verse.id} onPress={() => openReader(v.book.id, v.verse.chapter, v.verse.verse)} testID={`occ-${v.verse.id}`}
                      accessibilityLabel={`${displayBookName(v.book.name)} ${v.verse.chapter}:${v.verse.verse}`} style={[styles.occ, { borderBottomColor: c.border }]}>
                      <Text style={[styles.ref, { color: c.primary }]}>{displayBookName(v.book.name)} {v.verse.chapter}:{v.verse.verse}</Text>
                      <Text style={[styles.verse, { color: c.foreground }]}>{sn(v.verse.text)}</Text>
                    </Tap>
                  ))}
                  {filtered.length > shown.length ? <Chip label={`${t.loadMore} (${filtered.length - shown.length})`} onPress={() => setShowAll(true)} testID="occ-more" /> : null}
                </>
              )}
            </View>
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', paddingVertical: 10, gap: 4 },
  orig: { fontFamily: fonts.serif, fontSize: 48, lineHeight: 64 },
  pron: { fontFamily: fonts.serifItalic, fontSize: 16 },
  gloss: { fontFamily: fonts.sansSemi, fontSize: 17 },
  body: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 23 },
  small: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, marginTop: 4 },
  src: { fontFamily: fonts.sans, fontSize: 12, marginTop: 14 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  occ: { paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  ref: { fontFamily: fonts.sansBold, fontSize: 12.5, marginBottom: 3 },
  verse: { fontFamily: fonts.serif, fontSize: 15.5, lineHeight: 24 },
});
