import { PanelGate } from '@/components/PanelGate';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { authenticatedFetch } from '@/lib/api';
import { usePrefs } from '@/lib/prefs';
import { errorMessage } from '@/lib/data';
import { ScriptureRefs, useWeb } from '@/lib/study';
import { PASSOVER_ITEMS } from '@/lib/content/passover';
import { Button, Card, Chip, Field, Header, Skeleton, Tap } from '@/components/ui';

interface Result { verdict: 'clean' | 'unclean' | 'uncertain'; item: string; explanation: string; scriptures: string[]; ingredients?: string[]; warnings?: string[] }
type Mode = 'photo' | 'barcode' | 'link' | 'search' | null;

function Passover() {
  const c = useColors(); const { lang } = useWeb(); const es = lang === 'es';
  const [open, setOpen] = useState(false); const [f, setF] = useState<'all' | 'remove' | 'allowed' | 'check'>('all');
  const label = { remove: es ? 'Eliminar' : 'Remove', allowed: es ? 'Permitido' : 'Allowed', check: es ? 'Verificar' : 'Check Label' };
  const tone = (st: string) => st === 'remove' ? c.destructive : st === 'allowed' ? c.primary : c.accentForeground;
  return (
    <Card style={{ padding: 0 }}>
      <Tap onPress={() => setOpen(o => !o)} testID="button-passover-toggle" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 }}>
        <Feather name="sun" size={20} color={c.primary} />
        <View style={{ flex: 1 }}><Text style={[s.h, { color: c.foreground }]}>{es ? 'Lista de Verificación de Pascua' : 'Passover Checklist'}</Text><Text style={[s.meta, { color: c.mutedForeground }]}>{es ? 'Leudado y chametz — qué eliminar y qué es permitido' : 'Leaven & chametz — what to remove and what is allowed'}</Text></View>
        <Feather name={open ? 'chevron-up' : 'chevron-down'} size={18} color={c.mutedForeground} />
      </Tap>
      {open ? (
        <View style={{ padding: 14, paddingTop: 0, gap: 8 }}>
          <Text style={[s.quote, { color: c.foreground }]}>{es ? '"Siete días comeréis panes sin levadura; y así el primer día haréis que no haya levadura en vuestras casas; porque cualquiera que comiere leudado desde el primer día hasta el séptimo, será cortado de Yasharahla." — Éxodo 12:15' : '"Seven days shall ye eat unleavened bread; even the first day ye shall put away leaven out of your houses: for whosoever eateth leavened bread from the first day until the seventh day, that soul shall be cut off from Yasharahla." — Exodus 12:15'}</Text>
          <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>{(['all', 'remove', 'allowed', 'check'] as const).map(k => <Chip key={k} label={k === 'all' ? (es ? 'Todos' : 'All') : k === 'check' ? (es ? 'Verificar' : 'Check') : label[k]} selected={f === k} onPress={() => setF(k)} testID={`passover-filter-${k}`} />)}</View>
          {PASSOVER_ITEMS.filter(i => f === 'all' || i.status === f).map(i => (
            <View key={i.name} style={[s.pitem, { borderColor: c.border }]}>
              <Feather name={i.status === 'remove' ? 'x-circle' : i.status === 'allowed' ? 'check-circle' : 'alert-triangle'} size={16} color={tone(i.status)} />
              <View style={{ flex: 1 }}><Text style={[s.name, { color: c.foreground }]}>{es ? i.nameEs : i.name} <Text style={{ color: tone(i.status), fontSize: 11 }}>{label[i.status]}</Text></Text><Text style={[s.meta, { color: c.mutedForeground }]}>{es ? i.noteEs : i.note}</Text></View>
            </View>
          ))}
          <ScriptureRefs label={es ? 'Escrituras clave:' : 'Key scriptures:'} refs={['Exodus 12:15-20', 'Exodus 13:7', 'Leviticus 23:6', 'Deuteronomy 16:3-4']} />
        </View>
      ) : null}
    </Card>
  );
}

function Verdict({ r }: { r: Result }) {
  const c = useColors(); const { w } = useWeb(); const t = w.cleanCheck; const { sn } = usePrefs();
  const col = r.verdict === 'clean' ? c.primary : r.verdict === 'unclean' ? c.destructive : c.accentForeground;
  return (
    <View style={{ gap: 12 }} testID="verdict-display">
      <Card style={{ borderColor: col, gap: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Feather name={r.verdict === 'clean' ? 'check-circle' : r.verdict === 'unclean' ? 'x-circle' : 'alert-triangle'} size={30} color={col} />
          <View style={{ flex: 1 }}><Text style={[s.verdict, { color: col }]}>{r.verdict === 'clean' ? t.clean : r.verdict === 'unclean' ? t.unclean : t.uncertain}</Text><Text style={[s.name, { color: c.foreground }]}>{sn(r.item)}</Text></View>
        </View>
        <Text style={[s.body, { color: c.foreground }]} selectable>{sn(r.explanation)}</Text>
      </Card>
      {r.ingredients?.length ? <Card style={{ gap: 6 }}><Text style={[s.label, { color: c.mutedForeground }]}>{t.keyIngredients}</Text><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{r.ingredients.map(i => <Text key={i} style={[s.tag, { borderColor: c.border, color: c.foreground }]}>{i}</Text>)}</View></Card> : null}
      {r.warnings?.length ? <Card style={{ gap: 6 }}><Text style={[s.label, { color: c.destructive }]}>{t.warnings}</Text>{r.warnings.map(x => <Text key={x} style={[s.body, { color: c.foreground }]}>• {x}</Text>)}</Card> : null}
      {r.scriptures?.length ? <Card><ScriptureRefs label={t.scriptureReferences} refs={r.scriptures} /></Card> : null}
    </View>
  );
}

export default function CleanCheck() {
  const c = useColors(); const { w, lang } = useWeb(); const t = w.cleanCheck; const es = lang === 'es';
  const [mode, setMode] = useState<Mode>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [passover, setPassover] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const [code, setCode] = useState(''); const [link, setLink] = useState(''); const [name, setName] = useState('');
  const [scanning, setScanning] = useState(false);
  const [perm, requestPerm] = useCameraPermissions();
  const abort = useRef<AbortController | null>(null);
  const scanned = useRef(false);
  useEffect(() => () => abort.current?.abort(), []);

  const analyze = useCallback(async (payload: { type: 'image' | 'barcode' | 'link' | 'search'; data: string }) => {
    abort.current?.abort(); const ctrl = new AbortController(); abort.current = ctrl;
    setBusy(true); setResult(null);
    try {
      const res = await authenticatedFetch('/api/clean-check', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...payload, language: lang, passoverMode: passover }), signal: ctrl.signal });
      const body = await res.json().catch(() => null) as (Result & { message?: string }) | null;
      if (!res.ok || !body) throw new Error(body?.message || t.failedAnalyze);
      setResult(body);
    } catch (e) { if (!ctrl.signal.aborted) Alert.alert(t.failedAnalyze, errorMessage(e)); }
    finally { if (abort.current === ctrl) setBusy(false); }
  }, [lang, passover, t.failedAnalyze]);

  const takePhoto = async (camera: boolean) => {
    const p = camera ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!p.granted) return Alert.alert(t.cameraError, es ? 'Permite el acceso en Ajustes.' : 'Allow access in Settings.', [{ text: 'OK' }, { text: es ? 'Ajustes' : 'Settings', onPress: () => void Linking.openSettings() }]);
    const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], base64: true, quality: 0.6, allowsEditing: false };
    const r = camera ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
    if (r.canceled || !r.assets[0]?.base64) return;
    const a = r.assets[0]; const url = `data:${a.mimeType ?? 'image/jpeg'};base64,${a.base64}`;
    setPhoto(a.uri); void analyze({ type: 'image', data: url });
  };
  const startScan = async () => {
    if (!perm?.granted) { const p = await requestPerm(); if (!p.granted) return Alert.alert(t.cameraError, es ? 'Permite la cámara en Ajustes o ingresa el código manualmente.' : 'Allow camera access in Settings, or enter the barcode manually.'); }
    scanned.current = false; setScanning(true);
  };
  const reset = () => { abort.current?.abort(); setMode(null); setResult(null); setPhoto(null); setCode(''); setLink(''); setName(''); setScanning(false); setBusy(false); };

  const modeBtn = (m: Exclude<Mode, null>, icon: React.ComponentProps<typeof Feather>['name'], title: string, desc: string) => (
    <Tap key={m} onPress={() => setMode(m)} testID={`button-mode-${m}`} style={[s.mode, { borderColor: c.border, backgroundColor: c.card }]}>
      <View style={[s.modeIcon, { backgroundColor: c.secondary }]}><Feather name={icon} size={22} color={c.primary} /></View>
      <View style={{ flex: 1 }}><Text style={[s.name, { color: c.foreground }]}>{title}</Text><Text style={[s.meta, { color: c.mutedForeground }]}>{desc}</Text></View>
    </Tap>
  );
  const inputRow = (value: string, set: (v: string) => void, ph: string, submit: () => void, id: string, kb?: 'number-pad' | 'url') => (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      <View style={{ flex: 1 }}><Field value={value} onChangeText={set} placeholder={ph} keyboardType={kb} autoCapitalize="none" onSubmitEditing={submit} returnKeyType="search" testID={id} /></View>
      <Button title={t.checkButton} disabled={!value.trim() || busy} onPress={submit} testID={`${id}-submit`} />
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <Header back title={t.title} />
      <PanelGate panel="clean-check" needsAccount={false} es={es} label={t.title}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 60, gap: 14 }} keyboardShouldPersistTaps="handled">
        <Text style={[s.body, { color: c.mutedForeground }]}>{t.subtitle}</Text>
        <Passover />
        <Tap onPress={() => setPassover(p => !p)} testID="button-passover-mode" accessibilityRole="switch" accessibilityState={{ checked: passover }} style={[s.mode, { borderColor: passover ? c.primary : c.border, backgroundColor: c.card }]}>
          <View style={{ flex: 1 }}><Text style={[s.name, { color: c.foreground }]}>{es ? 'Modo Pascua' : 'Passover Mode'}</Text><Text style={[s.meta, { color: c.mutedForeground }]}>{es ? 'También verificar levadura y chametz' : 'Also check for leaven & chametz'}</Text></View>
          <Feather name={passover ? 'toggle-right' : 'toggle-left'} size={30} color={passover ? c.primary : c.mutedForeground} />
        </Tap>
        {!mode && !result ? <View style={{ gap: 10 }}>
          {modeBtn('photo', 'camera', t.takePhoto, t.takePhotoDesc)}
          {modeBtn('barcode', 'maximize', t.scanBarcode, t.scanBarcodeDesc)}
          {modeBtn('link', 'link', t.pasteLink, t.pasteLinkDesc)}
          {modeBtn('search', 'search', t.searchByName, t.searchByNameDesc)}
        </View> : null}
        {mode === 'photo' && !result ? (
          <Card style={{ gap: 10, alignItems: 'center' }}>
            {photo ? <Image source={{ uri: photo }} style={{ width: '100%', aspectRatio: 4 / 3, borderRadius: 10 }} contentFit="cover" accessibilityLabel={t.capturedItem} /> : <Text style={[s.meta, { color: c.mutedForeground }]}>{t.tapToPhoto}</Text>}
            {!busy ? <View style={{ flexDirection: 'row', gap: 8 }}>
              <Button icon="camera" title={t.openCamera} onPress={() => void takePhoto(true)} testID="button-open-camera" />
              <Button variant="outline" icon="image" title={t.uploadImage} onPress={() => void takePhoto(false)} testID="button-upload-image" />
            </View> : null}
          </Card>
        ) : null}
        {mode === 'barcode' && !result ? (
          <Card style={{ gap: 10 }}>
            {scanning ? (
              <View style={{ gap: 8 }}>
                <CameraView style={{ width: '100%', aspectRatio: 1, borderRadius: 12, overflow: 'hidden' }} facing="back"
                  barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39'] }}
                  onBarcodeScanned={e => { if (scanned.current) return; scanned.current = true; setScanning(false); setCode(e.data); void analyze({ type: 'barcode', data: e.data }); }} />
                <Button variant="outline" icon="x" title={t.stopScanning} onPress={() => setScanning(false)} testID="button-stop-scan" />
              </View>
            ) : <Button icon="maximize" title={t.scanWithCamera} onPress={() => void startScan()} disabled={busy} testID="button-start-scan" />}
            <Text style={[s.meta, { color: c.mutedForeground, textAlign: 'center' }]}>{t.orEnterManually}</Text>
            {inputRow(code, v => setCode(v.replace(/\D/g, '')), t.enterBarcode, () => code.trim() && void analyze({ type: 'barcode', data: code.trim() }), 'input-barcode', 'number-pad')}
          </Card>
        ) : null}
        {mode === 'link' && !result ? <Card style={{ gap: 8 }}><Text style={[s.meta, { color: c.mutedForeground }]}>{t.pasteProductLink}</Text>{inputRow(link, setLink, t.pasteProductUrl, () => link.trim() && void analyze({ type: 'link', data: link.trim() }), 'input-link', 'url')}</Card> : null}
        {mode === 'search' && !result ? <Card style={{ gap: 8 }}><Text style={[s.meta, { color: c.mutedForeground }]}>{t.typeFoodName}</Text>{inputRow(name, setName, t.searchPlaceholder, () => name.trim() && void analyze({ type: 'search', data: name.trim() }), 'input-search')}</Card> : null}
        {busy ? <Card style={{ gap: 8, alignItems: 'center' }}><Text style={[s.name, { color: c.mutedForeground }]}>{t.analyzing}</Text><Skeleton height={14} /><Skeleton height={14} width="70%" /></Card> : null}
        {result ? <Verdict r={result} /> : null}
        {mode || result ? <Button variant="outline" icon="rotate-ccw" title={t.checkAnother} onPress={reset} testID="button-check-another" /> : null}
      </ScrollView>
      </PanelGate>
    </View>
  );
}
const s = StyleSheet.create({
  h: { fontFamily: fonts.serifSemi, fontSize: 15.5 },
  name: { fontFamily: fonts.sansSemi, fontSize: 14 },
  meta: { fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 18 },
  body: { fontFamily: fonts.sans, fontSize: 14.5, lineHeight: 22 },
  quote: { fontFamily: fonts.serifItalic, fontSize: 13.5, lineHeight: 20 },
  label: { fontFamily: fonts.sansSemi, fontSize: 11, letterSpacing: 1, textTransform: 'uppercase' },
  verdict: { fontFamily: fonts.serifSemi, fontSize: 22 },
  tag: { fontFamily: fonts.sans, fontSize: 12.5, borderWidth: 1, borderRadius: 12, paddingHorizontal: 9, paddingVertical: 3 },
  pitem: { flexDirection: 'row', gap: 10, borderWidth: 1, borderRadius: 10, padding: 10 },
  mode: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderRadius: 14, padding: 14 },
  modeIcon: { width: 46, height: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
