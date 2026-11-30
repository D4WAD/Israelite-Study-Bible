import React, { useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/account-auth';
import { sharePrivateFile } from '@/lib/native-files';
import { errorMessage } from '@/lib/data';
import { useWeb } from '@/lib/study';
import { PanelGate } from '@/components/PanelGate';
import { PrivateMedia } from '@/components/kit';
import { Button, Card, EmptyState, ErrorState, Field, Header, Segmented, SkeletonLines } from '@/components/ui';

interface Clip { id: number; sourceUrl: string; title: string; startSec: number; endSec: number; mode: string; status: string; error: string | null; createdAt: string }
const parseT = (v: string) => { const t = v.trim(); if (!t) return null; if (/^\d+$/.test(t)) return parseInt(t); const p = t.split(':').map(x => x.trim()); if (p.some(x => !/^\d+$/.test(x))) return null; const n = p.map(Number); return p.length === 2 ? n[0] * 60 + n[1] : p.length === 3 ? n[0] * 3600 + n[1] * 60 + n[2] : null; };
const fmtT = (s: number) => { const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return h ? `${h}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}` : `${m}:${String(x).padStart(2, '0')}`; };
export const statusTone = (status: string, es: boolean) => status === 'ready' ? { label: es ? 'Listo' : 'Ready', ok: 1 } : status === 'error' ? { label: 'Error', ok: -1 } : { label: es ? 'Procesando' : 'Processing', ok: 0 };

function Studio() {
  const c = useColors(); const qc = useQueryClient(); const { lang } = useWeb(); const es = lang === 'es'; const { ownerKey } = useAuth();
  const [url, setUrl] = useState(''); const [title, setTitle] = useState(''); const [start, setStart] = useState(''); const [end, setEnd] = useState('');
  const [mode, setMode] = useState<'manual' | 'ai'>('manual'); const [count, setCount] = useState('3');
  const key = ['clips', ownerKey];
  const clips = useQuery({ queryKey: key, queryFn: () => api<Clip[]>('/api/clips'), refetchInterval: q => q.state.data?.some(x => x.status === 'pending' || x.status === 'processing') ? 4000 : false });
  const create = useMutation({
    mutationFn: (body: object) => api('/api/clips', { method: 'POST', json: body }),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: key }); Alert.alert(es ? 'Procesando' : 'Processing', es ? 'Tu clip se está generando. Aparecerá abajo cuando esté listo.' : 'Your clip is being generated. It will appear below when ready.'); setTitle(''); setStart(''); setEnd(''); },
    onError: e => Alert.alert('Error', errorMessage(e).replace(/^\d+:\s*/, '')),
  });
  const del = useMutation({ mutationFn: (id: number) => api(`/api/clips/${id}`, { method: 'DELETE' }), onSuccess: () => qc.invalidateQueries({ queryKey: key }) });
  const submit = () => {
    if (!url.trim()) return Alert.alert('Error', es ? 'Ingresa un enlace de video.' : 'Please enter a video link.');
    if (mode === 'manual') {
      const a = parseT(start), b = parseT(end);
      if (a === null || b === null || b <= a) return Alert.alert('Error', es ? 'Ingresa tiempos válidos de inicio y fin (por ejemplo 1:30 y 2:45).' : 'Enter valid start and end times (for example 1:30 and 2:45).');
      create.mutate({ sourceUrl: url.trim(), mode: 'manual', title: title.trim(), startSec: a, endSec: b });
    } else create.mutate({ sourceUrl: url.trim(), mode: 'ai', title: title.trim(), count: Math.min(5, Math.max(1, parseInt(count) || 3)) });
  };
  const head = (
    <View style={{ gap: 14, paddingBottom: 12 }}>
      <Text style={[s.lead, { color: c.mutedForeground }]}>{es ? 'Pega un enlace de YouTube o un archivo de video y crea clips.' : 'Paste a YouTube link or a direct video file URL and create clips.'}</Text>
      <Card style={{ gap: 10 }}>
        <Text style={[s.h, { color: c.foreground }]}>{es ? 'Nuevo clip' : 'New clip'}</Text>
        <Text style={[s.label, { color: c.mutedForeground }]}>{es ? 'Enlace del video' : 'Video link'}</Text>
        <Field value={url} onChangeText={setUrl} placeholder="https://www.youtube.com/watch?v=..." autoCapitalize="none" keyboardType="url" testID="input-video-url" />
        <Text style={[s.label, { color: c.mutedForeground }]}>{es ? 'Título (opcional)' : 'Title (optional)'}</Text>
        <Field value={title} onChangeText={setTitle} maxLength={120} testID="input-clip-title" />
        <Segmented testID="clip-mode" value={mode} onChange={setMode} options={[{ value: 'manual', label: es ? 'Recorte manual' : 'Manual trim' }, { value: 'ai', label: es ? 'Momentos con IA' : 'AI highlights' }]} />
        {mode === 'manual' ? (
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <View style={{ flex: 1, gap: 4 }}><Text style={[s.label, { color: c.mutedForeground }]}>{es ? 'Inicio' : 'Start'}</Text><Field value={start} onChangeText={setStart} placeholder="1:30" keyboardType="numbers-and-punctuation" testID="input-start-time" /></View>
            <View style={{ flex: 1, gap: 4 }}><Text style={[s.label, { color: c.mutedForeground }]}>{es ? 'Fin' : 'End'}</Text><Field value={end} onChangeText={setEnd} placeholder="2:45" keyboardType="numbers-and-punctuation" testID="input-end-time" /></View>
          </View>
        ) : (
          <View style={{ gap: 4 }}><Text style={[s.label, { color: c.mutedForeground }]}>{es ? 'Número de clips (1-5)' : 'Number of clips (1-5)'}</Text><Field value={count} onChangeText={t => setCount(t.replace(/\D/g, ''))} keyboardType="number-pad" maxLength={1} testID="input-ai-count" /></View>
        )}
        <Button title={mode === 'ai' ? (es ? 'Encontrar momentos' : 'Find highlights') : (es ? 'Crear clip' : 'Create clip')} icon="scissors" loading={create.isPending} onPress={submit} testID="button-create-clip" />
      </Card>
      <Text style={[s.h, { color: c.foreground }]}>{es ? 'Mis clips' : 'My clips'}</Text>
    </View>
  );
  return (
    <FlatList data={clips.data ?? []} keyExtractor={x => String(x.id)} ListHeaderComponent={head} contentContainerStyle={{ padding: 16, paddingBottom: 60 }} keyboardShouldPersistTaps="handled"
      ListEmptyComponent={clips.isLoading ? <SkeletonLines /> : clips.isError ? <ErrorState message={errorMessage(clips.error)} onRetry={() => clips.refetch()} /> : <EmptyState icon="film" title={es ? 'Aún no tienes clips.' : 'You have no clips yet.'} />}
      renderItem={({ item }) => { const st = statusTone(item.status, es); return (
        <Card style={{ gap: 8, marginBottom: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={[s.h, { color: c.foreground, flex: 1, fontSize: 15.5 }]} numberOfLines={2}>{item.title || (item.mode === 'ai' ? (es ? 'Momento IA' : 'AI highlight') : 'Clip')}</Text>
            <Text testID={`status-clip-${item.id}`} style={[s.badge, { color: st.ok > 0 ? c.primary : st.ok < 0 ? c.destructive : c.mutedForeground, borderColor: st.ok > 0 ? c.primary : st.ok < 0 ? c.destructive : c.border }]}>{st.label}</Text>
          </View>
          <Text style={[s.meta, { color: c.mutedForeground }]} numberOfLines={1}>{fmtT(item.startSec)} – {fmtT(item.endSec)} · {item.sourceUrl}</Text>
          {item.status === 'error' && item.error ? <Text style={[s.meta, { color: c.destructive }]}>{item.error}</Text> : null}
          {item.status === 'ready' ? <PrivateMedia path={`/api/clips/${item.id}/file`} kind="video" label={item.title} /> : null}
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {item.status === 'ready' ? <Button small variant="outline" icon="download" title={es ? 'Descargar' : 'Download'} onPress={() => void sharePrivateFile(`/api/clips/${item.id}/file`).catch(e => Alert.alert('Error', errorMessage(e)))} testID={`download-clip-${item.id}`} /> : null}
            <Button small variant="ghost" icon="trash-2" title={es ? 'Eliminar' : 'Delete'} onPress={() => Alert.alert(es ? '¿Eliminar este clip?' : 'Delete this clip?', undefined, [{ text: es ? 'Cancelar' : 'Cancel', style: 'cancel' }, { text: es ? 'Eliminar' : 'Delete', style: 'destructive', onPress: () => del.mutate(item.id) }])} testID={`delete-clip-${item.id}`} />
          </View>
        </Card>
      ); }} />
  );
}
export default function ClipStudio() {
  const c = useColors(); const { lang } = useWeb(); const es = lang === 'es';
  return <View style={{ flex: 1, backgroundColor: c.background }}><Header back title={es ? 'Estudio de Clips' : 'Clip Studio'} /><PanelGate panel="clip-studio" es={es} label={es ? 'El Estudio de Clips' : 'Clip Studio'}><Studio /></PanelGate></View>;
}
export const s = StyleSheet.create({
  lead: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 21 },
  h: { fontFamily: fonts.serifSemi, fontSize: 17 },
  label: { fontFamily: fonts.sansSemi, fontSize: 12 },
  meta: { fontFamily: fonts.sans, fontSize: 12.5 },
  badge: { fontFamily: fonts.sansSemi, fontSize: 11, borderWidth: 1, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2, overflow: 'hidden' },
});
