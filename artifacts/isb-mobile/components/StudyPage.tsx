import React, { useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, View, type ListRenderItem } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { EditScope, EditToggle } from '@/lib/study';
import { Chip, EmptyState, Header, SearchField } from '@/components/ui';

export interface StudyPageProps<T> {
  pageId?: string;
  title: string;
  subtitle?: string;
  quote?: { text: string; ref?: string };
  search?: { value: string; onChange: (v: string) => void; placeholder: string };
  chips?: { key: string; label: string }[];
  chip?: string;
  onChip?: (k: string) => void;
  tabs?: { key: string; label: string }[];
  tab?: string;
  onTab?: (k: string) => void;
  intro?: React.ReactNode;
  data: T[];
  keyOf: (item: T, i: number) => string;
  renderItem: ListRenderItem<T>;
  empty: string;
  count?: string;
}

/** Shared shell for the dedicated study pages: header + CMS edit toggle, search, tabs/filters, virtualised list. */
export function StudyPage<T>(p: StudyPageProps<T>) {
  const c = useColors();
  const [editMode, setEditMode] = useState(false);
  const head = (
    <View style={{ gap: 12, paddingBottom: 6 }}>
      {p.subtitle ? <Text style={[styles.subtitle, { color: c.mutedForeground }]}>{p.subtitle}</Text> : null}
      {p.quote ? (
        <View style={[styles.quote, { borderLeftColor: c.primary, backgroundColor: c.secondary }]}>
          <Text style={[styles.quoteText, { color: c.foreground }]}>“{p.quote.text}”</Text>
          {p.quote.ref ? <Text style={[styles.quoteRef, { color: c.primary }]}>{p.quote.ref}</Text> : null}
        </View>
      ) : null}
      {p.tabs ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {p.tabs.map(t => <Chip key={t.key} label={t.label} selected={p.tab === t.key} onPress={() => p.onTab?.(t.key)} testID={`tab-${t.key}`} />)}
        </ScrollView>
      ) : null}
      {p.intro}
      {p.search ? <SearchField value={p.search.value} onChangeText={p.search.onChange} placeholder={p.search.placeholder} testID="study-search" /> : null}
      {p.chips ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {p.chips.map(ch => <Chip key={ch.key} label={ch.label} selected={p.chip === ch.key} onPress={() => p.onChip?.(ch.key)} testID={`filter-${ch.key}`} />)}
        </ScrollView>
      ) : null}
      {p.count ? <Text style={[styles.count, { color: c.mutedForeground }]}>{p.count}</Text> : null}
    </View>
  );
  const list = (
    <FlatList data={p.data} keyExtractor={p.keyOf} renderItem={p.renderItem} ListHeaderComponent={head} keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ padding: 16, paddingBottom: 60 }} initialNumToRender={12}
      ListEmptyComponent={<EmptyState icon="search" title={p.empty} />} />
  );
  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <Header back title={p.title} right={p.pageId ? <EditToggle pageId={p.pageId} value={editMode} onChange={setEditMode} /> : undefined} />
      {p.pageId ? <EditScope pageId={p.pageId} editMode={editMode}>{list}</EditScope> : list}
    </View>
  );
}

export const includes = (q: string, ...vals: (string | string[] | undefined | null)[]) => {
  const s = q.trim().toLowerCase();
  if (!s) return true;
  return vals.some(v => (Array.isArray(v) ? v.join(' ') : v ?? '').toLowerCase().includes(s));
};

const styles = StyleSheet.create({
  subtitle: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 21 },
  quote: { borderLeftWidth: 3, padding: 12, borderRadius: 6, gap: 4 },
  quoteText: { fontFamily: fonts.serifItalic, fontSize: 15.5, lineHeight: 24 },
  quoteRef: { fontFamily: fonts.sansSemi, fontSize: 12.5 },
  count: { fontFamily: fonts.sans, fontSize: 12.5 },
});
