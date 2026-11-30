import React, { useEffect, useRef, useState } from 'react';
import { Alert, Image, Platform, Share, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/account-auth';
import { errorMessage } from '@/lib/data';
import { useWeb } from '@/lib/study';
import { Button, Field, Segmented, Sheet, Tap } from '@/components/ui';

/** Same six preset scenes the website ships in /public/verse-backgrounds. */
const PRESETS = [
  { id: 'jerusalem-temple', src: require('@/assets/images/verse-backgrounds/jerusalem-temple.png'), labelKey: 'jerusalemTemple' },
  { id: 'desert-wilderness', src: require('@/assets/images/verse-backgrounds/desert-wilderness.png'), labelKey: 'desertWilderness' },
  { id: 'ancient-scroll', src: require('@/assets/images/verse-backgrounds/ancient-scroll.png'), labelKey: 'ancientScroll' },
  { id: 'lion-of-judah', src: require('@/assets/images/verse-backgrounds/lion-of-judah.png'), labelKey: 'lionOfJudah' },
  { id: 'burning-bush', src: require('@/assets/images/verse-backgrounds/burning-bush.png'), labelKey: 'burningBush' },
  { id: 'red-sea', src: require('@/assets/images/verse-backgrounds/red-sea.png'), labelKey: 'redSea' },
] as const;
type Src = number | { uri: string };

const clean = (t: string) => t.replace(/^#\s*/, '').replace(/\[([^\]]+)\]/g, '$1').trim();

export function ShareVerseImage({ open, onClose, verseText, verseRef, verseLink }: { open: boolean; onClose: () => void; verseText: string; verseRef: string; verseLink: string }) {
  const c = useColors();
  const { w } = useWeb(); const r = w.read;
  const { user } = useAuth();
  const { width } = useWindowDimensions();
  const shot = useRef<React.ElementRef<typeof View>>(null);
  const [tab, setTab] = useState<'presets' | 'ai' | 'upload'>('presets');
  const [bg, setBg] = useState<Src>(PRESETS[0].src);
  const [presetId, setPresetId] = useState<string | null>(PRESETS[0].id);
  const [prompt, setPrompt] = useState('');
  const [generating, setGenerating] = useState(false);
  const [busy, setBusy] = useState<'save' | 'share' | null>(null);
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  useEffect(() => { if (!open) { setPrompt(''); setTab('presets'); setBg(PRESETS[0].src); setPresetId(PRESETS[0].id); } }, [open]);

  const text = clean(verseText);
  const W = Math.min(width - 40, 520), H = W * 0.75, scale = W / 1200;
  const fontSize = (text.length > 300 ? 30 : text.length > 200 ? 34 : 38) * scale;

  const upload = async () => {
    const p = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!p.granted) return Alert.alert(r.uploadImage, w.common?.error ?? 'Photo access was not granted.');
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.9 });
    if (res.canceled || !res.assets[0]) return;
    setBg({ uri: res.assets[0].uri }); setPresetId(null);
    Alert.alert(r.imageUploaded);
  };
  const generate = async () => {
    if (!prompt.trim()) return;
    setGenerating(true);
    try {
      const data = await api<{ b64_json?: string }>('/api/generate-image', { method: 'POST', json: { prompt: `${prompt.trim()}, biblical Hebrew Israelite style, cinematic, dramatic lighting, no text no words no letters`, size: '1024x1024' } });
      if (!alive.current) return;
      if (data.b64_json) { setBg({ uri: `data:image/png;base64,${data.b64_json}` }); setPresetId(null); }
      else throw new Error('Failed to generate image');
    } catch (e) { if (alive.current) Alert.alert('Failed to generate image', errorMessage(e)); }
    finally { if (alive.current) setGenerating(false); }
  };

  /** Capture the preview card and normalise it to the website's 1200x900 PNG. */
  const render = async () => {
    if (!shot.current) throw new Error('Preview not ready');
    const raw = await captureRef(shot, { format: 'png', quality: 1, result: 'tmpfile', width: 1200, height: 900 });
    const out = await ImageManipulator.manipulateAsync(raw, [{ resize: { width: 1200, height: 900 } }], { format: ImageManipulator.SaveFormat.PNG });
    return out.uri;
  };
  const save = async () => {
    setBusy('save');
    try {
      const perm = await MediaLibrary.requestPermissionsAsync(true);
      if (!perm.granted) throw new Error('Photo library access was not granted.');
      await MediaLibrary.saveToLibraryAsync(await render());
      Alert.alert(r.verseImageDownloaded);
    } catch (e) { Alert.alert(r.downloadImage, errorMessage(e)); } finally { if (alive.current) setBusy(null); }
  };
  const share = async () => {
    setBusy('share');
    try {
      const uri = await render();
      if (!(await Sharing.isAvailableAsync())) throw new Error('Sharing is not available on this device.');
      await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: verseRef, UTI: 'public.png' });
    } catch (e) { Alert.alert(r.shareImage, errorMessage(e)); } finally { if (alive.current) setBusy(null); }
  };
  const webFallback = Platform.OS === 'web';

  return (
    <Sheet visible={open} onClose={onClose} title={r.shareVerseImage} testID="share-verse-image">
      <View style={{ gap: 14 }}>
        <View ref={shot} collapsable={false} style={{ width: W, height: H, alignSelf: 'center', borderRadius: 10, overflow: 'hidden' }} testID="verse-image-preview">
          <Image source={bg} style={StyleSheet.absoluteFill} resizeMode="cover" />
          <View style={[StyleSheet.absoluteFill, s.dim]} />
          <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 80 * scale, paddingBottom: 60 * scale }}>
            <Text style={[s.verse, { fontSize, lineHeight: fontSize * 1.5 }]}>{`\u201C${text}\u201D`}</Text>
            <Text style={[s.ref, { fontSize: 28 * scale, marginTop: 24 * scale }]}>{`\u2014 ${verseRef}`}</Text>
          </View>
          <Text style={[s.brand, { fontSize: Math.max(9, 16 * scale), bottom: 28 * scale }]}>Israelite Study Bible</Text>
        </View>

        <Text style={[s.label, { color: c.mutedForeground }]}>{r.chooseBackground}</Text>
        <Segmented value={tab} onChange={setTab} testID="share-image-tabs"
          options={[{ value: 'presets', label: r.presetBackgrounds }, { value: 'ai', label: r.aiGenerate }, { value: 'upload', label: r.uploadImage }]} />
        {tab === 'presets' ? (
          <View style={s.grid}>
            {PRESETS.map(p => (
              <Tap key={p.id} onPress={() => { setBg(p.src); setPresetId(p.id); }} testID={`preset-bg-${p.id}`} accessibilityLabel={(r as Record<string, string>)[p.labelKey]}
                style={[s.thumb, { borderColor: presetId === p.id ? c.primary : c.border }]}>
                <Image source={p.src} style={StyleSheet.absoluteFill} resizeMode="cover" />
                <View style={[s.thumbLabel]}><Text style={s.thumbText} numberOfLines={1}>{(r as Record<string, string>)[p.labelKey]}</Text></View>
              </Tap>
            ))}
          </View>
        ) : tab === 'ai' ? (
          <View style={{ gap: 8 }}>
            {user ? <>
              <Field value={prompt} onChangeText={setPrompt} placeholder={r.aiPromptHint} multiline testID="input-ai-prompt" style={{ minHeight: 70, textAlignVertical: 'top', paddingTop: 10 }} />
              <Button icon="zap" title={generating ? r.generating : r.generateImage} loading={generating} disabled={generating || !prompt.trim()} onPress={() => void generate()} testID="button-ai-generate" />
            </> : <Text style={[s.note, { color: c.mutedForeground }]}>{w.feasts.signInToSave}</Text>}
          </View>
        ) : (
          <Button variant="outline" icon="upload" title={r.tapToUpload} onPress={() => void upload()} testID="button-upload-bg" />
        )}

        {webFallback ? (
          <Button icon="share" title={r.shareImage} onPress={() => void Share.share({ message: `${verseRef}\n\n${verseLink}\n\n\u2014 Israelite Study Bible` })} testID="button-share-image" />
        ) : (
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Button style={{ flex: 1 }} variant="outline" icon="download" title={r.downloadImage} loading={busy === 'save'} disabled={!!busy} onPress={() => void save()} testID="button-download-image" />
            <Button style={{ flex: 1 }} icon="share" title={r.shareImage} loading={busy === 'share'} disabled={!!busy} onPress={() => void share()} testID="button-share-image" />
          </View>
        )}
      </View>
    </Sheet>
  );
}

/* Image overlay colours intentionally mirror the website canvas renderer (rgba black scrim, white serif, gold reference). */
const s = StyleSheet.create({
  dim: { backgroundColor: 'rgba(0,0,0,0.55)' },
  verse: { fontFamily: fonts.serifItalic, color: '#fbf8f1', textAlign: 'center', textShadowColor: 'rgba(0,0,0,0.5)', textShadowRadius: 8, textShadowOffset: { width: 2, height: 2 } },
  ref: { fontFamily: fonts.serifSemi, color: '#e2c97e', textAlign: 'center' },
  brand: { position: 'absolute', left: 0, right: 0, textAlign: 'center', fontFamily: fonts.sans, color: 'rgba(255,255,255,0.6)' },
  label: { fontFamily: fonts.sansSemi, fontSize: 11.5, letterSpacing: 1.2, textTransform: 'uppercase' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  thumb: { width: '31.5%', aspectRatio: 4 / 3, borderRadius: 8, overflow: 'hidden', borderWidth: 2 },
  thumbLabel: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', paddingHorizontal: 4, paddingVertical: 2 },
  thumbText: { color: '#fbf8f1', fontFamily: fonts.sansSemi, fontSize: 10 },
  note: { fontFamily: fonts.sans, fontSize: 13.5 },
});
