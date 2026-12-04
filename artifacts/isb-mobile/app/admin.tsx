import React, { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { api } from '@/lib/api';
import { setUserTimeout, type UserTimeoutInput } from '@workspace/api-client-react';
import { useAuth, type NativeUser } from '@/lib/account-auth';
import { errorMessage } from '@/lib/data';
import { useWeb } from '@/lib/study';
import { PREMIUM_PANEL_OPTIONS } from '@/lib/panels';
import { Avatar } from '@/components/kit';
import { Button, Card, Chip, EmptyState, ErrorState, Header, SearchField, Sheet, SkeletonLines } from '@/components/ui';

interface Analytics { panelStats: { panel_id: string; views: number }[]; totalViews: number; uniqueUsers: number; dailyViews: { date: string; views: number }[]; countryStats: { country: string; views: number; unique_users: number }[]; regionStats: { country: string; region: string; views: number; unique_users: number }[] }
interface Flag { id: number; targetType: 'post' | 'comment'; targetId: number; reason: string; details: string | null; status: string; createdAt: string; reporterName: string; reporterImage: string | null; targetContent: string | null; targetUserName: string | null }
type U = NativeUser & { lastSeenAt?: string | null; timeoutUntil?: string | null };
const PANEL_LABELS: Record<string, string> = { read: 'Bible Reader', 'bible-ai': 'Bible AI', search: 'Search', strongs: "Strong's Concordance", dictionary: 'Bible Dictionary', crudens: "Cruden's Concordance", kings: 'Kings & Rulers', prophets: 'Prophets', maps: 'Maps', feasts: 'Feasts & Holy Days', laws: 'Laws', lashawan: 'Lashawan Qadash', translator: 'Name Translator', yahawashi: 'Yahawashi', 'clean-check': 'Clean or Unclean', music: 'Truth Muzic Radio', community: 'Community', bookmarks: 'Bookmarks', notifications: 'Notifications', customize: 'Settings', admin: 'Admin Panel' };

function Bars({ items }: { items: { label: string; value: number }[] }) {
  const c = useColors(); const max = Math.max(1, ...items.map(i => i.value));
  return <View style={{ gap: 6 }}>{items.map(i => (
    <View key={i.label} style={{ gap: 2 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={[s.meta, { color: c.foreground }]} numberOfLines={1}>{i.label}</Text><Text style={[s.meta, { color: c.mutedForeground }]}>{i.value.toLocaleString()}</Text></View>
      <View style={{ height: 6, borderRadius: 3, backgroundColor: c.muted }}><View style={{ height: 6, borderRadius: 3, backgroundColor: c.primary, width: `${(i.value / max) * 100}%` }} /></View>
    </View>
  ))}</View>;
}

function AnalyticsPanel() {
  const c = useColors(); const { w } = useWeb(); const a = w.admin; const { ownerKey } = useAuth();
  const q = useQuery({ queryKey: ['admin', ownerKey, 'analytics'], queryFn: () => api<Analytics>('/api/admin/analytics') });
  if (q.isLoading) return <SkeletonLines count={10} />;
  if (q.isError) return <ErrorState message={errorMessage(q.error)} onRetry={() => q.refetch()} />;
  const d = q.data!;
  if (!d.totalViews) return <EmptyState icon="bar-chart-2" title={a.noAnalytics} body={a.noPageViews} />;
  const stat = (label: string, v: number) => <Card style={{ flex: 1, gap: 2 }}><Text style={[s.big, { color: c.foreground }]}>{v.toLocaleString()}</Text><Text style={[s.meta, { color: c.mutedForeground }]}>{label}</Text></Card>;
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', gap: 8 }}>{stat(a.totalViews, d.totalViews)}{stat(a.uniqueUsers, d.uniqueUsers)}{stat(a.countries, d.countryStats.length)}</View>
      <Card style={{ gap: 10 }}><Text style={[s.h, { color: c.foreground }]}>{a.panelUsage}</Text><Bars items={d.panelStats.map(p => ({ label: PANEL_LABELS[p.panel_id] ?? p.panel_id, value: Number(p.views) }))} /></Card>
      <Card style={{ gap: 10 }}><Text style={[s.h, { color: c.foreground }]}>{a.dailyUsage}</Text><Bars items={d.dailyViews.slice(-30).map(x => ({ label: new Date(x.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }), value: Number(x.views) }))} /></Card>
      <Card style={{ gap: 10 }}><Text style={[s.h, { color: c.foreground }]}>{a.usersByCountry}</Text>{d.countryStats.length ? <Bars items={d.countryStats.map(x => ({ label: `${x.country} · ${x.unique_users} ${a.users2}`, value: Number(x.views) }))} /> : <Text style={[s.meta, { color: c.mutedForeground }]}>{a.noGeoData}</Text>}</Card>
      <Card style={{ gap: 10 }}><Text style={[s.h, { color: c.foreground }]}>{a.usersByRegion}</Text>{d.regionStats.length ? <Bars items={d.regionStats.slice(0, 25).map(x => ({ label: `${x.region}, ${x.country}`, value: Number(x.views) }))} /> : <Text style={[s.meta, { color: c.mutedForeground }]}>{a.noGeoData}</Text>}</Card>
    </View>
  );
}

function UsersPanel() {
  const c = useColors(); const qc = useQueryClient(); const { w } = useWeb(); const a = w.admin; const { user, ownerKey } = useAuth();
  const [q, setQ] = useState(''); const [profile, setProfile] = useState<U | null>(null);
  const key = ['admin', ownerKey, 'users'];
  const users = useQuery({ queryKey: key, queryFn: () => api<U[]>('/api/admin/users'), refetchInterval: 30000, staleTime: 0 });
  const timeout = useMutation({
    mutationFn: ({ id, durationMinutes }: { id: string; durationMinutes: UserTimeoutInput['durationMinutes'] }) => setUserTimeout(id, { durationMinutes }),
    onSuccess: result => { setProfile(p => p && { ...p, timeoutUntil: result.timeoutUntil }); void qc.invalidateQueries({ queryKey: key }); },
    onError: e => Alert.alert('Could not update timeout', errorMessage(e)),
  });
  const premium = useMutation({ mutationFn: (u: U) => api(`/api/admin/users/${u.id}/premium`, { method: 'PATCH', json: { isPremium: !u.isPremium } }), onSuccess: () => qc.invalidateQueries({ queryKey: key }), onError: () => Alert.alert(a.failedUpdate) });
  const del = useMutation({ mutationFn: (u: U) => api(`/api/admin/users/${u.id}`, { method: 'DELETE' }), onSuccess: () => { setProfile(null); void qc.invalidateQueries({ queryKey: key }); }, onError: () => Alert.alert(a.failedDelete) });
  const name = (u: U) => [u.firstName, u.lastName].filter(Boolean).join(' ') || u.email || a.unknownUser;
  const list = useMemo(() => (users.data ?? []).filter(u => !q || name(u).toLowerCase().includes(q.toLowerCase()) || (u.email ?? '').toLowerCase().includes(q.toLowerCase())), [users.data, q]); // eslint-disable-line react-hooks/exhaustive-deps
  if (users.isLoading) return <SkeletonLines count={10} />;
  if (users.isError) return <ErrorState message={errorMessage(users.error)} onRetry={() => users.refetch()} />;
  const all = users.data ?? [];
  const groups: [string, U[]][] = [[a.administrators, list.filter(u => u.isAdmin)], [a.premiumUsers, list.filter(u => !u.isAdmin && u.isPremium)], [a.regularUsers, list.filter(u => !u.isAdmin && !u.isPremium)]];
  const row = (u: U) => (
    <View key={u.id} style={[s.row, { borderColor: c.border }]} testID={`row-user-${u.id}`}>
      <View style={{ flex: 1, flexDirection: 'row', gap: 10, alignItems: 'center' }}>
        <Avatar name={name(u)} uri={u.profileImageUrl} />
        <View style={{ flex: 1 }}><Text style={[s.name, { color: c.foreground }]} onPress={() => setProfile(u)}>{name(u)}{u.id === user?.id ? ' (you)' : ''}</Text><Text style={[s.meta, { color: c.mutedForeground }]}>{u.email ?? a.noEmail}</Text>
          {u.timeoutUntil && Date.parse(u.timeoutUntil) > Date.now() ? <Text style={[s.meta, { color: c.foreground }]}>Timeout until {new Date(u.timeoutUntil).toLocaleString()}</Text> : null}
          <Button small variant="ghost" title="Manage user" onPress={() => setProfile(u)} testID={`manage-user-${u.id}`} />
        </View>
      </View>
      {!u.isAdmin ? <Button small variant={u.isPremium ? 'outline' : 'primary'} title={premium.isPending && premium.variables?.id === u.id ? (u.isPremium ? a.removing : a.adding) : u.isPremium ? a.removePremium : a.makePremium} onPress={() => premium.mutate(u)} testID={`button-toggle-premium-${u.id}`} /> : null}
    </View>
  );
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Card style={{ flex: 1 }}><Text style={[s.big, { color: c.foreground }]}>{all.length}</Text><Text style={[s.meta, { color: c.mutedForeground }]}>{a.totalUsers}</Text></Card>
        <Card style={{ flex: 1 }}><Text style={[s.big, { color: c.foreground }]}>{all.filter(u => u.isPremium).length}</Text><Text style={[s.meta, { color: c.mutedForeground }]}>{a.premium}</Text></Card>
      </View>
      <SearchField value={q} onChangeText={setQ} placeholder={a.searchUsers} testID="input-admin-user-search" />
      {!list.length ? <EmptyState icon="users" title={q ? a.noUsersMatch : a.noUsersFound} /> : groups.filter(g => g[1].length).map(([label, us]) => (
        <View key={label} style={{ gap: 4 }}><Text style={[s.label, { color: c.mutedForeground }]}>{label} ({us.length})</Text><Card style={{ paddingVertical: 0 }}>{us.map(row)}</Card></View>
      ))}
      <Sheet visible={!!profile} onClose={() => setProfile(null)} title={profile ? name(profile) : ''} testID="user-profile">
        {profile ? (
          <View style={{ gap: 10, alignItems: 'center' }}>
            <Avatar name={name(profile)} uri={profile.profileImageUrl} size={72} />
            <Text style={[s.meta, { color: c.mutedForeground }]}>{profile.email ?? a.noEmail}</Text>
            <Text style={[s.meta, { color: c.foreground }]}>{profile.isAdmin ? a.admin : profile.isPremium ? a.premium : a.userCapital}{profile.billingStatus ? ` · ${profile.billingStatus}` : ''}</Text>
            <Text style={[s.meta, { color: c.mutedForeground }]}>Joined {new Date(profile.createdAt).toLocaleDateString()}</Text>
            {!profile.isAdmin && profile.id !== user?.id ? <View style={{ gap: 8, alignSelf: 'stretch' }}>
              <Text style={[s.meta, { color: c.foreground }]}>{profile.timeoutUntil && Date.parse(profile.timeoutUntil) > Date.now() ? `Timeout until ${new Date(profile.timeoutUntil).toLocaleString()}` : 'No active timeout'}</Text>
              <Text style={[s.meta, { color: c.mutedForeground }]}>Timeout blocks signed-in access. Public reading remains available.</Text>
              {([{ label: '1 hour', minutes: 60 }, { label: '24 hours', minutes: 1440 }, { label: '7 days', minutes: 10080 }, { label: '30 days', minutes: 43200 }, { label: 'Remove timeout', minutes: 0 }] as const).map(option =>
                <Button key={option.minutes} small variant="outline" title={option.label} disabled={timeout.isPending} testID={`timeout-${option.minutes}`}
                  onPress={() => { const target = profile; Alert.alert(option.label, `${name(target)}: ${option.minutes ? 'Block signed-in access for this duration?' : 'Restore signed-in access?'}`, [
                    { text: a.cancel, style: 'cancel' }, { text: a.confirm, onPress: () => timeout.mutate({ id: target.id, durationMinutes: option.minutes }) },
                  ]); }} />)}
            </View> : null}
            {!profile.isAdmin ? <Button title={profile.isPremium ? a.removePremium : a.makePremium} onPress={() => premium.mutate(profile, { onSuccess: () => setProfile(p => p && { ...p, isPremium: !p.isPremium }) })} testID="profile-toggle-premium" style={{ alignSelf: 'stretch' }} /> : null}
            {profile.id !== user?.id && !profile.isAdmin ? <Button variant="ghost" icon="trash-2" title={del.isPending ? a.deleting : a.delete} testID="profile-delete-user" style={{ alignSelf: 'stretch' }}
              onPress={() => { const target = profile; Alert.alert('Permanently delete account?', `Delete ${name(target)} and their private app data, posts and media. This cannot be undone. Store subscriptions are not cancelled. Their independent Apple or Google account is not deleted.`, [{ text: a.cancel, style: 'cancel' }, { text: a.delete, style: 'destructive', onPress: () => del.mutate(target) }]); }} /> : null}
          </View>
        ) : null}
      </Sheet>
    </View>
  );
}

function FlagsPanel() {
  const c = useColors(); const qc = useQueryClient(); const { w } = useWeb(); const a = w.admin; const { ownerKey } = useAuth();
  const [filter, setFilter] = useState<'pending' | 'all'>('pending');
  const q = useQuery({ queryKey: ['admin', ownerKey, 'flags', filter], queryFn: () => api<Flag[]>(`/api/admin/flags${filter === 'pending' ? '?status=pending' : ''}`) });
  const resolve = useMutation({
    mutationFn: ({ id, action }: { id: number; action: 'dismissed' | 'removed' }) => api(`/api/admin/flags/${id}`, { method: 'PATCH', json: { action } }),
    onSuccess: (_, v) => { void qc.invalidateQueries({ queryKey: ['admin', ownerKey] }); void qc.invalidateQueries({ queryKey: ['community', ownerKey] }); Alert.alert(v.action === 'removed' ? a.contentRemoved : a.reportDismissed); },
    onError: e => Alert.alert(a.failed, errorMessage(e)),
  });
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', gap: 6 }}><Chip label={a.pending} selected={filter === 'pending'} onPress={() => setFilter('pending')} testID="flags-pending" /><Chip label={a.allReports} selected={filter === 'all'} onPress={() => setFilter('all')} testID="flags-all" /></View>
      {q.isLoading ? <SkeletonLines /> : q.isError ? <ErrorState message={errorMessage(q.error)} onRetry={() => q.refetch()} /> : !q.data?.length ? <EmptyState icon="shield" title={filter === 'pending' ? a.noPending : a.noReports} /> : q.data.map(f => (
        <Card key={f.id} style={{ gap: 6, borderColor: f.status === 'pending' ? c.primary : c.border }}>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }} testID={`flag-card-${f.id}`}>
            <Avatar name={f.reporterName} uri={f.reporterImage} size={24} />
            <Text style={[s.meta, { color: c.foreground, flex: 1 }]}>{f.reporterName} {a.reported} <Text style={{ fontFamily: fonts.sansSemi }}>{f.targetType === 'post' ? a.post : a.comment}</Text></Text>
            {f.status !== 'pending' ? <Text style={[s.meta, { color: f.status === 'removed' ? c.destructive : c.primary }]}>{f.status === 'removed' ? a.removeContent : a.dismiss}</Text> : null}
          </View>
          <Text style={[s.meta, { color: c.mutedForeground }]}>{new Date(f.createdAt).toLocaleDateString()} · {f.reason}</Text>
          {f.details ? <Text style={[s.meta, { color: c.mutedForeground, fontStyle: 'italic' }]}>"{f.details}"</Text> : null}
          {f.targetContent ? <View style={{ backgroundColor: c.muted, borderRadius: 8, padding: 8 }}><Text style={[s.meta, { color: c.mutedForeground }]}>{f.targetType === 'post' ? a.post : a.comment} {a.by} {f.targetUserName || a.unknown}:</Text><Text numberOfLines={4} style={[s.meta, { color: c.foreground }]}>{f.targetContent}</Text></View>
            : f.status === 'pending' ? <Text style={[s.meta, { color: c.mutedForeground }]}>{a.contentDeleted}</Text> : null}
          {f.status === 'pending' ? (
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Button small variant="outline" icon="check" title={a.dismiss} onPress={() => resolve.mutate({ id: f.id, action: 'dismissed' })} testID={`button-dismiss-${f.id}`} />
              <Button small variant="ghost" icon="trash-2" title={a.removeContent} onPress={() => Alert.alert(a.confirm, a.removeContent, [{ text: a.cancel, style: 'cancel' }, { text: a.removeContent, style: 'destructive', onPress: () => resolve.mutate({ id: f.id, action: 'removed' }) }])} testID={`button-remove-${f.id}`} />
            </View>
          ) : null}
        </Card>
      ))}
    </View>
  );
}

function PanelsPanel() {
  const c = useColors(); const qc = useQueryClient(); const { lang } = useWeb(); const es = lang === 'es';
  const q = useQuery({ queryKey: ['premium-panels'], queryFn: () => api<{ panelIds: string[] }>('/api/premium-panels') });
  const [sel, setSel] = useState<Set<string>>(new Set());
  useEffect(() => { if (q.data) setSel(new Set(q.data.panelIds)); }, [q.data]);
  const save = useMutation({
    mutationFn: () => api<{ panelIds: string[] }>('/api/admin/premium-panels', { method: 'PUT', json: { panelIds: [...sel] } }),
    onSuccess: r => { qc.setQueryData(['premium-panels'], r); Alert.alert(es ? 'Acceso guardado' : 'Access saved', es ? 'Los permisos de los paneles se actualizaron.' : 'Panel access permissions have been updated.'); },
    onError: e => Alert.alert(es ? 'No se pudo guardar' : 'Could not save', errorMessage(e)),
  });
  if (q.isLoading) return <SkeletonLines count={10} />;
  if (q.isError) return <ErrorState message={errorMessage(q.error)} onRetry={() => q.refetch()} />;
  return (
    <View style={{ gap: 10 }}>
      <Text style={[s.meta, { color: c.mutedForeground }]}>{es ? 'Los paneles marcados requieren Premium. Los administradores y usuarios premium siempre tienen acceso.' : 'Checked panels require Premium. Admins and premium users always have access.'}</Text>
      <Card style={{ paddingVertical: 0 }}>{PREMIUM_PANEL_OPTIONS.map(p => (
        <View key={p.id} style={[s.row, { borderColor: c.border }]}>
          <Text style={[s.name, { color: c.foreground, flex: 1 }]}>{es ? p.titleEs : p.title}</Text>
          <Switch value={sel.has(p.id)} onValueChange={() => setSel(x => { const n = new Set(x); if (n.has(p.id)) n.delete(p.id); else n.add(p.id); return n; })} trackColor={{ true: c.primary }} testID={`switch-panel-${p.id}`} />
        </View>
      ))}</Card>
      <Button title={es ? 'Guardar acceso' : 'Save access'} icon="save" loading={save.isPending} onPress={() => save.mutate()} testID="button-save-panels" />
    </View>
  );
}

export default function Admin() {
  const c = useColors(); const { w, lang } = useWeb(); const a = w.admin; const { user, isLoading, ownerKey } = useAuth();
  const [tab, setTab] = useState<'analytics' | 'users' | 'moderation' | 'panels'>('analytics');
  const count = useQuery({ queryKey: ['admin', ownerKey, 'flag-count'], queryFn: () => api<{ count: number }>('/api/admin/flags/count'), enabled: !!user?.isAdmin, refetchInterval: 30_000 });
  if (isLoading) return <View style={{ flex: 1, backgroundColor: c.background }}><Header back title={a.title} /><View style={{ padding: 16 }}><SkeletonLines /></View></View>;
  if (!user?.isAdmin) return <View style={{ flex: 1, backgroundColor: c.background }}><Header back title={a.title} /><EmptyState icon="lock" title={a.accessDenied} body={a.adminOnly} action={<Button title={a.goHome} onPress={() => router.navigate('/')} testID="admin-go-home" />} /></View>;
  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <Header back title={a.title} subtitle={a.subtitle} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 60, gap: 14 }} keyboardShouldPersistTaps="handled">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          <Chip label={a.analytics} selected={tab === 'analytics'} onPress={() => setTab('analytics')} testID="tab-analytics" />
          <Chip label={a.users} selected={tab === 'users'} onPress={() => setTab('users')} testID="tab-users" />
          <Chip label={`${a.moderation}${count.data?.count ? ` (${count.data.count})` : ''}`} selected={tab === 'moderation'} onPress={() => setTab('moderation')} testID="tab-moderation" />
          <Chip label={lang === 'es' ? 'Paneles Premium' : 'Premium panels'} selected={tab === 'panels'} onPress={() => setTab('panels')} testID="tab-premium-panels" />
        </ScrollView>
        {tab === 'analytics' ? <AnalyticsPanel /> : tab === 'users' ? <UsersPanel /> : tab === 'moderation' ? <FlagsPanel /> : <PanelsPanel />}
      </ScrollView>
    </View>
  );
}
const s = StyleSheet.create({
  h: { fontFamily: fonts.serifSemi, fontSize: 16.5 },
  big: { fontFamily: fonts.serifSemi, fontSize: 22 },
  name: { fontFamily: fonts.sansSemi, fontSize: 14 },
  meta: { fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 18 },
  label: { fontFamily: fonts.sansSemi, fontSize: 11, letterSpacing: 1, textTransform: 'uppercase' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth },
});
