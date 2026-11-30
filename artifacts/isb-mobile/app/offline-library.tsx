import React, { useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { usePrefs } from '@/lib/prefs';
import { api } from '@/lib/api';
import { downloadLibrary, freeSpace, offlineSupported, readMeta, removeLibrary, type OfflineManifest } from '@/lib/offline';
import { errorMessage } from '@/lib/data';
import { Button, Card, EmptyState, ErrorState, Header, SectionLabel, SkeletonLines } from '@/components/ui';

const MIN_FREE = 400 * 1024 * 1024;

export default function OfflineLibrary() {
  const c = useColors();
  const qc = useQueryClient();
  const { t, language } = usePrefs();
  const es = language === 'es';
  const manifest = useQuery({ queryKey: ['offline-manifest'], queryFn: () => api<OfflineManifest>('/api/offline-library/manifest') });
  const meta = useQuery({ queryKey: ['offline-meta'], queryFn: readMeta, enabled: offlineSupported });
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cancel = useRef(false);

  const m = manifest.data;
  const saved = meta.data;
  const stale = !!(saved && m && saved.revision !== m.revision);
  const pct = progress ? Math.round((progress.done / Math.max(1, progress.total)) * 1000) / 10
    : saved && m && !stale ? Math.round((saved.completed.length / Math.max(1, m.packs.length)) * 1000) / 10 : 0;

  const start = async () => {
    if (!m) return;
    setError(null);
    const free = await freeSpace();
    if (free !== null && free < MIN_FREE) { setError(es ? `Este dispositivo tiene ${(free / 1048576).toFixed(0)} MB libres. Libera al menos 400 MB e inténtalo de nuevo.` : `This device has ${(free / 1048576).toFixed(0)} MB free. Free at least 400 MB and try again.`); return; }
    cancel.current = false; setRunning(true);
    try { await downloadLibrary(m, setProgress, () => cancel.current); }
    catch (e) { setError(`${errorMessage(e)} ${es ? 'Los paquetes completados se conservan; reanuda cuando quieras.' : 'Your completed packs are kept — resume any time.'}`); }
    finally { setRunning(false); setProgress(null); await qc.invalidateQueries({ queryKey: ['offline-meta'] }); }
  };
  const remove = () => Alert.alert(es ? '¿Eliminar la biblioteca sin conexión?' : 'Remove offline library?', es ? 'Las Escrituras públicas y los paquetes de estudio descargados se eliminarán de este dispositivo. Los datos de tu cuenta no se ven afectados.' : 'Downloaded public Scripture and study packs will be deleted from this device. Your account data is not affected.', [
    { text: t.cancel, style: 'cancel' },
    { text: t.delete, style: 'destructive', onPress: async () => {
      try { await removeLibrary(); } catch (e) { Alert.alert(t.offlineLibrary, errorMessage(e)); }
      await qc.invalidateQueries({ queryKey: ['offline-meta'] });
    } },
  ]);

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <Header back title={t.offlineLibrary} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 60, gap: 16 }}>
        <Text style={[styles.lead, { color: c.mutedForeground }]}>
          {es ? 'Descarga la biblioteca pública de las Escrituras para que la lectura, Strong, el diccionario y Cruden funcionen sin conexión. Solo se guarda contenido público, nunca tus notas ni tu cuenta.' : "Download the public Scripture library so reading, Strong's, the dictionary and Cruden's keep working without a connection. Only public content is stored — never your notes or account."}
        </Text>
        <Text style={[styles.small, { color: c.mutedForeground }]} testID="offline-recent-note">
          {es ? 'Las Escrituras y entradas de Strong leídas recientemente pueden estar disponibles sin conexión. Para explorar más allá de eso necesitas la descarga completa, que solo incluye las versiones indicadas abajo.' : "Recently read Scripture and Strong's entries may be available offline. Browsing beyond that requires the full download, which includes only the versions listed below."}
        </Text>
        {manifest.isLoading ? <SkeletonLines count={6} /> : manifest.isError ? <ErrorState message={errorMessage(manifest.error)} onRetry={() => manifest.refetch()} testID="offline-retry" /> : m ? (
          <>
            <Card style={{ gap: 6 }}>
              <SectionLabel>Included</SectionLabel>
              <Text style={[styles.body, { color: c.foreground }]}>{m.scope.books} {es ? 'libros' : 'books'} · {m.scope.chapters.toLocaleString()} {es ? 'capítulos' : 'chapters'}</Text>
              <Text style={[styles.body, { color: c.foreground }]}>{m.scope.bibleVersions.join(', ')}</Text>
              <Text style={[styles.body, { color: c.foreground }]}>{m.scope.strongsEntries.toLocaleString()} Strong · {m.scope.dictionaryEntries.toLocaleString()} {es ? 'diccionario' : 'dictionary'} · {m.scope.crudensEntries.toLocaleString()} {es ? 'entradas de Cruden' : "Cruden's entries"}</Text>
              <Text style={[styles.small, { color: c.mutedForeground }]}>{m.requestCount.toLocaleString()} {es ? 'paquetes · revisión' : 'packs · revision'} {m.revision}</Text>
            </Card>
            {!offlineSupported ? (
              <EmptyState icon="smartphone" title={es ? 'Disponible en la app de iPhone' : 'Available in the iPhone app'} body={es ? 'La vista previa del navegador no puede guardar la biblioteca. Abre la app instalada para descargarla.' : 'The browser preview cannot store the library. Open the installed app to download it.'} />
            ) : (
              <Card style={{ gap: 12 }}>
                <Text style={[styles.status, { color: c.foreground }]}>
                  {running ? `${es ? 'Descargando' : 'Downloading'}… ${pct}%` : saved?.complete && !stale ? (es ? 'Biblioteca descargada' : 'Library downloaded') : stale ? (es ? 'Hay una biblioteca actualizada disponible' : 'An updated library is available') : saved ? `${es ? 'Descarga parcial' : 'Partly downloaded'} · ${pct}%` : (es ? 'No descargada' : 'Not downloaded')}
                </Text>
                <View style={[styles.bar, { backgroundColor: c.muted }]}><View style={[styles.fill, { backgroundColor: c.primary, width: `${pct}%` }]} /></View>
                {saved ? <Text style={[styles.small, { color: c.mutedForeground }]}>{es ? 'Última actualización' : 'Last updated'} {new Date(saved.updatedAt).toLocaleString(es ? 'es-ES' : 'en-US')}</Text> : null}
                {error ? <Text style={[styles.small, { color: c.destructive }]} accessibilityRole="alert">{error}</Text> : null}
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {running ? <Button title={t.cancel} variant="outline" icon="pause" onPress={() => { cancel.current = true; }} testID="offline-cancel" /> :
                    !(saved?.complete && !stale) ? <Button title={saved && !stale ? (es ? 'Reanudar descarga' : 'Resume download') : stale ? (es ? 'Actualizar biblioteca' : 'Update library') : (es ? 'Descargar biblioteca' : 'Download library')} icon="download" onPress={start} testID="offline-download" /> : null}
                  {saved && !running ? <Button title={es ? 'Eliminar' : 'Remove'} variant="ghost" icon="trash-2" onPress={remove} testID="offline-remove" /> : null}
                </View>
              </Card>
            )}
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  lead: { fontFamily: fonts.serifItalic, fontSize: 15, lineHeight: 22 },
  body: { fontFamily: fonts.sans, fontSize: 14.5, lineHeight: 21 },
  small: { fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 17 },
  status: { fontFamily: fonts.serifSemi, fontSize: 18 },
  bar: { height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: 8 },
});
