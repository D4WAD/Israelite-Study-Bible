import React, { useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/account-auth';
import { usePrefs } from '@/lib/prefs';
import { openReader } from '@/lib/nav';
import { errorMessage, highlightKey, type Bookmark, type Highlight, type Note } from '@/lib/data';
import { Button, EmptyState, ErrorState, Header, IconButton, Segmented, SkeletonLines, Tap } from '@/components/ui';

type Tab = 'bookmarks' | 'notes' | 'highlights';

export default function BookmarksScreen() {
  const c = useColors();
  const qc = useQueryClient();
  const { t, displayBookName } = usePrefs();
  const { user, ownerKey, login } = useAuth();
  const [tab, setTab] = useState<Tab>('bookmarks');
  const bookmarks = useQuery({ queryKey: ['bookmarks', ownerKey], queryFn: () => api<Bookmark[]>('/api/bookmarks'), enabled: !!user && tab === 'bookmarks' });
  const notes = useQuery({ queryKey: ['notes', ownerKey, 'all'], queryFn: () => api<Note[]>('/api/notes'), enabled: !!user && tab === 'notes' });
  const highlights = useQuery({ queryKey: ['highlights', ownerKey, 'all'], queryFn: () => api<(Highlight & { bookName?: string })[]>('/api/highlights/all'), enabled: !!user && tab === 'highlights' });
  const del = useMutation({
    mutationFn: (x: { kind: Tab; id: number; h?: Highlight }) =>
      x.kind === 'bookmarks' ? api(`/api/bookmarks/${x.id}`, { method: 'DELETE' })
      : x.kind === 'notes' ? api(`/api/notes/${x.id}`, { method: 'DELETE' })
      : api(`/api/highlights/${x.h!.bookId}/${x.h!.chapter}/${x.h!.verse}`, { method: 'DELETE' }),
    onSuccess: (_d, x) => qc.invalidateQueries({ queryKey: [x.kind, ownerKey] }),
    onError: e => Alert.alert(t.delete, errorMessage(e)),
  });
  const confirm = (kind: Tab, id: number, h?: Highlight) =>
    Alert.alert(t.delete, undefined, [{ text: t.cancel, style: 'cancel' }, { text: t.delete, style: 'destructive', onPress: () => del.mutate({ kind, id, h }) }]);

  if (!user) {
    return (
      <View style={{ flex: 1, backgroundColor: c.background }}>
        <Header back title={t.bookmarksNotes} />
        <EmptyState icon="bookmark" title={t.bookmarksNotes} body={t.signInToSave}
          action={<Button title={t.signIn} testID="bm-sign-in" onPress={() => login().catch(e => Alert.alert(t.signIn, errorMessage(e)))} />} />
      </View>
    );
  }
  const q = tab === 'bookmarks' ? bookmarks : tab === 'notes' ? notes : highlights;
  const items = (q.data ?? []) as (Bookmark | Note | Highlight & { bookName?: string })[];
  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <Header back title={t.bookmarksNotes} />
      <View style={{ padding: 16 }}>
        <Segmented value={tab} onChange={setTab} testID="bm-tab" options={[{ value: 'bookmarks', label: t.bookmark }, { value: 'notes', label: t.notes }, { value: 'highlights', label: t.highlight }]} />
      </View>
      {q.isLoading ? <View style={{ padding: 16 }}><SkeletonLines /></View> :
       q.isError ? <ErrorState message={errorMessage(q.error)} onRetry={() => q.refetch()} testID="bm-retry" /> : (
        <FlatList data={items} keyExtractor={x => String(x.id)} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 60 }}
          ListEmptyComponent={<EmptyState icon={tab === 'notes' ? 'edit-3' : tab === 'highlights' ? 'droplet' : 'bookmark'} title={t.noResults} body="Open a verse in the reader to add one." />}
          renderItem={({ item }) => {
            const bookName = 'bookName' in item && item.bookName ? displayBookName(item.bookName) : '';
            const verse = (item as { verse: number | null }).verse;
            const label = 'label' in item && item.label ? item.label : `${bookName} ${item.chapter}${verse ? `:${verse}` : ''}`;
            return (
              <View style={[styles.row, { borderBottomColor: c.border }]}>
                {'color' in item ? <View style={[styles.dot, { backgroundColor: c[highlightKey(item.color)], borderColor: c.border }]} /> : null}
                <Tap style={{ flex: 1 }} onPress={() => openReader(item.bookId, item.chapter, verse)} testID={`bm-open-${tab}-${item.id}`} accessibilityLabel={label}>
                  <Text style={[styles.ref, { color: c.primary }]}>{label}</Text>
                  {'content' in item ? <Text style={[styles.body, { color: c.foreground }]} numberOfLines={4}>{item.content}</Text> : null}
                </Tap>
                <IconButton icon="trash-2" label={t.delete} testID={`bm-delete-${tab}-${item.id}`} onPress={() => confirm(tab, item.id, 'color' in item ? item : undefined)} />
              </View>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  ref: { fontFamily: fonts.sansBold, fontSize: 14 },
  body: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, marginTop: 3 },
  dot: { width: 18, height: 18, borderRadius: 9, borderWidth: 1 },
});
