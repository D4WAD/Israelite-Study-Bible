import React, { useState } from 'react';
import { Alert, FlatList, Switch, Text, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { useColors } from '@/hooks/useColors';
import { api, authenticatedFetch } from '@/lib/api';
import { useAuth } from '@/lib/account-auth';
import { appendNativeUpload, sharePrivateFile } from '@/lib/native-files';
import { errorMessage } from '@/lib/data';
import { useWeb } from '@/lib/study';
import { PanelGate } from '@/components/PanelGate';
import { PrivateMedia } from '@/components/kit';
import { Button, Card, EmptyState, ErrorState, Field, Header, IconButton, Segmented, SkeletonLines } from '@/components/ui';
import { s, statusTone } from './clip-studio';

interface Creation { id: number; kind: string; prompt: string; title: string; status: string; error: string | null; createdAt: string }

function Studio() {
  const c = useColors(); const qc = useQueryClient(); const { lang } = useWeb(); const es = lang === 'es'; const { ownerKey } = useAuth();
  const [kind, setKind] = useState<'image' | 'video'>('image'); const [prompt, setPrompt] = useState(''); const [title, setTitle] = useState('');
  const [scenes, setScenes] = useState('4'); const [narrate, setNarrate] = useState(false); const [music, setMusic] = useState(false);
  const [files, setFiles] = useState<ImagePicker.ImagePickerAsset[]>([]);
  const key = ['media', ownerKey];
  const list = useQuery({ queryKey: key, queryFn: () => api<Creation[]>('/api/media'), refetchInterval: q => q.state.data?.some(x => x.status === 'pending' || x.status === 'processing') ? 5000 : false });
  const pick = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return Alert.alert(es ? 'Permiso denegado' : 'Permission denied', es ? 'Permite el acceso a Fotos en Ajustes para subir archivos.' : 'Allow Photos access in Settings to upload files.');
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: kind === 'image' ? ['images'] : ['images', 'videos'], allowsMultipleSelection: true, selectionLimit: 4, quality: 0.9 });
    if (!r.canceled) setFiles(r.assets.slice(0, 4));
  };
  const create = useMutation({
    mutationFn: async () => {
      const form = new FormData();
      form.append('kind', kind); form.append('prompt', prompt.trim()); form.append('title', title.trim());
      if (kind === 'video') { form.append('sceneCount', scenes || '4'); form.append('narrate', String(narrate)); form.append('music', String(music)); }
      for (const a of files) await appendNativeUpload(form, 'files', a);
      const res = await authenticatedFetch('/api/media', { method: 'POST', body: form });
      if (!res.ok) { const b = await res.json().catch(() => null) as { message?: string } | null; throw new Error(b?.message || String(res.status)); }
      return res.json();
    },
    onSuccess: () => { void qc.invalidateQueries({ queryKey: key }); Alert.alert(es ? 'Procesando' : 'Processing', es ? 'Tu creación se está generando. Aparecerá abajo cuando esté lista.' : 'Your creation is being generated. It will appear below when ready.'); setPrompt(''); setTitle(''); setNarrate(false); setMusic(false); setFiles([]); },
    onError: e => Alert.alert('Error', errorMessage(e).replace(/^\d+:\s*/, '')),
  });
  const del = useMutation({ mutationFn: (id: number) => api(`/api/media/${id}`, { method: 'DELETE' }), onSuccess: () => { void qc.invalidateQueries({ queryKey: key }); void qc.invalidateQueries({ queryKey: ['community', ownerKey] }); } });
  const share = useMutation({ mutationFn: (id: number) => api(`/api/media/${id}/share`, { method: 'POST' }), onSuccess: () => { void qc.invalidateQueries({ queryKey: ['community', ownerKey] }); Alert.alert(es ? 'Compartido con la comunidad' : 'Shared to Community'); }, onError: e => Alert.alert(es ? 'No se pudo compartir' : 'Could not share', errorMessage(e).replace(/^\d+:\s*/, '')) });
  const head = (
    <View style={{ gap: 14, paddingBottom: 12 }}>
      <Card style={{ gap: 10 }}>
        <Segmented testID="media-kind" value={kind} onChange={v => { setKind(v); setFiles([]); }} options={[{ value: 'image', label: es ? 'Imagen' : 'Picture' }, { value: 'video', label: 'Video' }]} />
        <Text style={[s.label, { color: c.mutedForeground }]}>{es ? 'Descripción' : 'Description'}</Text>
        <Field value={prompt} onChangeText={setPrompt} maxLength={2000} multiline style={{ minHeight: 100, paddingTop: 10 }} testID="input-media-prompt" />
        <Text style={[s.label, { color: c.mutedForeground }]}>{es ? 'Título (opcional)' : 'Title (optional)'}</Text>
        <Field value={title} onChangeText={setTitle} maxLength={120} testID="input-media-title" />
        {kind === 'video' ? <>
          <Text style={[s.label, { color: c.mutedForeground }]}>{es ? 'Escenas generadas por IA (1-6)' : 'AI-generated scenes (1-6)'}</Text>
          <Field value={scenes} onChangeText={t => setScenes(t.replace(/[^1-6]/g, '').slice(0, 1))} keyboardType="number-pad" testID="input-scene-count" />
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}><Text style={[s.meta, { color: c.foreground }]}>{es ? 'Narrar este video' : 'Narrate this video'}</Text><Switch value={narrate} onValueChange={setNarrate} testID="switch-narrate" trackColor={{ true: c.primary }} /></View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}><Text style={[s.meta, { color: c.foreground }]}>{es ? 'Añadir música de fondo' : 'Add background music'}</Text><Switch value={music} onValueChange={setMusic} testID="switch-music" trackColor={{ true: c.primary }} /></View>
        </> : null}
        <Text style={[s.label, { color: c.mutedForeground }]}>{kind === 'image' ? (es ? 'Fotos de entrada (opcional)' : 'Input pictures (optional)') : (es ? 'Fotos y videos de entrada (opcional)' : 'Input pictures & videos (optional)')}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          {files.map((f, i) => (
            <View key={f.uri}>
              {f.type === 'video' ? <View style={{ width: 64, height: 64, borderRadius: 8, backgroundColor: c.muted, alignItems: 'center', justifyContent: 'center' }}><Text style={s.meta}>Video</Text></View> : <Image source={{ uri: f.uri }} style={{ width: 64, height: 64, borderRadius: 8 }} />}
              <View style={{ position: 'absolute', top: -10, right: -10 }}><IconButton icon="x" size={14} label="Remove" onPress={() => setFiles(x => x.filter((_, j) => j !== i))} testID={`remove-file-${i}`} /></View>
            </View>
          ))}
          {files.length < 4 ? <Button small variant="outline" icon="upload" title={es ? 'Subir archivos' : 'Upload files'} onPress={() => void pick()} testID="button-upload-files" /> : null}
        </View>
        <Button title={kind === 'image' ? (es ? 'Crear imagen' : 'Create picture') : (es ? 'Crear video' : 'Create video')} icon="zap" disabled={!prompt.trim()} loading={create.isPending} onPress={() => create.mutate()} testID="button-create-media" />
      </Card>
      <Text style={[s.h, { color: c.foreground }]}>{es ? 'Mis creaciones' : 'My creations'}</Text>
    </View>
  );
  return (
    <FlatList data={list.data ?? []} keyExtractor={x => String(x.id)} ListHeaderComponent={head} contentContainerStyle={{ padding: 16, paddingBottom: 60 }} keyboardShouldPersistTaps="handled"
      ListEmptyComponent={list.isLoading ? <SkeletonLines /> : list.isError ? <ErrorState message={errorMessage(list.error)} onRetry={() => list.refetch()} /> : <EmptyState icon="image" title={es ? 'Aún no tienes creaciones.' : 'You have no creations yet.'} />}
      renderItem={({ item }) => { const st = statusTone(item.status, es); const path = `/api/media/${item.id}/file`; return (
        <Card style={{ gap: 8, marginBottom: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={[s.h, { color: c.foreground, flex: 1, fontSize: 15.5 }]} numberOfLines={2}>{item.title || (item.kind === 'video' ? 'Video' : (es ? 'Imagen' : 'Picture'))}</Text>
            <Text style={[s.badge, { color: st.ok > 0 ? c.primary : st.ok < 0 ? c.destructive : c.mutedForeground, borderColor: st.ok > 0 ? c.primary : st.ok < 0 ? c.destructive : c.border }]}>{st.label}</Text>
          </View>
          <Text style={[s.meta, { color: c.mutedForeground }]} numberOfLines={3}>{item.prompt}</Text>
          {item.status === 'error' && item.error ? <Text style={[s.meta, { color: c.destructive }]}>{item.error}</Text> : null}
          {item.status === 'ready' ? <PrivateMedia path={path} kind={item.kind} label={item.title || item.prompt} /> : null}
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            {item.status === 'ready' ? <>
              <Button small variant="outline" icon="download" title={es ? 'Descargar' : 'Download'} onPress={() => void sharePrivateFile(path).catch(e => Alert.alert('Error', errorMessage(e)))} testID={`download-media-${item.id}`} />
              <Button small variant="outline" icon="share-2" title={share.isPending && share.variables === item.id ? (es ? 'Compartiendo...' : 'Sharing...') : (es ? 'Compartir con la comunidad' : 'Share to Community')} onPress={() => share.mutate(item.id)} testID={`share-media-${item.id}`} />
            </> : null}
            <Button small variant="ghost" icon="trash-2" title={es ? 'Eliminar' : 'Delete'} onPress={() => Alert.alert(es ? '¿Eliminar esta creación y cualquier publicación compartida?' : 'Delete this creation and any shared Community post?', undefined, [{ text: es ? 'Cancelar' : 'Cancel', style: 'cancel' }, { text: es ? 'Eliminar' : 'Delete', style: 'destructive', onPress: () => del.mutate(item.id) }])} testID={`delete-media-${item.id}`} />
          </View>
        </Card>
      ); }} />
  );
}
export default function MediaStudio() {
  const c = useColors(); const { lang } = useWeb(); const es = lang === 'es';
  return <View style={{ flex: 1, backgroundColor: c.background }}><Header back title={es ? 'Estudio de Medios' : 'Media Studio'} /><PanelGate panel="media-studio" es={es} label={es ? 'El Estudio de Medios' : 'Media Studio'}><Studio /></PanelGate></View>;
}
