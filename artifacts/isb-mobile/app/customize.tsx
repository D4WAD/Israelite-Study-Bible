import React, { useEffect, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/account-auth';
import { ENGLISH_VERSIONS, SPANISH_VERSIONS, TTS_VOICES, VERSION_LABELS, usePrefs, type BibleVersion, type SacredNameStyle, type ThemeChoice, type TtsVoice } from '@/lib/prefs';
import { useWeb } from '@/lib/study';
import { ALL_PANELS, useLayout } from '@/lib/layout';
import { guideText } from '@/lib/content/app-guide';
import { ClipPlayer } from '@/lib/audio';
import { getSpeechFile } from '@/lib/native-files';
import { disableNativePush, enableNativePush, nativePushState } from '@/lib/native-notifications';
import { errorMessage } from '@/lib/data';
import { Button, Card, Chip, Field, Header, SectionLabel, Segmented, Tap } from '@/components/ui';

/* Same presets, sizes and voice ids as the website's pages/customize.tsx. */
const PRESET_COLORS = [
  { hex: '#9B6B52', key: 'colorSepia' }, { hex: '#2563EB', key: 'colorRoyalBlue' }, { hex: '#7C3AED', key: 'colorPurple' },
  { hex: '#DC2626', key: 'colorCrimson' }, { hex: '#059669', key: 'colorEmerald' }, { hex: '#D97706', key: 'colorAmber' },
  { hex: '#0891B2', key: 'colorCyan' }, { hex: '#DB2777', key: 'colorPink' }, { hex: '#4F46E5', key: 'colorIndigo' },
  { hex: '#65A30D', key: 'colorLime' }, { hex: '#EA580C', key: 'colorOrange' }, { hex: '#0D9488', key: 'colorTeal' },
] as const;
const TEXT_SIZES = [{ label: 'XS', value: 0.8 }, { label: 'S', value: 0.9 }, { label: 'M', value: 1 }, { label: 'L', value: 1.15 }, { label: 'XL', value: 1.3 }];
const TTS_SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const VOICE_KEYS: Record<TtsVoice, string> = { onyx: 'Onyx', echo: 'Echo', fable: 'Fable', alloy: 'Alloy', nova: 'Nova', shimmer: 'Shimmer' };

type Tab = 'settings' | 'guide' | 'layout';

export default function CustomizeScreen() {
  const c = useColors();
  const p = usePrefs();
  const { w } = useWeb(); const t = w.customize as Record<string, string>; const th = w.theme;
  const es = p.language === 'es';
  const [tab, setTab] = useState<Tab>('settings');
  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <Header back title={t.title} subtitle={t.subtitle} />
      <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
        <Segmented value={tab} onChange={setTab} testID="customize-tabs"
          options={[{ value: 'settings', label: t.general }, { value: 'guide', label: t.appGuide }, { value: 'layout', label: t.layout }]} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 18, paddingBottom: 80 }} keyboardShouldPersistTaps="handled">
        {tab === 'settings' ? <SettingsTab t={t} th={th} es={es} /> : tab === 'guide' ? <GuideTab es={es} /> : <LayoutTab t={t} es={es} />}
      </ScrollView>
    </View>
  );
}

function SettingsTab({ t, th, es }: { t: Record<string, string>; th: Record<string, string>; es: boolean }) {
  const c = useColors();
  const p = usePrefs();
  const { user } = useAuth();
  const versions: BibleVersion[] = p.language === 'es' ? SPANISH_VERSIONS : ENGLISH_VERSIONS;
  const [hex, setHex] = useState(p.accentColor ?? '');
  const [hexErr, setHexErr] = useState('');
  const [names, setNames] = useState(p.customNames);
  useEffect(() => { setNames(p.customNames); }, [p.customNames]);
  const nameTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const setCustomRef = useRef(p.setCustomNames); setCustomRef.current = p.setCustomNames;
  useEffect(() => () => { if (nameTimer.current) clearTimeout(nameTimer.current); }, []);
  const editName = (k: keyof typeof names, v: string) => {
    const next = { ...names, [k]: v }; setNames(next);
    if (nameTimer.current) clearTimeout(nameTimer.current);
    nameTimer.current = setTimeout(() => setCustomRef.current(next), 400);
  };

  const player = useRef(new ClipPlayer()).current;
  useEffect(() => { player.setRate(p.ttsRate); }, [player, p.ttsRate]);
  const [previewing, setPreviewing] = useState<TtsVoice | null>(null);
  useEffect(() => () => player.stop(), [player]);
  const preview = async (v: TtsVoice) => {
    p.setTtsVoice(v); setPreviewing(v);
    try {
      const f = await getSpeechFile(es ? 'En el principio creó Dios los cielos y la tierra.' : 'In the beginning Elohim created the heaven and the earth.', v, es ? 'es' : 'en');
      await player.play(f.uri);
    } catch (e) { Alert.alert(t.ttsVoice, errorMessage(e)); } finally { setPreviewing(null); }
  };

  const push = useQuery({ queryKey: ['native-push-state', user?.id ?? 'anon'], queryFn: nativePushState });
  const [pushBusy, setPushBusy] = useState(false);
  const togglePush = async (on: boolean) => {
    setPushBusy(true);
    try { if (on) await enableNativePush(p.language); else await disableNativePush(); }
    catch (e) { Alert.alert(t.pushNotifications, errorMessage(e)); }
    finally { setPushBusy(false); void push.refetch(); }
  };

  const applyHex = () => {
    const v = hex.trim().startsWith('#') ? hex.trim() : `#${hex.trim()}`;
    if (!/^#[0-9a-f]{6}$/i.test(v)) { setHexErr(es ? 'Usa un color hexadecimal de 6 dígitos, p. ej. #9B6B52' : 'Use a 6-digit hex colour, e.g. #9B6B52'); return; }
    setHexErr(''); p.setAccentColor(v);
  };

  return (
    <>
      <View>
        <SectionLabel>{th.language}</SectionLabel>
        <Segmented value={p.language} onChange={p.setLanguage} testID="customize-language" options={[{ value: 'en', label: 'English' }, { value: 'es', label: 'Español' }]} />
      </View>

      <View>
        <SectionLabel>{t.bibleVersion}</SectionLabel>
        <View style={s.wrap}>{versions.map(v => <Chip key={v} label={VERSION_LABELS[v]} selected={p.version === v} onPress={() => p.setVersion(v)} testID={`customize-version-${v}`} />)}</View>
      </View>

      <Card style={{ gap: 10 }}>
        <SectionLabel>{t.sacredNames}</SectionLabel>
        <Text style={[s.small, { color: c.mutedForeground }]}>{t.sacredNamesDesc}</Text>
        <Segmented<SacredNameStyle> value={p.sacredNameStyle} onChange={p.setSacredNameStyle} testID="customize-sacred"
          options={[{ value: 'yahawah', label: 'Yahawah' }, { value: 'yahuah', label: 'Yahuah' }, { value: 'custom', label: t.sacredNamesCustom }]} />
        {p.sacredNameStyle === 'custom' ? <>
          <Text style={[s.small, { color: c.mutedForeground }]}>{t.sacredNamesCustomDesc}</Text>
          {(['god', 'messiah', 'elohim', 'israel'] as const).map(k => {
            const label = t[`custom${k[0].toUpperCase()}${k.slice(1)}`];
            return (
              <View key={k} style={{ gap: 4 }}>
                <Text style={[s.label, { color: c.foreground }]}>{label}</Text>
                <Field value={names[k]} onChangeText={v => editName(k, v)} placeholder={t[`custom${k[0].toUpperCase()}${k.slice(1)}Placeholder`]} testID={`input-custom-${k}`} autoCapitalize="words" />
              </View>
            );
          })}
          <Text style={[s.small, { color: c.primary }]}>{t.customApplied}</Text>
        </> : null}
      </Card>

      <Card style={{ gap: 12 }}>
        <SectionLabel>{t.appearance}</SectionLabel>
        <Text style={[s.label, { color: c.foreground }]}>{t.themeMode}</Text>
        <Segmented<ThemeChoice> value={p.theme} onChange={p.setTheme} testID="customize-theme"
          options={[{ value: 'system', label: p.t.system }, { value: 'light', label: th.light }, { value: 'dark', label: th.dark }]} />
        <Text style={[s.label, { color: c.foreground }]}>{t.accentColor}</Text>
        <View style={s.wrap}>
          {PRESET_COLORS.map(pc => {
            const on = (p.accentColor ?? '#9B6B52').toUpperCase() === pc.hex;
            return (
              <Tap key={pc.hex} onPress={() => { p.setAccentColor(pc.hex === '#9B6B52' ? null : pc.hex); setHex(''); }} testID={`button-settings-color-${pc.hex.slice(1)}`}
                accessibilityLabel={t[pc.key]} accessibilityState={{ selected: on }} style={[s.swatch, { backgroundColor: pc.hex, borderColor: on ? c.foreground : 'transparent' }]}>
                {on ? <Feather name="check" size={16} color="#FBF8F1" /> : null}
              </Tap>
            );
          })}
        </View>
        <Text style={[s.small, { color: c.mutedForeground }]}>{th.customColor}</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Field value={hex} onChangeText={v => { setHex(v); setHexErr(''); }} placeholder="#9B6B52" autoCapitalize="characters" autoCorrect={false} maxLength={7}
            testID="input-settings-custom-color" style={{ flex: 1 }} onSubmitEditing={applyHex} />
          <Button small title={es ? 'Aplicar' : 'Apply'} onPress={applyHex} testID="button-settings-custom-color" />
        </View>
        {hexErr ? <Text style={[s.small, { color: c.destructive }]}>{hexErr}</Text> : null}
        <Button small variant="ghost" icon="rotate-ccw" title={th.resetDefault} onPress={() => { p.setAccentColor(null); p.setTheme('system'); setHex(''); }} testID="button-settings-reset-theme" style={{ alignSelf: 'flex-start' }} />
        <Text style={[s.label, { color: c.foreground }]}>{t.textSize}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Tap onPress={() => { const i = TEXT_SIZES.findIndex(x => x.value >= p.fontScale); if (i > 0) p.setFontScale(TEXT_SIZES[i - 1].value); }} testID="button-settings-text-decrease" accessibilityLabel="Smaller" style={s.round}><Feather name="minus" size={16} color={c.foreground} /></Tap>
          {TEXT_SIZES.map(x => <Chip key={x.label} label={x.label} selected={Math.abs(p.fontScale - x.value) < 0.02} onPress={() => p.setFontScale(x.value)} testID={`button-settings-size-${x.label.toLowerCase()}`} />)}
          <Tap onPress={() => { const i = TEXT_SIZES.findIndex(x => x.value > p.fontScale + 0.01); if (i >= 0) p.setFontScale(TEXT_SIZES[i].value); }} testID="button-settings-text-increase" accessibilityLabel="Larger" style={s.round}><Feather name="plus" size={16} color={c.foreground} /></Tap>
        </View>
        <Text style={{ fontFamily: fonts.serif, fontSize: 18 * p.fontScale, lineHeight: 30 * p.fontScale, color: c.foreground }}>{p.sn(es ? 'Porque de tal manera amó Yahawah al mundo…' : 'For Yahawah so loved the world…')}</Text>
      </Card>

      <Card style={{ gap: 10 }}>
        <SectionLabel>{t.audio}</SectionLabel>
        <Text style={[s.label, { color: c.foreground }]}>{t.ttsVoice}</Text>
        <Text style={[s.small, { color: c.mutedForeground }]}>{t.ttsVoiceDesc}</Text>
        {TTS_VOICES.map(v => (
          <Tap key={v} onPress={() => void preview(v)} testID={`button-voice-${v}`} accessibilityLabel={`${t[`voice${VOICE_KEYS[v]}`]}, ${t[`voice${VOICE_KEYS[v]}Desc`]}`}
            style={[s.voice, { borderColor: p.ttsVoice === v ? c.primary : c.border, backgroundColor: p.ttsVoice === v ? c.secondary : c.card }]}>
            <View style={{ flex: 1 }}>
              <Text style={[s.label, { color: c.foreground }]}>{t[`voice${VOICE_KEYS[v]}`]}</Text>
              <Text style={[s.small, { color: c.mutedForeground }]}>{t[`voice${VOICE_KEYS[v]}Desc`]}</Text>
            </View>
            <Feather name={previewing === v ? 'loader' : p.ttsVoice === v ? 'check-circle' : 'play-circle'} size={18} color={p.ttsVoice === v ? c.primary : c.mutedForeground} />
          </Tap>
        ))}
        <Text style={[s.label, { color: c.foreground, marginTop: 6 }]}>{t.ttsSpeed}</Text>
        <View style={s.wrap}>{TTS_SPEEDS.map(r => <Chip key={r} label={`${r}x`} selected={p.ttsRate === r} onPress={() => p.setTtsRate(r)} testID={`button-speed-${r}`} />)}</View>
      </Card>

      <Card style={{ gap: 10 }}>
        <SectionLabel>{t.notifications}</SectionLabel>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Text style={[s.label, { color: c.foreground }]}>{t.pushNotifications}</Text>
            <Text style={[s.small, { color: c.mutedForeground }]}>
              {!push.data ? '…' : !push.data.supported ? (push.data.reason ?? t.pushUnsupported)
                : push.data.permission === 'denied' ? (es ? 'Las notificaciones están bloqueadas en Ajustes del dispositivo.' : 'Notifications are blocked in device Settings.')
                : push.data.registered ? t.pushEnabled : (push.data.reason ?? t.pushDisabled)}
            </Text>
          </View>
          <Switch value={!!push.data?.registered} disabled={!push.data?.supported || !user || pushBusy} onValueChange={v => void togglePush(v)}
            trackColor={{ true: c.primary, false: c.border }} testID="switch-push" accessibilityLabel={t.pushNotifications} />
        </View>
      </Card>

      <Card style={{ gap: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <SectionLabel style={{ marginBottom: 0 }}>{t.shareVerseImages}</SectionLabel>
          <Text style={[s.badge, { backgroundColor: c.primary, color: c.primaryForeground }]}>{t.newFeature}</Text>
        </View>
        <Text style={[s.small, { color: c.foreground }]}>{t.shareVerseImagesDesc}</Text>
        <Text style={[s.small, { color: c.mutedForeground }]}>{t.shareVerseImagesHint}</Text>
      </Card>
    </>
  );
}

function GuideTab({ es }: { es: boolean }) {
  const c = useColors();
  const g = guideText[es ? 'es' : 'en'];
  const [open, setOpen] = useState<string | null>('start');
  const sections: { id: string; title: string; body: Record<string, unknown> }[] = [
    { id: 'start', title: g.sections.start, body: g.gettingStarted }, { id: 'reader', title: g.sections.reader, body: g.bibleReader },
    { id: 'study', title: g.sections.study, body: g.studyTools }, { id: 'history', title: g.sections.history, body: g.historyFeatures },
    { id: 'language', title: g.sections.language, body: g.languageTools }, { id: 'lifestyle', title: g.sections.lifestyle, body: g.lifestyleTools },
    { id: 'daily', title: g.sections.daily, body: g.dailyFeatures }, { id: 'community', title: g.sections.community, body: g.communitySection },
    { id: 'customize', title: g.sections.customize, body: g.customizing },
  ];
  const skip = /Label$|^scrollMore$|^pageContent$|^addNote$|^removeHighlight$/;
  return (
    <View style={{ gap: 10 }}>
      <Text style={[s.h1, { color: c.foreground }]}>{g.guideTitle}</Text>
      <Text style={[s.small, { color: c.mutedForeground }]}>{g.guideSubtitle}</Text>
      {sections.map(sec => (
        <Card key={sec.id} style={{ paddingVertical: 4 }}>
          <Tap onPress={() => setOpen(o => o === sec.id ? null : sec.id)} testID={`guide-${sec.id}`} accessibilityState={{ expanded: open === sec.id }} style={s.guideHead}>
            <Text style={[s.guideTitle, { color: c.foreground }]}>{sec.title}</Text>
            <Feather name={open === sec.id ? 'chevron-up' : 'chevron-down'} size={18} color={c.mutedForeground} />
          </Tap>
          {open === sec.id ? (
            <View style={{ gap: 8, paddingBottom: 12 }}>
              {Object.entries(sec.body).map(([k, v]) => {
                if (skip.test(k) || k.endsWith('Desc') && typeof sec.body[k.slice(0, -4)] === 'string') return null;
                if (Array.isArray(v)) return <View key={k} style={{ gap: 4 }}>{v.map((x, i) => <Text key={i} style={[s.small, { color: c.foreground }]}>{'\u2022  '}{String(x)}</Text>)}</View>;
                if (typeof v !== 'string') return null;
                const desc = sec.body[`${k}Desc`];
                if (typeof desc === 'string') return <View key={k} style={[s.feature, { borderColor: c.border }]}><Text style={[s.label, { color: c.primary }]}>{v}</Text><Text style={[s.small, { color: c.foreground }]}>{desc}</Text></View>;
                const heading = k !== 'intro' && v.length < 48 && !/[.!?]$/.test(v);
                return <Text key={k} style={heading ? [s.label, { color: c.foreground, marginTop: 4 }] : [s.small, { color: c.foreground }]}>{v}</Text>;
              })}
            </View>
          ) : null}
        </Card>
      ))}
    </View>
  );
}

function LayoutTab({ t, es }: { t: Record<string, string>; es: boolean }) {
  const c = useColors();
  const { user } = useAuth();
  const qc = useQueryClient();
  const l = useLayout();
  const [saving, setSaving] = useState(false);
  const visibleCount = ALL_PANELS.length - l.hidden.size;
  const saveDefault = async () => {
    setSaving(true);
    try { await api('/api/admin/default-layout', { method: 'POST', json: { order: l.order, hidden: Array.from(l.hidden) } }); void qc.invalidateQueries({ queryKey: ['default-layout'] }); Alert.alert(t.defaultSaved); }
    catch { Alert.alert(t.defaultFailed); } finally { setSaving(false); }
  };
  return (
    <View style={{ gap: 10 }}>
      <SectionLabel>{t.navPanels}</SectionLabel>
      <Text style={[s.small, { color: c.mutedForeground }]}>{es ? 'Usa las flechas para reordenar y el ojo para mostrar u ocultar. El orden se aplica a la Biblioteca.' : 'Use the arrows to reorder and the eye to show or hide. The order applies to the Library.'}</Text>
      <Text style={[s.small, { color: c.mutedForeground }]}>{visibleCount} {t.of} {ALL_PANELS.length} {t.visible}</Text>
      <Card style={{ paddingVertical: 0 }}>
        {l.order.map((id, i) => {
          const panel = ALL_PANELS.find(x => x.id === id)!;
          const hidden = l.hidden.has(id);
          return (
            <View key={id} style={[s.layoutRow, { borderBottomColor: c.border, opacity: hidden ? 0.5 : 1 }]} testID={`layout-row-${id}`}>
              <Feather name={panel.icon} size={16} color={c.primary} />
              <View style={{ flex: 1 }}>
                <Text style={[s.label, { color: c.foreground }]} numberOfLines={1}>{es ? panel.titleEs : panel.title}</Text>
                {panel.fixed ? <Text style={[s.small, { color: c.mutedForeground }]}>{t.alwaysVisible}</Text> : null}
              </View>
              <Tap onPress={() => l.moveUp(id)} disabled={i === 0} testID={`button-move-up-${id}`} accessibilityLabel={`Move ${panel.title} up`} style={s.iconBtn}><Feather name="chevron-up" size={18} color={i === 0 ? c.border : c.foreground} /></Tap>
              <Tap onPress={() => l.moveDown(id)} disabled={i === l.order.length - 1} testID={`button-move-down-${id}`} accessibilityLabel={`Move ${panel.title} down`} style={s.iconBtn}><Feather name="chevron-down" size={18} color={i === l.order.length - 1 ? c.border : c.foreground} /></Tap>
              <Tap onPress={() => l.toggleVisibility(id)} disabled={panel.fixed} testID={`button-toggle-${id}`} accessibilityLabel={`${hidden ? 'Show' : 'Hide'} ${panel.title}`} style={s.iconBtn}>
                <Feather name={panel.fixed ? 'lock' : hidden ? 'eye-off' : 'eye'} size={17} color={c.mutedForeground} />
              </Tap>
            </View>
          );
        })}
      </Card>
      <Text style={[s.small, { color: c.mutedForeground }]}>{t.changesSaved}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Button small variant="outline" icon="rotate-ccw" title={t.resetDefault} disabled={l.isDefault} onPress={l.resetLayout} testID="button-reset-layout" />
        {user?.isAdmin ? <Button small icon="save" title={saving ? t.saving : t.setDefaultAll} loading={saving} onPress={() => void saveDefault()} testID="button-save-default-layout" /> : null}
      </View>
      <Button small variant="ghost" icon="grid" title={es ? 'Ver Biblioteca' : 'Open Library'} onPress={() => router.navigate('/library')} testID="button-open-library" style={{ alignSelf: 'flex-start' }} />
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  small: { fontFamily: fonts.sans, fontSize: 13.5, lineHeight: 19 },
  label: { fontFamily: fonts.sansSemi, fontSize: 14.5 },
  h1: { fontFamily: fonts.serifSemi, fontSize: 22 },
  swatch: { width: 38, height: 38, borderRadius: 19, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
  round: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  voice: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 10, padding: 12, minHeight: 48 },
  badge: { fontFamily: fonts.sansBold, fontSize: 10, textTransform: 'uppercase', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8, overflow: 'hidden' },
  guideHead: { flexDirection: 'row', alignItems: 'center', minHeight: 48 },
  guideTitle: { flex: 1, fontFamily: fonts.serifSemi, fontSize: 16.5 },
  feature: { borderLeftWidth: 2, paddingLeft: 10, gap: 2 },
  layoutRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth },
  iconBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
});
