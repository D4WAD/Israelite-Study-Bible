import React from 'react';
import { ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { usePrefs } from '@/lib/prefs';
import { useAuth } from '@/lib/account-auth';
import { api } from '@/lib/api';
import { publicGet } from '@/lib/offline';
import { openReader } from '@/lib/nav';
import { errorMessage, type Book, type Votd } from '@/lib/data';
import { PREMIUM_PANEL_OPTIONS } from '@/lib/panels';
import { useLayout } from '@/lib/layout';
import { Button, Card, ErrorState, Row, SectionLabel, Skeleton, TAB_SPACE, useTopInset } from '@/components/ui';

const BACKGROUNDS = [
  require('@/assets/images/verse-backgrounds/ancient-scroll.png'),
  require('@/assets/images/verse-backgrounds/burning-bush.png'),
  require('@/assets/images/verse-backgrounds/desert-wilderness.png'),
  require('@/assets/images/verse-backgrounds/jerusalem-temple.png'),
  require('@/assets/images/verse-backgrounds/lion-of-judah.png'),
  require('@/assets/images/verse-backgrounds/red-sea.png'),
];

const EXTRA_TITLES: Record<string, [string, string]> = {
  'bible-ai': ['Bible AI', 'IA Bíblica'], 'name-translator': ['Name Translator', 'Traductor de Nombres'],
  'study-progress': ['Study Progress', 'Progreso del Estudio'], customize: ['Customize', 'Personalizar'],
};

export default function LibraryScreen() {
  const c = useColors();
  const top = useTopInset();
  const { t, sn, displayBookName, language } = usePrefs();
  const es = language === 'es';
  const layout = useLayout();
  const pt = (id: string) => { const x = PREMIUM_PANEL_OPTIONS.find(o => o.id === id); return x ? (es ? x.titleEs : x.title) : (EXTRA_TITLES[id]?.[es ? 1 : 0] ?? id); };
  const { user } = useAuth();
  const votd = useQuery({ queryKey: ['votd'], queryFn: () => api<Votd>('/api/votd'), staleTime: 3_600_000 });
  const books = useQuery({ queryKey: ['books'], queryFn: () => publicGet<Book[]>('/api/books'), staleTime: Infinity });
  const dayIndex = Math.floor(Date.now() / 86_400_000) % BACKGROUNDS.length;
  const votdBook = votd.data ? books.data?.find(b => b.name.replace(/\s*\([^)]+\)\s*$/, '').trim() === votd.data!.book) : undefined;
  const ref = votd.data ? `${votdBook ? displayBookName(votdBook.name) : votd.data.book} ${votd.data.chapter}:${votd.data.verse}` : '';

  return (
    <ScrollView style={{ backgroundColor: c.background }} contentContainerStyle={{ paddingTop: top + 12, paddingHorizontal: 16, paddingBottom: TAB_SPACE, gap: 20 }}>
      <View style={styles.brand}>
        <Image source={require('@/assets/images/brand-512.png')} style={styles.logo} contentFit="contain" accessibilityLabel="Israelite Study Bible" />
        <View style={{ flex: 1 }}>
          <Text style={[styles.brandTitle, { color: c.foreground }]}>Israelite Study Bible</Text>
          <Text style={[styles.brandSub, { color: c.mutedForeground }]}>{t.library}</Text>
        </View>
      </View>

      <View style={[styles.votd, { borderRadius: c.radius + 5 }]}>
        <Image source={BACKGROUNDS[dayIndex]} style={StyleSheet.absoluteFill} contentFit="cover" accessibilityIgnoresInvertColors />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(35,30,26,0.58)' }]} />
        <View style={{ padding: 20, gap: 10 }}>
          <Text style={styles.votdLabel}>{t.verseOfDay}</Text>
          {votd.isLoading ? <><Skeleton height={18} /><Skeleton height={18} width="70%" /></> :
           votd.isError ? <ErrorState message={errorMessage(votd.error)} onRetry={() => votd.refetch()} testID="votd-retry" /> : votd.data ? (
            <>
              <Text style={styles.votdText} selectable>“{sn(votd.data.text)}”</Text>
              <Text style={styles.votdRef}>{ref}</Text>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
                <Button small title={t.readChapter} icon="book-open" disabled={!votdBook} testID="votd-read"
                  onPress={() => votdBook && openReader(votdBook.id, votd.data!.chapter, votd.data!.verse)} />
                <Button small variant="secondary" title={t.share} icon="share" testID="votd-share"
                  onPress={() => void Share.share({ message: `“${sn(votd.data!.text)}”\n\n${ref}\nIsraelite Study Bible` })} />
              </View>
            </>
          ) : null}
        </View>
      </View>

      <View>
        <SectionLabel>{es ? 'Paneles' : 'Panels'}</SectionLabel>
        <Card style={{ paddingVertical: 0 }}>
          {layout.panels.filter(p => p.id !== 'read').map(p => (
            <Row key={p.id} icon={p.icon} title={es ? p.titleEs : p.title} onPress={() => (p.route === '/search' || p.route === '/study' ? router.navigate(p.route) : router.push(p.route as never))} testID={`lib-${p.id}`} />
          ))}
        </Card>
      </View>
      <View>
        <SectionLabel>{es ? 'Herramientas' : 'Tools'}</SectionLabel>
        <Card style={{ paddingVertical: 0 }}>
          <Row icon="feather" title={t.apocryphaResearch} onPress={() => router.push('/apocrypha')} testID="lib-apocrypha" />
          <Row icon="film" title={pt('clip-studio')} onPress={() => router.push('/clip-studio')} testID="lib-clip-studio" />
          <Row icon="video" title={pt('media-studio')} onPress={() => router.push('/media-studio')} testID="lib-media-studio" />
          <Row icon="sliders" title={es ? 'Personalizar' : 'Customize'} onPress={() => router.push('/customize')} testID="lib-customize" />
        </Card>
      </View>
      <View>
        <SectionLabel>{t.library}</SectionLabel>
        <Card style={{ paddingVertical: 0 }}>
          <Row icon="bookmark" title={t.bookmarksNotes} subtitle={user ? undefined : t.signInToSave} onPress={() => router.push('/bookmarks')} testID="lib-bookmarks" />
          <Row icon="download-cloud" title={t.offlineLibrary} subtitle={es ? 'Escrituras públicas y paquetes de estudio en este dispositivo' : 'Public Scripture and study packs on this device'} onPress={() => router.push('/offline-library')} testID="lib-offline" />
          <Row icon="award" title={t.premium} onPress={() => router.push('/premium')} testID="lib-premium" />
          <Row icon="lock" title={es ? 'Política de privacidad' : 'Privacy Policy'} onPress={() => router.push('/privacy')} testID="lib-privacy" />
          <Row icon="file-text" title={es ? 'Términos del servicio' : 'Terms of Service'} onPress={() => router.push('/terms')} testID="lib-terms" />
        </Card>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  brand: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  logo: { width: 52, height: 52, borderRadius: 12 },
  brandTitle: { fontFamily: fonts.serifSemi, fontSize: 22 },
  brandSub: { fontFamily: fonts.sans, fontSize: 13 },
  votd: { overflow: 'hidden', minHeight: 220, justifyContent: 'flex-end' },
  votdLabel: { fontFamily: fonts.sansSemi, fontSize: 11.5, letterSpacing: 1.4, textTransform: 'uppercase', color: '#E0DBD1' },
  votdText: { fontFamily: fonts.serif, fontSize: 19, lineHeight: 29, color: '#F8F6F1' },
  votdRef: { fontFamily: fonts.sansSemi, fontSize: 13.5, color: '#E0DBD1' },
});
