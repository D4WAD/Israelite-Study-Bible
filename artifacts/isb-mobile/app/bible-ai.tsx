import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { api, authenticatedFetch } from '@/lib/api';
import { useAuth } from '@/lib/account-auth';
import { errorMessage } from '@/lib/data';
import { useWeb } from '@/lib/study';
import { Markdown, timeAgo } from '@/components/kit';
import { Button, EmptyState, ErrorState, Header, IconButton, Segmented, SkeletonLines, Tap } from '@/components/ui';

interface Message { id: number; role: 'user' | 'assistant'; content: string; createdAt?: string }
interface Conversation { id: number; title: string; createdAt: string; userEmail?: string | null; userFirstName?: string | null; userLastName?: string | null }
type Full = { id: number; title: string; messages: Message[] };
const SUGGESTED = ['What are the 10 Commandments?', 'Explain the meaning of Yahawah', 'Who are the 12 tribes of Yasharahla?', 'What prophecies did Yahawashi fulfill?', 'Explain Deuteronomy 28', 'What are the feast days?'];

export default function BibleAI() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const qc = useQueryClient();
  const { w } = useWeb();
  const b = w.bibleAI;
  const { user, ownerKey } = useAuth();
  const isAdmin = !!user?.isAdmin;
  const [tab, setTab] = useState<'chat' | 'history' | 'admin'>('chat');
  const [convId, setConvId] = useState<number | null>(null);
  const [adminId, setAdminId] = useState<number | null>(null);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState('');
  const [busy, setBusy] = useState(false);
  const abort = useRef<AbortController | null>(null);
  const list = useRef<FlatList<Message>>(null);
  const k = (...p: unknown[]) => ['bible-ai', ownerKey ?? 'guest', ...p];

  // Abort any open stream on unmount or account switch.
  useEffect(() => () => { abort.current?.abort(); }, [ownerKey]);
  useEffect(() => { setConvId(null); setAdminId(null); setStreaming(''); }, [ownerKey]);

  const convs = useQuery({ queryKey: k('list'), queryFn: () => api<Conversation[]>('/api/conversations') });
  const active = useQuery({ queryKey: k('conv', convId), queryFn: () => api<Full>(`/api/conversations/${convId}`), enabled: !!convId });
  const adminList = useQuery({ queryKey: k('admin'), queryFn: () => api<Conversation[]>('/api/admin/conversations'), enabled: isAdmin && tab === 'admin' });
  const adminConv = useQuery({ queryKey: k('admin', adminId), queryFn: () => api<Full>(`/api/admin/conversations/${adminId}`), enabled: isAdmin && !!adminId });
  const delOne = useMutation({ mutationFn: (id: number) => api(`/api/conversations/${id}`, { method: 'DELETE' }), onSuccess: (_, id) => { if (id === convId) setConvId(null); void qc.invalidateQueries({ queryKey: k('list') }); } });
  const delAll = useMutation({ mutationFn: () => api('/api/conversations', { method: 'DELETE' }), onSuccess: () => { setConvId(null); void qc.invalidateQueries({ queryKey: k('list') }); } });

  const send = useCallback(async (text: string) => {
    if (!text.trim() || busy) return;
    setBusy(true); setTab('chat');
    let id = convId;
    const ctrl = new AbortController(); abort.current = ctrl;
    try {
      if (!id) {
        const conv = await api<Conversation>('/api/conversations', { method: 'POST', json: { title: text.slice(0, 50) + (text.length > 50 ? '...' : '') } });
        id = conv.id; setConvId(id);
      }
      setInput(''); setStreaming('');
      qc.setQueryData<Full>(k('conv', id), old => ({ id: id!, title: old?.title ?? b.newChat, messages: [...(old?.messages ?? []), { id: Date.now(), role: 'user', content: text }] }));
      const res = await authenticatedFetch(`/api/conversations/${id}/messages`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ content: text }), signal: ctrl.signal });
      if (!res.ok) {
        const body = await res.json().catch(() => null) as { error?: string; message?: string } | null;
        throw new Error(res.status === 401 ? 'Please sign in again to use Bible AI.' : body?.error || body?.message || 'Bible AI could not respond. Please try again.');
      }
      const reader = res.body?.getReader();
      if (!reader) throw new Error('Bible AI could not open a response. Please try again.');
      const dec = new TextDecoder(); let full = ''; let buf = ''; let done = false;
      try {
        while (!done) {
          const r = await reader.read(); if (r.done) break;
          buf += dec.decode(r.value, { stream: true });
          const parts = buf.split('\n'); buf = parts.pop() ?? '';
          for (const part of parts) {
            const line = part.trim(); if (!line.startsWith('data: ')) continue;
            const d = JSON.parse(line.slice(6)) as { content?: string; done?: boolean; error?: string };
            if (d.error) throw new Error(d.error);
            if (d.content) { full += d.content; setStreaming(full); }
            if (d.done) { done = true; break; }
          }
        }
      } finally { await reader.cancel().catch(() => {}); }
      if (!done || !full.trim()) throw new Error("Bible AI's response was interrupted. Please try again.");
      setStreaming('');
    } catch (e) {
      if (!ctrl.signal.aborted) Alert.alert('Bible AI could not respond', errorMessage(e));
    } finally {
      if (id) void qc.invalidateQueries({ queryKey: k('conv', id) });
      void qc.invalidateQueries({ queryKey: k('list') });
      if (abort.current === ctrl) abort.current = null;
      setBusy(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busy, convId, ownerKey]);

  const bubble = ({ item: m }: { item: Message }) => (
    <View style={[styles.row, { justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }]}>
      {m.role === 'assistant' ? <View style={[styles.bot, { backgroundColor: c.secondary }]}><Feather name="book-open" size={14} color={c.primary} /></View> : null}
      <View style={[styles.bubble, m.role === 'user' ? { backgroundColor: c.primary } : { backgroundColor: c.card, borderColor: c.border, borderWidth: 1 }]}>
        {m.role === 'user' ? <Text style={[styles.userText, { color: c.primaryForeground }]} selectable>{m.content}</Text> : <Markdown text={m.content} />}
      </View>
    </View>
  );
  const msgs = [...(active.data?.messages ?? [])];
  if (busy) msgs.push({ id: -1, role: 'assistant', content: streaming || b.thinking });

  const convRow = (cv: Conversation, admin?: boolean) => (
    <Tap key={cv.id} onPress={() => { if (admin) setAdminId(cv.id); else { setConvId(cv.id); setTab('chat'); } }} testID={`conv-${cv.id}`} style={[styles.conv, { borderColor: c.border, backgroundColor: c.card }]}>
      <View style={{ flex: 1 }}>
        <Text numberOfLines={1} style={[styles.convTitle, { color: c.foreground }]}>{cv.title}</Text>
        <Text style={[styles.meta, { color: c.mutedForeground }]}>{admin ? `${[cv.userFirstName, cv.userLastName].filter(Boolean).join(' ') || cv.userEmail || b.anonymous} · ` : ''}{timeAgo(cv.createdAt, w)}</Text>
      </View>
      {!admin ? <IconButton icon="trash-2" label={w.common.delete} onPress={() => delOne.mutate(cv.id)} testID={`delete-conv-${cv.id}`} /> : <Feather name="chevron-right" size={18} color={c.mutedForeground} />}
    </Tap>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <Header back title={b.title} subtitle={b.subtitle} right={<IconButton icon="plus" label={b.newConversation} onPress={() => { abort.current?.abort(); setConvId(null); setTab('chat'); }} testID="button-new-chat" />} />
      <View style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
        <Segmented testID="bible-ai-tabs" value={tab} onChange={v => { setTab(v); setAdminId(null); }} options={[{ value: 'chat', label: b.chat }, { value: 'history', label: `${b.history}${convs.data?.length ? ` (${convs.data.length})` : ''}` }, ...(isAdmin ? [{ value: 'admin' as const, label: b.allUsers }] : [])]} />
      </View>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }} keyboardVerticalOffset={0}>
        {tab === 'chat' ? (
          !convId && !busy ? (
            <View style={{ flex: 1, padding: 16, gap: 8 }}>
              <Text style={[styles.label, { color: c.mutedForeground }]}>{b.suggestedQuestions}</Text>
              {SUGGESTED.map(q => <Tap key={q} onPress={() => void send(q)} testID={`button-suggestion-${q.slice(0, 20).replace(/\s/g, '-')}`} style={[styles.conv, { borderColor: c.border, backgroundColor: c.card }]}><Text style={[styles.userText, { color: c.foreground }]}>{q}</Text></Tap>)}
            </View>
          ) : active.isError ? <ErrorState message={errorMessage(active.error)} onRetry={() => active.refetch()} /> : (
            <FlatList ref={list} data={msgs} keyExtractor={m => String(m.id)} renderItem={bubble} contentContainerStyle={{ padding: 16, gap: 12 }}
              onContentSizeChange={() => list.current?.scrollToEnd({ animated: true })} ListEmptyComponent={active.isLoading ? <SkeletonLines count={5} /> : undefined} />
          )
        ) : tab === 'history' ? (
          convs.isLoading ? <View style={{ padding: 16 }}><SkeletonLines /></View> : convs.isError ? <ErrorState message={errorMessage(convs.error)} onRetry={() => convs.refetch()} /> :
          !convs.data?.length ? <EmptyState icon="clock" title={b.noHistory} body={b.noHistoryHint} /> : (
            <FlatList data={convs.data} keyExtractor={x => String(x.id)} renderItem={({ item }) => convRow(item)} contentContainerStyle={{ padding: 16, gap: 8 }}
              ListHeaderComponent={<Button small variant="ghost" icon="trash" title={b.clearAll} style={{ alignSelf: 'flex-end' }} testID="button-clear-all"
                onPress={() => Alert.alert(b.clearAllTitle, b.clearAllDescription, [{ text: w.common.cancel, style: 'cancel' }, { text: b.clearAll, style: 'destructive', onPress: () => delAll.mutate() }])} />} />
          )
        ) : adminId ? (
          <View style={{ flex: 1 }}>
            <Tap onPress={() => setAdminId(null)} testID="button-back-to-admin" style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16 }}><Feather name="arrow-left" size={16} color={c.primary} /><Text numberOfLines={1} style={[styles.convTitle, { color: c.foreground }]}>{adminConv.data?.title ?? w.common.loading}</Text></Tap>
            {adminConv.isError ? <ErrorState message={errorMessage(adminConv.error)} onRetry={() => adminConv.refetch()} /> :
              <FlatList data={adminConv.data?.messages ?? []} keyExtractor={m => String(m.id)} renderItem={bubble} contentContainerStyle={{ padding: 16, gap: 12 }} ListEmptyComponent={adminConv.isLoading ? <SkeletonLines /> : undefined} />}
          </View>
        ) : adminList.isLoading ? <View style={{ padding: 16 }}><SkeletonLines /></View> : adminList.isError ? <ErrorState message={errorMessage(adminList.error)} onRetry={() => adminList.refetch()} /> :
          !adminList.data?.length ? <EmptyState icon="users" title={b.allUsersEmpty} body={b.allUsersHint} /> :
          <FlatList data={adminList.data} keyExtractor={x => String(x.id)} renderItem={({ item }) => convRow(item, true)} contentContainerStyle={{ padding: 16, gap: 8 }} />}
        {tab === 'chat' ? (
          <View style={[styles.composer, { borderTopColor: c.border, backgroundColor: c.card, paddingBottom: Math.max(insets.bottom, 10) }]}>
            <TextInput value={input} onChangeText={setInput} placeholder={b.placeholder} placeholderTextColor={c.mutedForeground} multiline maxLength={12000} testID="input-message"
              style={[styles.input, { color: c.foreground, backgroundColor: c.background, borderColor: c.border }]} />
            {busy ? <IconButton icon="square" label="Stop" onPress={() => abort.current?.abort()} testID="button-stop" /> :
              <Tap onPress={() => void send(input)} disabled={!input.trim()} testID="button-send" accessibilityLabel={b.askButton} style={[styles.send, { backgroundColor: input.trim() ? c.primary : c.muted }]}><Feather name="send" size={18} color={c.primaryForeground} /></Tap>}
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </View>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  bot: { width: 30, height: 30, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  bubble: { maxWidth: '86%', borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10 },
  userText: { fontFamily: fonts.sans, fontSize: 14.5, lineHeight: 21 },
  label: { fontFamily: fonts.sansSemi, fontSize: 11, letterSpacing: 1, textTransform: 'uppercase' },
  conv: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 12, padding: 12 },
  convTitle: { fontFamily: fonts.sansSemi, fontSize: 14.5 },
  meta: { fontFamily: fonts.sans, fontSize: 12 },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, padding: 10, borderTopWidth: StyleSheet.hairlineWidth },
  input: { flex: 1, minHeight: 44, maxHeight: 130, borderWidth: 1, borderRadius: 14, paddingHorizontal: 12, paddingTop: 11, fontFamily: fonts.sans, fontSize: 15 },
  send: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
