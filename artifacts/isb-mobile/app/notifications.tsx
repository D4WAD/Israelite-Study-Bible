import React, { useEffect, useState } from 'react';
import { Alert, FlatList, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/account-auth';
import { usePrefs } from '@/lib/prefs';
import { enableNativePush, disableNativePush, nativePushState, sendNativeTestPush, type NativePushState } from '@/lib/native-notifications';
import { errorMessage, type Note } from '@/lib/data';
import { useWeb } from '@/lib/study';
import { Avatar } from '@/components/kit';
import { Button, Card, Chip, EmptyState, ErrorState, Field, Header, IconButton, SearchField, Segmented, Sheet, SkeletonLines, Tap } from '@/components/ui';

interface Notif { id: number; type: string; title: string; message: string; read: boolean; createdAt: string | null; fromUserId: string | null; fromUserName: string | null; fromUserImage: string | null; fromUserIsAdmin: boolean; noteId?: number | null }
interface Convo { otherUserId: string; otherUserName: string | null; otherUserImage: string | null; otherUserIsAdmin: boolean; lastMessage: string; lastMessageAt: string | null; lastMessageFromMe: boolean; unreadCount: number }
interface Msg { id: number; fromMe: boolean; message: string; createdAt: string | null; read: boolean; type: string }
interface U { id: string; name: string; email: string | null; image: string | null }
type W = ReturnType<typeof useWeb>['w'];
const ago = (d: string | null, n: W['notifications']) => {
  if (!d) return ''; const s = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return n.justNow; if (s < 3600) return n.minutesAgo.replace('{n}', String(Math.floor(s / 60)));
  if (s < 86400) return n.hoursAgo.replace('{n}', String(Math.floor(s / 3600))); if (s < 604800) return n.daysAgo.replace('{n}', String(Math.floor(s / 86400)));
  return new Date(d).toLocaleDateString();
};
const ICON: Record<string, React.ComponentProps<typeof Feather>['name']> = { message: 'mail', admin_message: 'star', shared_note: 'share-2', new_user: 'user-plus' };

function NotifCard({ n, onRead, onDelete }: { n: Notif; onRead?: () => void; onDelete?: () => void }) {
  const c = useColors(); const { w, lang } = useWeb(); const t = w.notifications;
  const [tr, setTr] = useState<{ title: string; msg: string } | null>(null); const [orig, setOrig] = useState(false); const [busy, setBusy] = useState(false);
  const translate = async () => {
    if (tr) return setOrig(o => !o);
    setBusy(true);
    try { const d = await api<{ translatedTitle?: string; translatedContent: string }>('/api/community/translate', { method: 'POST', json: { title: n.title, content: n.message, targetLanguage: lang === 'es' ? 'Spanish' : 'English' } }); setTr({ title: d.translatedTitle || d.translatedContent, msg: d.translatedContent }); }
    catch (e) { Alert.alert(w.common.error, errorMessage(e)); } finally { setBusy(false); }
  };
  return (
    <View style={[s.card, { borderColor: n.read ? c.border : c.primary, backgroundColor: n.read ? c.card : c.secondary }]} testID={`card-notification-${n.id}`}>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Feather name={ICON[n.type] ?? 'bell'} size={16} color={c.primary} style={{ marginTop: 2 }} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={[s.title, { color: c.foreground }]}>{tr && !orig ? tr.title : n.title}</Text>
          <Text style={[s.body, { color: c.foreground }]} selectable>{tr && !orig ? tr.msg : n.message}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Avatar name={n.fromUserName ?? t.system} uri={n.fromUserImage} size={18} />
            <Text style={[s.meta, { color: c.mutedForeground }]}>{n.fromUserName || t.system}{n.fromUserIsAdmin ? ' ★' : ''} · {ago(n.createdAt, t)}</Text>
          </View>
        </View>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 2 }}>
        <IconButton icon="globe" size={16} label={busy ? w.community2.translating : tr && !orig ? w.community2.showOriginal : w.community2.translate} onPress={() => void translate()} testID={`button-translate-${n.id}`} />
        {onRead && !n.read ? <IconButton icon="check" size={16} label="Mark read" onPress={onRead} testID={`button-mark-read-${n.id}`} /> : null}
        {onDelete ? <IconButton icon="trash-2" size={16} label={w.common.delete} onPress={onDelete} testID={`button-delete-notification-${n.id}`} /> : null}
      </View>
    </View>
  );
}

function PushBanner() {
  const c = useColors(); const { w, lang } = useWeb(); const t = w.notifications; const { ownerKey } = useAuth();
  const [st, setSt] = useState<NativePushState | null>(null); const [busy, setBusy] = useState(false); const [err, setErr] = useState<string | null>(null); const [info, setInfo] = useState<string | null>(null);
  useEffect(() => { let a = true; nativePushState().then(v => a && setSt(v)).catch(e => a && setErr(errorMessage(e))); return () => { a = false; }; }, [ownerKey]);
  const run = async (fn: () => Promise<unknown>, after?: string) => {
    setBusy(true); setErr(null); setInfo(null);
    try { const r = await fn(); if (r && typeof r === 'object' && 'supported' in (r as object)) setSt(r as NativePushState); else setSt(await nativePushState()); if (after) setInfo(after); }
    catch (e) { setErr(errorMessage(e)); setSt(await nativePushState().catch(() => st)); } finally { setBusy(false); }
  };
  if (!st) return <SkeletonLines count={2} />;
  const denied = st.permission === 'denied';
  return (
    <Card style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }} testID="push-notification-banner">
        <Feather name={st.registered ? 'bell' : 'bell-off'} size={20} color={st.registered ? c.primary : c.mutedForeground} />
        <View style={{ flex: 1 }}>
          <Text style={[s.title, { color: c.foreground }]}>{!st.supported ? t.pushNotifications : st.registered ? t.pushEnabled : denied ? t.pushDenied : t.enablePushLabel}</Text>
          <Text style={[s.meta, { color: c.mutedForeground }]}>{!st.supported ? (st.reason ?? 'Phone notifications are not available in this build.') : st.registered ? t.pushEnabledDesc : denied ? 'Allow notifications for Israelite Study Bible in your device Settings to enable this.' : t.pushPromptDesc}</Text>
        </View>
      </View>
      {st.supported ? (
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {st.registered ? <>
            <Button small variant="outline" title={t.disable} loading={busy} onPress={() => void run(disableNativePush)} testID="button-disable-push" />
            <Button small variant="ghost" icon="send" title="Send test" disabled={busy} onPress={() => void run(sendNativeTestPush, 'Test accepted by the notification provider. Delivery to this device is not confirmed.')} testID="button-test-push" />
          </> : !denied ? <Button small title={t.enable} icon="bell" loading={busy} onPress={() => void run(() => enableNativePush(lang))} testID="button-enable-push" /> : null}
        </View>
      ) : null}
      {err ? <Text accessibilityRole="alert" style={[s.meta, { color: c.destructive }]} testID="push-notification-error">{err}</Text> : null}
      {info ? <Text style={[s.meta, { color: c.mutedForeground }]}>{info}</Text> : null}
    </Card>
  );
}

function UserPicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const c = useColors(); const { w } = useWeb(); const { ownerKey } = useAuth(); const [q, setQ] = useState('');
  const users = useQuery({ queryKey: ['notif', ownerKey, 'users'], queryFn: () => api<U[]>('/api/notifications/users') });
  const list = (users.data ?? []).filter(u => !q || u.name.toLowerCase().includes(q.toLowerCase()) || (u.email ?? '').toLowerCase().includes(q.toLowerCase())).slice(0, 40);
  return (
    <View style={{ gap: 6 }}>
      <SearchField value={q} onChangeText={setQ} placeholder={w.notifications.searchUsers} testID="input-user-search" />
      {users.isLoading ? <SkeletonLines count={3} /> : users.isError ? <ErrorState message={errorMessage(users.error)} onRetry={() => users.refetch()} /> : !list.length ? <Text style={[s.meta, { color: c.mutedForeground }]}>{w.notifications.noUsersFound}</Text> : (
        <ScrollView style={{ maxHeight: 200 }} nestedScrollEnabled>
          {list.map(u => (
            <Tap key={u.id} onPress={() => onChange(u.id)} testID={`user-option-${u.id}`} style={[s.userRow, { backgroundColor: value === u.id ? c.secondary : 'transparent' }]}>
              <Avatar name={u.name} uri={u.image} size={28} />
              <View style={{ flex: 1 }}><Text style={[s.body, { color: c.foreground }]}>{u.name}</Text><Text style={[s.meta, { color: c.mutedForeground }]}>{u.email ?? w.notifications.noEmail}</Text></View>
              {value === u.id ? <Feather name="check" size={16} color={c.primary} /> : null}
            </Tap>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

function Compose({ mode, onClose, presetUser }: { mode: 'message' | 'broadcast' | 'share' | null; onClose: () => void; presetUser?: string }) {
  const qc = useQueryClient(); const c = useColors(); const { w } = useWeb(); const t = w.notifications; const { user, ownerKey } = useAuth(); const { displayBookName } = usePrefs();
  const [to, setTo] = useState(presetUser ?? ''); const [msg, setMsg] = useState(''); const [title, setTitle] = useState('');
  const [aud, setAud] = useState<'all' | 'premium' | 'regular' | 'everyone'>('all'); const [noteId, setNoteId] = useState<number | null>(null);
  useEffect(() => { setTo(presetUser ?? ''); setMsg(''); setTitle(''); setNoteId(null); }, [mode, presetUser]);
  const notes = useQuery({ queryKey: ['notes', ownerKey], queryFn: () => api<Note[]>('/api/notes'), enabled: mode === 'share' });
  const done = (m: string) => { void qc.invalidateQueries({ queryKey: ['notif', ownerKey] }); Alert.alert(m); onClose(); };
  const send = useMutation({
    mutationFn: () => mode === 'broadcast' ? api('/api/admin/broadcast', { method: 'POST', json: { title, message: msg, audience: aud } })
      : mode === 'share' ? api('/api/notifications/share-note', { method: 'POST', json: { toUserId: to, noteId, message: msg || undefined } })
      : api(user?.isAdmin ? '/api/admin/notify-user' : '/api/notifications/message', { method: 'POST', json: { toUserId: to, message: msg } }),
    onSuccess: () => done(mode === 'broadcast' ? t.broadcastSent : mode === 'share' ? t.noteShared : t.messageSent),
    onError: e => Alert.alert(mode === 'broadcast' ? t.failedSendBroadcast : mode === 'share' ? t.failedShareNote : t.failedSendMessage, errorMessage(e)),
  });
  const ok = mode === 'broadcast' ? !!title.trim() && !!msg.trim() : mode === 'share' ? !!to && !!noteId : !!to && !!msg.trim();
  return (
    <Sheet visible={!!mode} onClose={onClose} title={mode === 'broadcast' ? t.broadcastTitle : mode === 'share' ? t.shareStudyNote : user?.isAdmin ? t.sendAdminMessage : t.sendMessage} testID="compose-sheet">
      <View style={{ gap: 10 }}>
        <Text style={[s.meta, { color: c.mutedForeground }]}>{mode === 'broadcast' ? t.broadcastDesc : mode === 'share' ? t.shareStudyNoteDesc : user?.isAdmin ? t.sendAdminDesc : t.sendMessageDesc}</Text>
        {mode === 'broadcast' ? <>
          <Text style={[s.label, { color: c.mutedForeground }]}>{t.audienceLabel}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {(['all', 'premium', 'regular', 'everyone'] as const).map(a => <Chip key={a} label={a === 'all' ? t.audienceAll : a === 'premium' ? t.audiencePremium : a === 'regular' ? t.audienceRegular : t.audienceEveryone} selected={aud === a} onPress={() => setAud(a)} testID={`audience-${a}`} />)}
          </View>
          <Text style={[s.meta, { color: c.mutedForeground }]}>{aud === 'everyone' ? t.audienceEveryoneDesc : t.audienceDesc}</Text>
          <Field value={title} onChangeText={setTitle} placeholder={t.broadcastTitlePlaceholder} testID="input-broadcast-title" />
        </> : <><Text style={[s.label, { color: c.mutedForeground }]}>{t.recipient}</Text><UserPicker value={to} onChange={setTo} /></>}
        {mode === 'share' ? (
          notes.isLoading ? <SkeletonLines count={3} /> : !notes.data?.length ? <Text style={[s.meta, { color: c.mutedForeground }]}>{t.noSavedNotes}</Text> : (
            <View style={{ gap: 6 }}>
              <Text style={[s.label, { color: c.mutedForeground }]}>{t.selectNote}</Text>
              <ScrollView style={{ maxHeight: 180 }} nestedScrollEnabled>
                {notes.data.map(n => (
                  <Tap key={n.id} onPress={() => setNoteId(n.id)} testID={`note-option-${n.id}`} style={[s.userRow, { backgroundColor: noteId === n.id ? c.secondary : 'transparent' }]}>
                    <View style={{ flex: 1 }}><Text style={[s.meta, { color: c.primary }]}>{n.bookName ? displayBookName(n.bookName) : ''} {n.chapter}:{n.verse}</Text><Text numberOfLines={2} style={[s.body, { color: c.foreground }]}>{n.content}</Text></View>
                  </Tap>
                ))}
              </ScrollView>
            </View>
          )
        ) : null}
        <Field value={msg} onChangeText={setMsg} multiline placeholder={mode === 'broadcast' ? t.describeUpdate : mode === 'share' ? t.addPersonalMessage : t.typeMessage} testID="input-compose-message" style={{ minHeight: 90, paddingTop: 10 }} />
        <Button title={mode === 'broadcast' ? t.broadcastSend : mode === 'share' ? t.shareNote : w.notifications.sendMessage} icon="send" disabled={!ok} loading={send.isPending} onPress={() => send.mutate()} testID="button-compose-send" />
      </View>
    </Sheet>
  );
}

function Inbox({ onCompose }: { onCompose: () => void }) {
  const c = useColors(); const qc = useQueryClient(); const { w } = useWeb(); const t = w.notifications; const { ownerKey } = useAuth();
  const [sel, setSel] = useState<string | null>(null); const [reply, setReply] = useState('');
  const convos = useQuery({ queryKey: ['notif', ownerKey, 'convos'], queryFn: () => api<Convo[]>('/api/notifications/conversations') });
  const thread = useQuery({ queryKey: ['notif', ownerKey, 'thread', sel], queryFn: () => api<Msg[]>(`/api/notifications/thread/${encodeURIComponent(sel!)}`), enabled: !!sel });
  const { user } = useAuth();
  const markRead = useMutation({ mutationFn: (id: string) => api(`/api/notifications/thread/${encodeURIComponent(id)}/read`, { method: 'POST' }), onSuccess: () => qc.invalidateQueries({ queryKey: ['notif', ownerKey] }) });
  const send = useMutation({ mutationFn: () => api(user?.isAdmin ? '/api/admin/notify-user' : '/api/notifications/message', { method: 'POST', json: { toUserId: sel, message: reply } }), onSuccess: () => { setReply(''); void qc.invalidateQueries({ queryKey: ['notif', ownerKey] }); }, onError: e => Alert.alert(t.failedSendMessage, errorMessage(e)) });
  const selected = convos.data?.find(x => x.otherUserId === sel);
  if (sel) return (
    <View style={{ gap: 10 }}>
      <Tap onPress={() => setSel(null)} testID="button-back-inbox" style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Feather name="arrow-left" size={16} color={c.primary} /><Avatar name={selected?.otherUserName} uri={selected?.otherUserImage} size={26} /><Text style={[s.title, { color: c.foreground }]}>{selected?.otherUserName ?? 'Unknown'}</Text></Tap>
      {thread.isLoading ? <SkeletonLines /> : thread.isError ? <ErrorState message={errorMessage(thread.error)} onRetry={() => thread.refetch()} /> : (thread.data ?? []).map(m => (
        <View key={m.id} style={{ alignItems: m.fromMe ? 'flex-end' : 'flex-start' }}>
          <View style={[s.bubble, m.fromMe ? { backgroundColor: c.primary } : { backgroundColor: c.card, borderWidth: 1, borderColor: c.border }]}>
            <Text style={[s.body, { color: m.fromMe ? c.primaryForeground : c.foreground }]} selectable>{m.message}</Text>
            <Text style={[s.meta, { color: m.fromMe ? c.primaryForeground : c.mutedForeground, opacity: 0.8 }]}>{ago(m.createdAt, t)}</Text>
          </View>
        </View>
      ))}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <View style={{ flex: 1 }}><Field value={reply} onChangeText={setReply} placeholder={t.typeMessage} testID="input-reply" multiline /></View>
        <IconButton icon="send" label={t.sendMessage} onPress={() => reply.trim() && send.mutate()} testID="button-send-reply" />
      </View>
    </View>
  );
  if (convos.isLoading) return <SkeletonLines />;
  if (convos.isError) return <ErrorState message={errorMessage(convos.error)} onRetry={() => convos.refetch()} />;
  if (!convos.data?.length) return <EmptyState icon="mail" title={t.noMessages} action={<Button small title={t.sendMessage} icon="edit" onPress={onCompose} testID="button-inbox-compose" />} />;
  return <View style={{ gap: 6 }}>{convos.data.map(cv => (
    <Tap key={cv.otherUserId} onPress={() => { setSel(cv.otherUserId); if (cv.unreadCount > 0) markRead.mutate(cv.otherUserId); }} testID={`button-conversation-${cv.otherUserId}`} style={[s.userRow, { backgroundColor: cv.unreadCount ? c.secondary : c.card, borderWidth: 1, borderColor: c.border }]}>
      <Avatar name={cv.otherUserName} uri={cv.otherUserImage} />
      <View style={{ flex: 1 }}>
        <Text style={[s.title, { color: c.foreground }]}>{cv.otherUserName ?? 'Unknown'}{cv.otherUserIsAdmin ? ' ★' : ''}</Text>
        <Text numberOfLines={1} style={[s.meta, { color: c.mutedForeground }]}>{cv.lastMessageFromMe ? 'You: ' : ''}{cv.lastMessage}</Text>
      </View>
      <View style={{ alignItems: 'flex-end', gap: 4 }}>
        <Text style={[s.meta, { color: c.mutedForeground }]}>{ago(cv.lastMessageAt, t)}</Text>
        {cv.unreadCount ? <View style={[s.badge, { backgroundColor: c.primary }]}><Text style={[s.meta, { color: c.primaryForeground }]}>{cv.unreadCount}</Text></View> : null}
      </View>
    </Tap>
  ))}</View>;
}

export default function Notifications() {
  const c = useColors(); const qc = useQueryClient(); const { w } = useWeb(); const t = w.notifications; const { user, ownerKey, isLoading, login } = useAuth();
  const [view, setView] = useState<'notifications' | 'messages'>('notifications');
  const [filter, setFilter] = useState<'all' | 'unread' | 'messages' | 'new_users'>('all');
  const [compose, setCompose] = useState<'message' | 'broadcast' | 'share' | null>(null);
  const k = ['notif', ownerKey];
  const list = useQuery({ queryKey: [...k, 'list'], queryFn: () => api<Notif[]>('/api/notifications'), enabled: !!user });
  const broadcasts = useQuery({ queryKey: ['notif', 'public-broadcasts'], queryFn: () => api<Notif[]>('/api/notifications/broadcasts'), enabled: !isLoading && !user });
  const inval = () => qc.invalidateQueries({ queryKey: k });
  const read = useMutation({ mutationFn: (id: number) => api(`/api/notifications/${id}/read`, { method: 'PATCH' }), onSuccess: inval });
  const readAll = useMutation({ mutationFn: () => api('/api/notifications/read-all', { method: 'PATCH' }), onSuccess: inval });
  const del = useMutation({ mutationFn: (id: number) => api(`/api/notifications/${id}`, { method: 'DELETE' }), onSuccess: inval });

  if (!isLoading && !user) return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <Header back title={t.announcements} subtitle={t.announcementsDesc} />
      <FlatList data={broadcasts.data ?? []} keyExtractor={b => String(b.id)} renderItem={({ item }) => <NotifCard n={{ ...item, read: true }} />} contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 60 }}
        ListEmptyComponent={broadcasts.isLoading ? <SkeletonLines /> : broadcasts.isError ? <ErrorState message={errorMessage(broadcasts.error)} onRetry={() => broadcasts.refetch()} /> : <EmptyState icon="bell" title={t.noAnnouncements} />}
        ListFooterComponent={<Card style={{ alignItems: 'center', gap: 10, marginTop: 12 }}><Text style={[s.body, { color: c.mutedForeground, textAlign: 'center' }]}>{t.signInForMore}</Text><Button title={t.signIn} icon="log-in" onPress={() => void login().catch(e => Alert.alert(errorMessage(e)))} testID="button-sign-in" /></Card>} />
    </View>
  );
  const all = list.data ?? [];
  const unread = all.filter(n => !n.read).length;
  const shown = all.filter(n => filter === 'unread' ? !n.read : filter === 'messages' ? n.type === 'message' || n.type === 'admin_message' : filter === 'new_users' ? n.type === 'new_user' : true);
  const head = (
    <View style={{ gap: 12, paddingBottom: 10 }}>
      {unread ? <Text style={[s.meta, { color: c.primary, fontFamily: fonts.sansSemi }]}>{unread} {t.unreadLabel}</Text> : null}
      <PushBanner />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        <Button small icon="mail" title={user?.isAdmin ? t.messageUser : t.sendMessage} onPress={() => setCompose('message')} testID="button-send-message" />
        {user?.isAdmin ? <Button small variant="outline" icon="radio" title={t.broadcastUpdate} onPress={() => setCompose('broadcast')} testID="button-broadcast" /> : null}
        <Button small variant="outline" icon="share-2" title={t.shareNote} onPress={() => setCompose('share')} testID="button-share-note" />
        {unread ? <Button small variant="ghost" icon="check-circle" title={t.markAllRead} loading={readAll.isPending} onPress={() => readAll.mutate()} testID="button-mark-all-read" /> : null}
      </ScrollView>
      <Segmented testID="notif-view" value={view} onChange={setView} options={[{ value: 'notifications', label: t.title }, { value: 'messages', label: t.messages }]} />
      {view === 'notifications' ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {(['all', 'unread', 'messages', 'new_users'] as const).filter(f => f !== 'new_users' || user?.isAdmin).map(f => <Chip key={f} label={f === 'all' ? t.all : f === 'unread' ? t.unread : f === 'messages' ? t.messages : t.newUsers} selected={filter === f} onPress={() => setFilter(f)} testID={`filter-${f}`} />)}
        </ScrollView>
      ) : <Inbox onCompose={() => setCompose('message')} />}
    </View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <Header back title={user?.isAdmin ? t.adminTitle : t.title} subtitle={user?.isAdmin ? t.adminSubtitle : t.subtitle} />
      <FlatList data={view === 'notifications' ? shown : []} keyExtractor={n => String(n.id)} ListHeaderComponent={head} contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 60 }} keyboardShouldPersistTaps="handled"
        refreshing={list.isRefetching} onRefresh={() => list.refetch()}
        renderItem={({ item }) => <NotifCard n={item} onRead={() => read.mutate(item.id)} onDelete={() => del.mutate(item.id)} />}
        ListEmptyComponent={view !== 'notifications' ? undefined : list.isLoading ? <SkeletonLines /> : list.isError ? <ErrorState message={errorMessage(list.error)} onRetry={() => list.refetch()} /> :
          <EmptyState icon="bell" title={filter === 'all' ? t.noNotifications : filter === 'unread' ? t.noUnread : filter === 'messages' ? t.noMessages : t.noNewUsers} />} />
      <Compose mode={compose} onClose={() => setCompose(null)} />
    </View>
  );
}
const s = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 12, padding: 12, gap: 6 },
  title: { fontFamily: fonts.sansSemi, fontSize: 14.5 },
  body: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 21 },
  meta: { fontFamily: fonts.sans, fontSize: 12 },
  label: { fontFamily: fonts.sansSemi, fontSize: 11, letterSpacing: 1, textTransform: 'uppercase' },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 10 },
  bubble: { maxWidth: '85%', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 8, gap: 2 },
  badge: { minWidth: 20, paddingHorizontal: 6, borderRadius: 10, alignItems: 'center' },
});
