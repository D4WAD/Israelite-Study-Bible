import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useQuery } from '@tanstack/react-query';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { useAuth } from '@/lib/account-auth';
import { usePrefs } from '@/lib/prefs';
import { publicGet } from '@/lib/offline';
import { getPrivateFile, leasePrivateFile, type LocalPrivateFile } from '@/lib/native-files';
import { errorMessage, type Book } from '@/lib/data';
import { useWeb } from '@/lib/study';
import { Button, Chip, EmptyState, Field } from '@/components/ui';

/** Lightweight markdown (headings, bold, lists, code) matching the web formatMarkdown output. */
export function Markdown({ text, color }: { text: string; color?: string }) {
  const c = useColors();
  const fg = color ?? c.foreground;
  const inline = (s: string) => s.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g).map((p, i) =>
    p.startsWith('**') ? <Text key={i} style={{ fontFamily: fonts.sansBold }}>{p.slice(2, -2)}</Text> :
    p.startsWith('`') ? <Text key={i} style={{ fontFamily: 'Courier', backgroundColor: c.muted }}>{p.slice(1, -1)}</Text> :
    p.length > 2 && p.startsWith('*') && p.endsWith('*') ? <Text key={i} style={{ fontStyle: 'italic' }}>{p.slice(1, -1)}</Text> : p);
  const out: React.ReactNode[] = [];
  let code: string[] | null = null;
  text.split('\n').forEach((line, i) => {
    if (line.startsWith('```')) { if (code) { out.push(<Text key={i} style={[md.code, { backgroundColor: c.muted, color: fg }]}>{code.join('\n')}</Text>); code = null; } else code = []; return; }
    if (code) { code.push(line); return; }
    const h = /^(#{1,4})\s+(.*)/.exec(line);
    if (h) return out.push(<Text key={i} style={[md.h, { color: fg, fontSize: 19 - h[1].length * 1.5 }]}>{inline(h[2])}</Text>);
    const b = /^\s*[-*]\s+(.*)/.exec(line); const n = /^\s*(\d+)\.\s+(.*)/.exec(line);
    if (b || n) return out.push(<View key={i} style={{ flexDirection: 'row', gap: 6, paddingLeft: 6 }}><Text style={[md.p, { color: c.primary }]}>{b ? '•' : n![1] + '.'}</Text><Text style={[md.p, { color: fg, flex: 1 }]} selectable>{inline(b ? b[1] : n![2])}</Text></View>);
    if (!line.trim()) return out.push(<View key={i} style={{ height: 6 }} />);
    out.push(<Text key={i} style={[md.p, { color: fg }]} selectable>{inline(line)}</Text>);
  });
  if (code) out.push(<Text key="tail" style={[md.code, { backgroundColor: c.muted, color: fg }]}>{(code as string[]).join('\n')}</Text>);
  return <View style={{ gap: 2 }}>{out}</View>;
}
const md = StyleSheet.create({
  p: { fontFamily: fonts.sans, fontSize: 14.5, lineHeight: 22 },
  h: { fontFamily: fonts.serifSemi, marginTop: 6 },
  code: { fontFamily: 'Courier', fontSize: 13, padding: 10, borderRadius: 8, marginVertical: 4 },
});

export function Avatar({ name, uri, size = 36 }: { name?: string | null; uri?: string | null; size?: number }) {
  const c = useColors();
  if (uri && /^https:\/\//.test(uri)) return <Image source={{ uri }} style={{ width: size, height: size, borderRadius: size / 2 }} accessibilityLabel={name ?? ''} />;
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: c.secondary, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontFamily: fonts.sansBold, color: c.primary, fontSize: size * 0.4 }}>{(name?.[0] ?? '?').toUpperCase()}</Text></View>;
}

export function timeAgo(date: string | Date | null | undefined, w: ReturnType<typeof useWeb>['w']) {
  if (!date) return '';
  const then = new Date(date); const s = Math.floor((Date.now() - then.getTime()) / 1000);
  const t = w.community2.timeAgo;
  if (s < 60) return t.justNow;
  const m = Math.floor(s / 60); if (m < 60) return t.minutesAgo.replace('{n}', String(m));
  const h = Math.floor(m / 60); if (h < 24) return t.hoursAgo.replace('{n}', String(h));
  const d = Math.floor(h / 24); if (d < 30) return t.daysAgo.replace('{n}', String(d));
  return then.toLocaleDateString();
}

/** Sign-in gate used by every account-only screen. */
export function SignInGate({ message, children }: { message: string; children: React.ReactNode }) {
  const { user, isLoading, login, logout, refresh, offline, error } = useAuth();
  const { w } = useWeb();
  const prefs = usePrefs();
  if (isLoading) return <View style={{ padding: 40 }}><ActivityIndicator /></View>;
  if (!user && error) return <EmptyState icon="alert-circle" title={prefs.language === "es" ? "Acceso a la cuenta no disponible" : "Account access unavailable"} body={error}
    action={<View style={{ gap: 12 }}><Button testID="account-retry" title={prefs.language === "es" ? "Reintentar" : "Retry"} onPress={() => void refresh().catch(e => Alert.alert(errorMessage(e)))} />
      <Button testID="account-sign-out" title={prefs.language === "es" ? "Cerrar sesión" : "Sign out"} variant="outline" onPress={() => void logout().catch(e => Alert.alert(errorMessage(e)))} /></View>} />;
  if (!user) return <EmptyState icon="log-in" title={message} body={offline ? 'You are offline. Connect to sign in.' : undefined} action={<Button title={w.common.signIn} icon="log-in" onPress={() => void login().catch(e => Alert.alert(errorMessage(e)))} testID="button-sign-in" />} />;
  return <>{children}</>;
}

export function useBooks() {
  return useQuery({ queryKey: ['books'], queryFn: () => publicGet<Book[]>('/api/books'), staleTime: Infinity });
}

/** Book + chapter + verse picker (optional reference) used by community posts and notes. */
export function RefPicker({ value, onChange }: { value: { bookId?: number; chapter?: string; verse?: string }; onChange: (v: { bookId?: number; chapter?: string; verse?: string }) => void }) {
  const books = useBooks();
  const { displayBookName } = usePrefs();
  const { w } = useWeb();
  const sel = books.data?.find(b => b.id === value.bookId);
  return (
    <View style={{ gap: 8 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        <Chip label={w.community.bookOptional} selected={!value.bookId} onPress={() => onChange({})} testID="ref-book-none" />
        {(books.data ?? []).map(b => <Chip key={b.id} label={displayBookName(b.name)} selected={b.id === value.bookId} onPress={() => onChange({ bookId: b.id })} testID={`ref-book-${b.id}`} />)}
      </ScrollView>
      {sel ? (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View style={{ flex: 1 }}><Field value={value.chapter ?? ''} onChangeText={t => onChange({ ...value, chapter: t.replace(/\D/g, '') })} placeholder={`${w.community2.ch} (1-${sel.chapterCount})`} keyboardType="number-pad" testID="input-post-chapter" /></View>
          {value.chapter ? <View style={{ flex: 1 }}><Field value={value.verse ?? ''} onChangeText={t => onChange({ ...value, verse: t.replace(/\D/g, '') })} placeholder={w.community2.vs} keyboardType="number-pad" testID="input-post-verse" /></View> : null}
        </View>
      ) : null}
    </View>
  );
}

/** Authenticated media: downloaded via native-files with headers, never a credential URL. Released on unmount. */
export function usePrivateFile(path: string | null) {
  const { ownerKey } = useAuth();
  const [state, setState] = useState<{ file?: LocalPrivateFile; error?: string; loading: boolean }>({ loading: !!path });
  const [nonce, setNonce] = useState(0);
  useEffect(() => {
    if (!path) { setState({ loading: false }); return; }
    let alive = true; let release: (() => void) | undefined;
    setState({ loading: true });
    getPrivateFile(path).then(file => { if (!alive) return; release = leasePrivateFile(file.uri); setState({ file, loading: false }); })
      .catch(e => alive && setState({ loading: false, error: errorMessage(e) }));
    return () => { alive = false; release?.(); };
  }, [path, ownerKey, nonce]);
  return { ...state, retry: () => setNonce(n => n + 1) };
}

function VideoBox({ uri }: { uri: string }) {
  const player = useVideoPlayer(uri, p => { p.loop = false; });
  return <VideoView player={player} style={{ width: '100%', aspectRatio: 16 / 9, borderRadius: 10 }} nativeControls contentFit="contain" />;
}
export function PrivateMedia({ path, kind, label }: { path: string; kind: 'image' | 'video' | string; label: string }) {
  const c = useColors();
  const m = usePrivateFile(path);
  if (m.loading) return <View style={[km.box, { backgroundColor: c.muted }]}><ActivityIndicator color={c.primary} /></View>;
  if (m.error || !m.file) return <View style={[km.box, { backgroundColor: c.muted, gap: 8, padding: 12 }]}><Text style={{ fontFamily: fonts.sans, color: c.mutedForeground, textAlign: 'center' }}>{m.error ?? 'Media unavailable.'}</Text><Button small variant="outline" title="Retry" onPress={m.retry} testID="media-retry" /></View>;
  if (kind === 'video' || m.file.mime.startsWith('video/')) return <VideoBox uri={m.file.uri} />;
  return <Image source={{ uri: m.file.uri }} cachePolicy="none" style={{ width: '100%', aspectRatio: 1, borderRadius: 10 }} contentFit="contain" accessibilityLabel={label} />;
}
const km = StyleSheet.create({ box: { width: '100%', aspectRatio: 16 / 9, borderRadius: 10, alignItems: 'center', justifyContent: 'center' } });
