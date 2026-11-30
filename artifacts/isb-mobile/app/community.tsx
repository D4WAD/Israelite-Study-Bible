import React, { useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/account-auth';
import { usePrefs } from '@/lib/prefs';
import { openReader } from '@/lib/nav';
import { errorMessage } from '@/lib/data';
import { useWeb } from '@/lib/study';
import { Avatar, PrivateMedia, RefPicker, timeAgo } from '@/components/kit';
import { Button, Card, Chip, EmptyState, ErrorState, Field, Header, IconButton, Segmented, Sheet, SkeletonLines, Tap } from '@/components/ui';

export interface Post { id: number; userId: string; type: string; title: string; content: string; bookId: number | null; bookName?: string | null; chapter: number | null; verse: number | null; createdAt: string; userName: string; userImage?: string | null; userIsAdmin?: boolean; likes?: number; liked?: boolean; commentCount?: number; mediaCreationId?: number | null; mediaKind?: string | null }
interface Comment { id: number; userId: string; content: string; createdAt: string; userName: string; userImage?: string | null; userIsAdmin?: boolean }

export function useFlag() {
  const { w } = useWeb();
  const reasons = Object.values(w.community2.flagReasons) as string[];
  const [target, setTarget] = useState<{ targetType: 'post' | 'comment'; targetId: number } | null>(null);
  const [reason, setReason] = useState(''); const [details, setDetails] = useState('');
  const m = useMutation({
    mutationFn: () => api('/api/flags', { method: 'POST', json: { ...target, reason, details: details.trim() || undefined } }),
    onSuccess: () => { Alert.alert(w.common.reportSubmitted, w.common.reportDesc); setTarget(null); setReason(''); setDetails(''); },
    onError: e => { const msg = errorMessage(e); Alert.alert(msg.includes('already reported') ? w.common.alreadyReported : w.community2.error, msg); setTarget(null); },
  });
  const sheet = (
    <Sheet visible={!!target} onClose={() => setTarget(null)} title={target?.targetType === 'comment' ? w.common.reportComment : w.common.reportPost} testID="flag-sheet">
      <View style={{ gap: 8 }}>
        <Text style={{ fontFamily: fonts.sans, color: '#7a6f63' }}>{w.community2.selectReason}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{reasons.map(r => <Chip key={r} label={r} selected={reason === r} onPress={() => setReason(r)} testID={`flag-reason-${r.slice(0, 10)}`} />)}</View>
        <Field value={details} onChangeText={setDetails} placeholder={w.community2.describeIssue} multiline testID="input-flag-details" style={{ minHeight: 80 }} />
        <Button title={w.common.submitReport} disabled={!reason} loading={m.isPending} onPress={() => m.mutate()} testID="button-submit-flag" />
      </View>
    </Sheet>
  );
  return { open: setTarget, sheet };
}

function Comments({ postId, onFlag }: { postId: number; onFlag: (t: { targetType: 'comment'; targetId: number }) => void }) {
  const c = useColors(); const qc = useQueryClient(); const { w } = useWeb(); const { user, ownerKey } = useAuth();
  const [text, setText] = useState('');
  const q = useQuery({ queryKey: ['community', ownerKey, 'comments', postId], queryFn: () => api<Comment[]>(`/api/community/posts/${postId}/comments`) });
  const inval = () => { void qc.invalidateQueries({ queryKey: ['community', ownerKey] }); };
  const add = useMutation({ mutationFn: () => api(`/api/community/posts/${postId}/comments`, { method: 'POST', json: { content: text } }), onSuccess: () => { setText(''); inval(); }, onError: () => Alert.alert(w.community.failedToComment) });
  const del = useMutation({ mutationFn: (id: number) => api(`/api/community/comments/${id}`, { method: 'DELETE' }), onSuccess: inval });
  return (
    <View style={{ gap: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.border, paddingTop: 10 }}>
      {q.isLoading ? <SkeletonLines count={2} /> : q.isError ? <ErrorState message={w.community2.failedComments} onRetry={() => q.refetch()} /> :
        !q.data?.length ? <Text style={[s.meta, { color: c.mutedForeground, textAlign: 'center' }]}>{w.community.noComments}</Text> :
        q.data.map(cm => (
          <View key={cm.id} style={{ flexDirection: 'row', gap: 8 }} testID={`comment-${cm.id}`}>
            <Avatar name={cm.userName} uri={cm.userImage} size={28} />
            <View style={{ flex: 1 }}>
              <Text style={[s.meta, { color: c.foreground, fontFamily: fonts.sansSemi }]}>{cm.userName}{cm.userIsAdmin ? ' ★' : ''} <Text style={{ color: c.mutedForeground, fontFamily: fonts.sans }}>{timeAgo(cm.createdAt, w)}</Text></Text>
              <Text style={[s.body, { color: c.foreground }]} selectable>{cm.content}</Text>
            </View>
            {user && user.id !== cm.userId ? <IconButton icon="flag" size={15} label={w.common.reportComment} onPress={() => onFlag({ targetType: 'comment', targetId: cm.id })} testID={`flag-comment-${cm.id}`} /> : null}
            {user && (user.id === cm.userId || user.isAdmin) ? <IconButton icon="trash-2" size={15} label={w.common.delete} onPress={() => del.mutate(cm.id)} testID={`button-delete-comment-${cm.id}`} /> : null}
          </View>
        ))}
      {user ? (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View style={{ flex: 1 }}><Field value={text} onChangeText={setText} placeholder={w.community.writeComment} testID={`input-comment-${postId}`} onSubmitEditing={() => text.trim() && add.mutate()} /></View>
          <IconButton icon="send" label={w.community.comment} onPress={() => text.trim() && add.mutate()} testID={`button-send-comment-${postId}`} />
        </View>
      ) : <Text style={[s.meta, { color: c.mutedForeground, textAlign: 'center' }]}>{w.common.signInToComment}</Text>}
    </View>
  );
}

export function PostCard({ post, onFlag }: { post: Post; onFlag: (t: { targetType: 'post' | 'comment'; targetId: number }) => void }) {
  const c = useColors(); const qc = useQueryClient(); const { w, lang } = useWeb(); const { user, ownerKey } = useAuth(); const { displayBookName } = usePrefs();
  const [open, setOpen] = useState(false);
  const [tr, setTr] = useState<{ translatedTitle: string; translatedContent: string } | null>(null);
  const [showTr, setShowTr] = useState(false);
  const inval = () => { void qc.invalidateQueries({ queryKey: ['community', ownerKey] }); };
  const like = useMutation({ mutationFn: () => api(`/api/community/posts/${post.id}/like`, { method: 'POST' }), onSuccess: inval });
  const del = useMutation({ mutationFn: () => api(`/api/community/posts/${post.id}`, { method: 'DELETE' }), onSuccess: () => { inval(); Alert.alert(w.common.postDeleted); } });
  const translate = useMutation({
    mutationFn: () => api<{ translatedTitle: string; translatedContent: string }>('/api/community/translate', { method: 'POST', json: { title: post.title, content: post.content, targetLanguage: lang === 'en' ? 'English' : 'Spanish' } }),
    onSuccess: d => { setTr(d); setShowTr(true); }, onError: () => Alert.alert(w.common.error),
  });
  const type = post.type === 'media' ? (lang === 'es' ? 'Estudio de Medios' : 'Media Studio') : post.type === 'scripture' ? w.community.scriptureReflection : post.type === 'discussion' ? w.community.discussion : w.community.studyNote;
  return (
    <Card style={{ gap: 10, marginBottom: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Avatar name={post.userName} uri={post.userImage} />
        <View style={{ flex: 1 }}>
          <Text style={[s.name, { color: c.foreground }]} numberOfLines={1}>{post.userName}{post.userIsAdmin ? <Text style={{ color: c.primary }}> ★</Text> : null}</Text>
          <Text style={[s.meta, { color: c.mutedForeground }]}>{type} · {timeAgo(post.createdAt, w)}</Text>
        </View>
        {user && user.id !== post.userId ? <IconButton icon="flag" size={16} label={w.common.reportPost} onPress={() => onFlag({ targetType: 'post', targetId: post.id })} testID={`flag-post-${post.id}`} /> : null}
        {user && (user.id === post.userId || user.isAdmin) ? <IconButton icon="trash-2" size={16} label={user.isAdmin && user.id !== post.userId ? w.admin.deleteAdmin : w.admin.delete}
          onPress={() => Alert.alert(w.common.delete, post.title, [{ text: w.common.cancel, style: 'cancel' }, { text: w.common.delete, style: 'destructive', onPress: () => del.mutate() }])} testID={`button-delete-post-${post.id}`} /> : null}
      </View>
      <Text style={[s.title, { color: c.foreground }]}>{showTr && tr ? tr.translatedTitle : post.title}</Text>
      {post.bookName ? <Tap haptic={false} disabled={!post.bookId || !post.chapter} onPress={() => openReader(post.bookId!, post.chapter!, post.verse)} testID={`text-post-reference-${post.id}`}><Text style={[s.meta, { color: c.primary, fontFamily: fonts.sansSemi }]}>{displayBookName(post.bookName)}{post.chapter ? ` ${post.chapter}` : ''}{post.verse ? `:${post.verse}` : ''}</Text></Tap> : null}
      {post.mediaCreationId ? <PrivateMedia path={`/api/community/posts/${post.id}/media`} kind={post.mediaKind ?? 'image'} label={post.title} /> : null}
      <Text style={[s.body, { color: c.foreground }]} selectable>{showTr && tr ? tr.translatedContent : post.content}</Text>
      {showTr ? <Text style={[s.meta, { color: c.mutedForeground, fontStyle: 'italic' }]}>{w.community2.translated}</Text> : null}
      <View style={{ flexDirection: 'row', gap: 4, alignItems: 'center' }}>
        <Tap onPress={() => user ? like.mutate() : Alert.alert(w.common.signInToLike)} testID={`button-like-post-${post.id}`} style={s.action} accessibilityLabel={w.community.like}>
          <Feather name="heart" size={16} color={post.liked ? c.destructive : c.mutedForeground} /><Text style={[s.meta, { color: post.liked ? c.destructive : c.mutedForeground }]}>{post.likes ?? 0}</Text>
        </Tap>
        <Tap onPress={() => setOpen(o => !o)} testID={`button-toggle-comments-${post.id}`} style={s.action} accessibilityLabel={w.community.comment}>
          <Feather name="message-circle" size={16} color={c.mutedForeground} /><Text style={[s.meta, { color: c.mutedForeground }]}>{post.commentCount ?? 0}</Text>
        </Tap>
        <Tap onPress={() => tr ? setShowTr(v => !v) : translate.mutate()} disabled={translate.isPending} testID={`button-translate-post-${post.id}`} style={s.action}>
          <Feather name="globe" size={16} color={c.mutedForeground} /><Text style={[s.meta, { color: c.mutedForeground }]}>{translate.isPending ? w.community2.translating : showTr ? w.community2.showOriginal : tr ? w.community2.showTranslation : w.community2.translate}</Text>
        </Tap>
      </View>
      {open ? <Comments postId={post.id} onFlag={onFlag} /> : null}
    </Card>
  );
}

function NewPost() {
  const c = useColors(); const qc = useQueryClient(); const { w } = useWeb(); const { ownerKey } = useAuth();
  const [type, setType] = useState<'note' | 'scripture' | 'discussion'>('note');
  const [title, setTitle] = useState(''); const [content, setContent] = useState('');
  const [ref, setRef] = useState<{ bookId?: number; chapter?: string; verse?: string }>({});
  const m = useMutation({
    mutationFn: () => api('/api/community/posts', { method: 'POST', json: { type, title, content, ...(ref.bookId ? { bookId: ref.bookId } : {}), ...(ref.chapter ? { chapter: Number(ref.chapter) } : {}), ...(ref.verse ? { verse: Number(ref.verse) } : {}) } }),
    onSuccess: () => { setTitle(''); setContent(''); setRef({}); void qc.invalidateQueries({ queryKey: ['community', ownerKey] }); Alert.alert(w.common.postShared); },
    onError: () => Alert.alert(w.community.failedToShare),
  });
  return (
    <Card style={{ gap: 10, marginBottom: 16 }}>
      <Text style={[s.title, { color: c.foreground }]}>{w.community.shareWithCommunity}</Text>
      <Segmented testID="post-type" value={type} onChange={setType} options={[{ value: 'note', label: w.community.studyNote }, { value: 'scripture', label: w.community.scriptureReflection }, { value: 'discussion', label: w.community.discussion }]} />
      <Field value={title} onChangeText={setTitle} placeholder={w.community.titlePlaceholder} testID="input-post-title" />
      <Field value={content} onChangeText={setContent} placeholder={w.community.shareThought} multiline testID="input-post-content" style={{ minHeight: 100, paddingTop: 10 }} />
      <RefPicker value={ref} onChange={setRef} />
      <Button title={w.community.post} icon="send" disabled={!title.trim() || !content.trim()} loading={m.isPending} onPress={() => m.mutate()} testID="button-submit-post" />
    </Card>
  );
}

export default function Community() {
  const c = useColors(); const { w } = useWeb(); const { user, ownerKey, login, isLoading } = useAuth();
  const flag = useFlag();
  const posts = useQuery({ queryKey: ['community', ownerKey, 'posts'], queryFn: () => api<Post[]>('/api/community/posts') });
  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <Header back title={w.community.title} subtitle={w.community.subtitle} />
      <FlatList data={posts.data ?? []} keyExtractor={p => String(p.id)} renderItem={({ item }) => <PostCard post={item} onFlag={flag.open} />}
        contentContainerStyle={{ padding: 16, paddingBottom: 60 }} keyboardShouldPersistTaps="handled" refreshing={posts.isRefetching} onRefresh={() => posts.refetch()}
        ListHeaderComponent={isLoading ? undefined : user ? <NewPost /> : (
          <Card style={{ alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <Feather name="log-in" size={26} color={c.primary} />
            <Text style={[s.body, { color: c.mutedForeground, textAlign: 'center' }]}>{w.common.signInToCommunity}</Text>
            <Button title={w.common.signIn} icon="log-in" onPress={() => void login().catch(e => Alert.alert(errorMessage(e)))} testID="button-login-community" />
          </Card>
        )}
        ListEmptyComponent={posts.isLoading ? <SkeletonLines count={8} /> : posts.isError ? <ErrorState message={errorMessage(posts.error)} onRetry={() => posts.refetch()} /> : <EmptyState icon="message-square" title={w.community.noSharedPosts} />} />
      {flag.sheet}
    </View>
  );
}
const s = StyleSheet.create({
  name: { fontFamily: fonts.sansSemi, fontSize: 14 },
  meta: { fontFamily: fonts.sans, fontSize: 12.5 },
  title: { fontFamily: fonts.serifSemi, fontSize: 17 },
  body: { fontFamily: fonts.sans, fontSize: 14.5, lineHeight: 22 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 8, minHeight: 36 },
});
