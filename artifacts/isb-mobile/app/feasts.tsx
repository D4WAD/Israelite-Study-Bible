import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import { Feather } from '@expo/vector-icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/account-auth';
import { errorMessage } from '@/lib/data';
import { EditScope, EditToggle, EditableText, ScriptureRefs, fmt, useDeep, useWeb } from '@/lib/study';
import { getLocalizedFeasts, type LocalizedFeast } from '@/lib/content/feasts-data';
import {
  DEFAULT_SETTINGS, getAllFeastsForMonth, getHebrewMonths, getLeviticalFeasts, getLunarSabbaths, getMoonTypeLabel, getSabbathTypeLabel,
  getUpcomingFeasts, getWeeklySabbaths, type CalendarSettings, type FeastDate, type MoonType, type SabbathType,
} from '@/lib/content/hebrew-calendar';
import { applyCustomFeastOverrides, matchCustomToLevitical, translateFeastDesc, translateFeastName } from '@/lib/content/feasts-helpers';
import { formatSunsetTime, getSunsetTime } from '@/lib/content/sunset-calculator';
import { PanelGate } from '@/components/PanelGate';
import { Button, Card, Chip, Field, Header, SearchField, Segmented, Sheet, Tap } from '@/components/ui';

interface CustomFeast { id: number; name: string; hebrewName: string | null; date: string; endDate: string | null; description: string | null }
type LatLng = { lat: number; lng: number };
const SETTINGS_KEY = 'isb_calendar_settings';
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const validDate = (s: string) => DATE_RE.test(s) && !isNaN(new Date(s + 'T00:00:00').getTime());

function useTypeColor() {
  const c = useColors();
  return (t: string) => t === 'sabbath' ? c.hlPurple : t === 'spring' ? c.hlGreen : t === 'fall' ? c.hlOrange : t === 'custom' ? c.hlPink : c.hlBlue;
}

/** Native equivalent of web hooks/use-location: same storage keys, same server sync. */
function useDeviceLocation() {
  const { lang: locLang } = useWeb(); const esRef = React.useRef(false); esRef.current = locLang === 'es';
  const { user } = useAuth();
  const [state, setState] = useState<'disabled' | 'loading' | 'enabled' | 'denied'>('disabled');
  const [loc, setLoc] = useState<LatLng | null>(null);
  useEffect(() => { void AsyncStorage.multiGet(['isb-location-enabled', 'isb-location-lat', 'isb-location-lng']).then(([[, e], [, la], [, ln]]) => {
    const lat = parseFloat(la ?? ''), lng = parseFloat(ln ?? '');
    if (e === 'true' && !isNaN(lat) && !isNaN(lng)) { setLoc({ lat, lng }); setState('enabled'); }
  }); }, []);
  const sync = useCallback((body: Record<string, unknown>) => { if (user) void api('/api/user-location', { method: 'POST', json: body }).catch(() => undefined); }, [user]);
  const enable = useCallback(async () => {
    setState('loading');
    try {
      const p = await Location.requestForegroundPermissionsAsync();
      if (!p.granted) { setState('denied'); return; }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const { latitude: lat, longitude: lng } = pos.coords;
      await AsyncStorage.multiSet([['isb-location-enabled', 'true'], ['isb-location-lat', String(lat)], ['isb-location-lng', String(lng)]]);
      setLoc({ lat, lng }); setState('enabled');
      sync({ lat, lng, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone });
    } catch { setState('disabled'); Alert.alert(esRef.current ? 'No se pudo obtener la ubicación' : 'Could not get location'); }
  }, [sync]);
  const disable = useCallback(() => {
    void AsyncStorage.multiRemove(['isb-location-enabled', 'isb-location-lat', 'isb-location-lng']);
    setLoc(null); setState('disabled'); sync({ lat: null, lng: null });
  }, [sync]);
  return { state, loc, enable, disable };
}

function FeastCard({ f, index, date, loc }: { f: LocalizedFeast; index: number; date?: { date: Date; endDate?: Date }; loc: LatLng | null }) {
  const c = useColors(); const tone = useTypeColor(); const { w, lang } = useWeb(); const t = w.feasts; const locale = lang === 'es' ? 'es-ES' : 'en-US';
  const [open, setOpen] = useState(false);
  const sun = useMemo(() => {
    if (!loc || !date) return null;
    const eve = new Date(date.date); eve.setDate(eve.getDate() - 1);
    return { b: getSunsetTime(loc.lat, loc.lng, eve), e: getSunsetTime(loc.lat, loc.lng, date.endDate ?? date.date) };
  }, [loc, date]);
  const typeLabel = f.type === 'sabbath' ? t.typeSabbath : f.type === 'spring' ? t.typeSpring : f.type === 'fall' ? t.typeFall : t.typeOther;
  return (
    <View style={[s.feast, { backgroundColor: c.card, borderColor: c.border, borderLeftColor: tone(f.type) }]} testID={`feast-card-${index}`}>
      <Tap onPress={() => setOpen(o => !o)} testID={`feast-toggle-${index}`} style={{ padding: 14, gap: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={{ flex: 1 }}><EditableText sectionId={`feast-${f.id}-name`} value={f.name} style={[s.h, { color: c.foreground }]} /></View>
          <Text style={[s.tag, { backgroundColor: tone(f.type), color: c.foreground }]}>{typeLabel}</Text>
          <Feather name={open ? 'chevron-up' : 'chevron-down'} size={18} color={c.mutedForeground} />
        </View>
        <Text style={[s.meta, { color: c.mutedForeground }]}>{f.hebrewName}  |  {f.date}</Text>
        {date ? <Text style={[s.metaB, { color: c.primary }]}>{date.endDate ? `${date.date.toLocaleDateString(locale, { month: 'long', day: 'numeric' })} – ${date.endDate.toLocaleDateString(locale, { month: 'long', day: 'numeric', year: 'numeric' })}` : date.date.toLocaleDateString(locale, { month: 'long', day: 'numeric', year: 'numeric' })}</Text> : null}
        {sun && (sun.b || sun.e) ? <Text style={[s.meta, { color: c.mutedForeground }]}><Feather name="sunset" size={11} /> {sun.b ? `${t.feastBeginsAtSundown} ${formatSunsetTime(sun.b, locale)}` : ''}{sun.b && sun.e ? '  |  ' : ''}{sun.e ? `${t.feastEndsAtSundown} ${formatSunsetTime(sun.e, locale)}` : ''}</Text> : null}
      </Tap>
      {open ? (
        <View style={{ padding: 14, paddingTop: 0, gap: 10 }}>
          <EditableText sectionId={`feast-${f.id}-description`} value={f.description} multiline style={[s.body, { color: c.foreground }]} />
          <Text style={[s.body, { color: c.foreground }]}><Text style={{ fontFamily: fonts.sansBold }}>{t.duration}</Text> {f.duration}</Text>
          <Text style={[s.label, { color: c.mutedForeground }]}>{t.observance}</Text>
          {f.observance.map((o, i) => <Text key={i} style={[s.body, { color: c.foreground }]}>•  {o}</Text>)}
          {f.prophetic ? <><Text style={[s.label, { color: c.primary }]}>{t.prophetic}</Text><EditableText sectionId={`feast-${f.id}-prophetic`} value={f.prophetic} multiline style={[s.quote, { color: c.foreground }]} /></> : null}
          {f.notes ? <Text style={[s.meta, { color: c.mutedForeground, fontStyle: 'italic' }]}>{f.notes}</Text> : null}
          <ScriptureRefs label={t.scriptures} refs={f.scriptures} />
        </View>
      ) : null}
    </View>
  );
}

function Upcoming({ settings, custom, loc }: { settings: CalendarSettings; custom: CustomFeast[]; loc: LatLng | null }) {
  const c = useColors(); const tone = useTypeColor(); const qc = useQueryClient(); const { user, ownerKey } = useAuth();
  const { w, lang } = useWeb(); const t = w.feasts; const locale = lang === 'es' ? 'es-ES' : 'en-US';
  const upcoming = useMemo(() => {
    const now = new Date(); const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const end = new Date(today); end.setDate(end.getDate() + 7);
    const base = getUpcomingFeasts(settings, 7);
    let all: FeastDate[];
    if (custom.some(cf => matchCustomToLevitical(cf.name) !== null)) {
      all = applyCustomFeastOverrides(getLeviticalFeasts(now.getFullYear(), settings.moonType), custom);
      if (settings.sabbathType === 'lunar') all.push(...getLunarSabbaths(now.getFullYear(), settings.moonType));
      all.push(...base.filter(f => f.type === 'sabbath'));
    } else all = applyCustomFeastOverrides(base, custom);
    return all.filter(f => f.gregorianDate >= today && f.gregorianDate <= end).sort((a, b) => a.gregorianDate.getTime() - b.gregorianDate.getTime());
  }, [settings, custom]);
  const diff = (d: Date) => { const a = new Date(); a.setHours(0, 0, 0, 0); const b = new Date(d); b.setHours(0, 0, 0, 0); return Math.round((b.getTime() - a.getTime()) / 86400000); };
  const notify = useMutation({
    mutationFn: () => api('/api/feast-notifications', { method: 'POST', json: { feasts: upcoming.slice(0, 10).map(f => { const n = diff(f.gregorianDate); return {
      name: f.name, hebrewName: f.hebrewName, date: f.gregorianDate.toLocaleDateString(locale, { month: 'long', day: 'numeric', year: 'numeric' }), description: f.description,
      timeLabel: n === 0 ? t.todayLower : n === 1 ? t.tomorrowLower : fmt(t.inDaysLower, { n }) }; }) } }),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['notifications', ownerKey] }); Alert.alert(lang === 'es' ? 'Recordatorios de fiestas enviados a tus notificaciones' : 'Feast reminders sent to your notifications'); },
    onError: () => Alert.alert(lang === 'es' ? 'Inicia sesión para recibir notificaciones' : 'Sign in to receive notifications'),
  });
  if (!upcoming.length) return null;
  return (
    <Card style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Feather name="bell" size={16} color={c.primary} />
        <Text style={[s.h, { color: c.foreground, flex: 1 }]}>{t.upcomingFeasts}</Text>
        {user ? <Button small variant="ghost" icon="bell" title={notify.isPending ? t.sending : t.sendReminders} disabled={notify.isPending} onPress={() => notify.mutate()} testID="button-send-feast-notifications" /> : null}
      </View>
      {upcoming.slice(0, 5).map((f, i) => {
        const n = diff(f.gregorianDate);
        let sunset = '';
        if (loc) {
          if (f.feastId === 'weekly-sabbath') {
            const fri = new Date(f.gregorianDate); fri.setDate(fri.getDate() - 1);
            const a = getSunsetTime(loc.lat, loc.lng, fri), b = getSunsetTime(loc.lat, loc.lng, f.gregorianDate);
            sunset = [a ? `${t.sundownFri} ${formatSunsetTime(a, locale)}` : '', b ? `${t.sundownSat} ${formatSunsetTime(b, locale)}` : ''].filter(Boolean).join(' – ');
          } else { const eve = new Date(f.gregorianDate); eve.setDate(eve.getDate() - 1); const a = getSunsetTime(loc.lat, loc.lng, eve); if (a) sunset = formatSunsetTime(a, locale); }
        }
        return (
          <View key={`${f.feastId}-${i}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={[s.dot, { backgroundColor: tone(f.type) }]} />
            <View style={{ flex: 1 }}><Text style={[s.name, { color: c.foreground }]}>{translateFeastName(f.name, lang)}</Text>{sunset ? <Text style={[s.meta, { color: c.mutedForeground }]}>{sunset}</Text> : null}</View>
            <Text style={[s.meta, { color: c.mutedForeground }]}>{f.gregorianDate.toLocaleDateString(locale, { month: 'short', day: 'numeric' })}</Text>
            <Text style={[s.tag, { backgroundColor: n === 0 ? c.hlGreen : n <= 2 ? c.hlOrange : c.muted, color: c.foreground }]}>{n === 0 ? t.today : n === 1 ? t.tomorrow : fmt(t.inDays, { n })}</Text>
          </View>
        );
      })}
    </Card>
  );
}

function SettingsPanel({ settings, onChange, location }: { settings: CalendarSettings; onChange: (s: CalendarSettings) => void; location: ReturnType<typeof useDeviceLocation> }) {
  const c = useColors(); const { w, lang } = useWeb(); const t = w.feasts; const locale = lang === 'es' ? 'es-ES' : 'en-US';
  const [secure, setSecure] = useState(false);
  const sunset = location.loc ? getSunsetTime(location.loc.lat, location.loc.lng, new Date()) : null;
  const moons: [MoonType, string][] = [['dark', t.darkMoonFull], ['waxing_crescent', t.waxingCrescentFull], ['lighted', t.lightedMoonFull]];
  const sabs: [SabbathType, string][] = [['saturday', t.saturdayFull], ['lunar', t.lunarFull]];
  return (
    <Card style={{ gap: 10 }}>
      <Text style={[s.h, { color: c.foreground }]}>{t.calendarSettings}</Text>
      <Text style={[s.label, { color: c.mutedForeground }]}>{t.moonReckoning}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{moons.map(([v, l]) => <Chip key={v} label={l} selected={settings.moonType === v} onPress={() => onChange({ ...settings, moonType: v })} testID={`option-${v}-moon`} />)}</View>
      <Text style={[s.label, { color: c.mutedForeground }]}>{t.sabbathReckoning}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{sabs.map(([v, l]) => <Chip key={v} label={l} selected={settings.sabbathType === v} onPress={() => onChange({ ...settings, sabbathType: v })} testID={`option-${v}-sabbath`} />)}</View>
      <Text style={[s.meta, { color: c.mutedForeground }]}>{settings.moonType === 'dark' ? t.darkMoonDesc : settings.moonType === 'waxing_crescent' ? t.waxingCrescentDesc : t.lightedMoonDesc}{settings.sabbathType === 'lunar' ? ` ${t.lunarSabbathDesc}` : ''}</Text>
      <View style={[s.divider, { backgroundColor: c.border }]} />
      <Text style={[s.h, { color: c.foreground }]}>{t.locationServices}</Text>
      {location.state === 'enabled' && location.loc ? <>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}><Text style={[s.name, { color: c.primary, flex: 1 }]}>{t.locationEnabled}</Text><Button small variant="ghost" title={t.disableLocation} onPress={location.disable} testID="button-disable-location" /></View>
        {sunset ? <Text style={[s.meta, { color: c.foreground }]}>{t.sundownToday}: {formatSunsetTime(sunset, locale)}</Text> : null}
      </> : location.state === 'loading' ? <Text style={[s.meta, { color: c.mutedForeground }]}>{t.updatingLocation}</Text>
        : location.state === 'denied' ? <View style={{ gap: 6 }}><Text style={[s.meta, { color: c.destructive }]}>{t.locationDenied}</Text><Button small variant="outline" icon="settings" title={lang === 'es' ? 'Abrir Ajustes' : 'Open Settings'} onPress={() => void Linking.openSettings()} testID="button-location-settings" /></View>
        : <View style={{ gap: 6 }}><Text style={[s.meta, { color: c.mutedForeground }]}>{t.locationHint}</Text><Button small variant="outline" icon="map-pin" title={t.enableLocation} onPress={() => setSecure(true)} testID="button-enable-location" /></View>}
      <Sheet visible={secure} onClose={() => setSecure(false)} title={t.locationSecureTitle} testID="location-secure">
        <View style={{ gap: 10 }}>
          <Text style={[s.body, { color: c.mutedForeground }]}>{t.locationSecureBody}</Text>
          {[t.locationSecureBullet1, t.locationSecureBullet2, t.locationSecureBullet3, t.locationSecureBullet4].map((b, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: 8 }}><Feather name="shield" size={14} color={c.primary} style={{ marginTop: 3 }} /><Text style={[s.body, { color: c.foreground, flex: 1 }]}>{b}</Text></View>
          ))}
          <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'flex-end' }}>
            <Button variant="outline" title={t.locationSecureCancel} onPress={() => setSecure(false)} testID="button-location-cancel" />
            <Button icon="map-pin" title={t.locationSecureContinue} onPress={() => { setSecure(false); void location.enable(); }} testID="button-location-continue" />
          </View>
        </View>
      </Sheet>
    </Card>
  );
}

function CalendarView({ settings, custom }: { settings: CalendarSettings; custom: CustomFeast[] }) {
  const c = useColors(); const tone = useTypeColor(); const { w, lang } = useWeb(); const t = w.feasts; const es = lang === 'es';
  const now = new Date();
  const [y, setY] = useState(now.getFullYear()); const [m, setM] = useState(now.getMonth()); const [sel, setSel] = useState<number | null>(null);
  const prev = () => { setSel(null); if (m === 0) { setM(11); setY(y - 1); } else setM(m - 1); };
  const next = () => { setSel(null); if (m === 11) { setM(0); setY(y + 1); } else setM(m + 1); };
  const feasts = useMemo(() => {
    const cal = getAllFeastsForMonth(y, m, settings);
    if (!custom.some(cf => matchCustomToLevitical(cf.name) !== null)) return applyCustomFeastOverrides(cal, custom).sort((a, b) => a.gregorianDate.getTime() - b.gregorianDate.getTime());
    const o = applyCustomFeastOverrides(getLeviticalFeasts(y, settings.moonType), custom);
    if (settings.sabbathType === 'lunar') o.push(...getLunarSabbaths(y, settings.moonType));
    return o.filter(f => f.gregorianDate.getFullYear() === y && f.gregorianDate.getMonth() === m).sort((a, b) => a.gregorianDate.getTime() - b.gregorianDate.getTime());
  }, [y, m, settings, custom]);
  const sats = useMemo(() => settings.sabbathType === 'saturday' ? getWeeklySabbaths(y, m) : [], [y, m, settings.sabbathType]);
  const hms = useMemo(() => getHebrewMonths(y, settings.moonType), [y, settings.moonType]);
  const first = new Date(y, m, 1).getDay(); const days = new Date(y, m + 1, 0).getDate();
  const heb = (d: number) => { const dt = new Date(y, m, d); for (const h of hms) if (dt >= h.startDate && dt <= h.endDate) return { month: h.name, day: Math.round((dt.getTime() - h.startDate.getTime()) / 86400000) + 1 }; return null; };
  const forDay = (d: number) => feasts.filter(f => f.gregorianDate.getDate() === d);
  const isSab = (d: number) => settings.sabbathType === 'saturday' ? sats.some(x => x.getDate() === d) : feasts.some(f => f.gregorianDate.getDate() === d && f.isLunarSabbath);
  const isToday = (d: number) => y === now.getFullYear() && m === now.getMonth() && d === now.getDate();
  const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  const sf = sel ? forDay(sel) : []; const sh = sel ? heb(sel) : null; const ss = sel ? isSab(sel) : false;
  return (
    <View style={{ gap: 10 }} testID="calendar-view">
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Tap onPress={prev} testID="button-prev-month" style={s.nav}><Feather name="chevron-left" size={22} color={c.foreground} /></Tap>
        <View style={{ flex: 1, alignItems: 'center' }}><Text style={[s.h, { color: c.foreground }]}>{t.months[m]} {y}</Text>
          <Tap onPress={() => { setY(now.getFullYear()); setM(now.getMonth()); setSel(null); }} testID="button-go-today"><Text style={[s.meta, { color: c.primary }]}>{t.today}</Text></Tap></View>
        <Tap onPress={next} testID="button-next-month" style={s.nav}><Feather name="chevron-right" size={22} color={c.foreground} /></Tap>
      </View>
      <View style={[s.grid, { borderColor: c.border, backgroundColor: c.border }]}>
        {t.days.map((d: string) => <View key={d} style={[s.cell, s.dow, { backgroundColor: c.muted }]}><Text style={[s.tiny, { color: c.mutedForeground }]}>{d}</Text></View>)}
        {cells.map((d, i) => {
          if (!d) return <View key={`e${i}`} style={[s.cell, { backgroundColor: c.background }]} />;
          const df = forDay(d); const sab = isSab(d); const h = heb(d);
          return (
            <Tap key={d} onPress={() => setSel(sel === d ? null : d)} testID={`calendar-day-${d}`} haptic={false}
              style={[s.cell, { backgroundColor: sel === d ? c.secondary : c.card }, isToday(d) && { borderWidth: 2, borderColor: c.primary }]}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={[s.dayNum, { color: isToday(d) ? c.primary : c.foreground }]}>{d}</Text>
                {h ? <Text style={[s.tiny, { color: c.mutedForeground }]}>{h.day}</Text> : null}
              </View>
              {sab && !df.some(f => f.isLunarSabbath) ? <View style={[s.pill, { backgroundColor: c.hlPurple }]}><Text style={[s.micro, { color: c.foreground }]} numberOfLines={1}>{es ? 'Shabat' : 'Sabbath'}</Text></View> : null}
              {df.slice(0, 2).map((f, fi) => <View key={fi} style={[s.pill, { backgroundColor: tone(f.type) }]}><Text style={[s.micro, { color: c.foreground }]} numberOfLines={1}>{translateFeastName(f.name, lang).replace(/\(.*\)/, '').trim()}</Text></View>)}
              {df.length > 2 ? <Text style={[s.micro, { color: c.mutedForeground }]}>+{df.length - 2}</Text> : null}
            </Tap>
          );
        })}
      </View>
      {sel ? (
        <Card style={{ gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ flex: 1 }}><Text style={[s.h, { color: c.foreground }]}>{t.months[m]} {sel}, {y}</Text>{sh ? <Text style={[s.meta, { color: c.mutedForeground }]}>{sh.month}, {es ? 'Día' : 'Day'} {sh.day}</Text> : null}</View>
            <Tap onPress={() => setSel(null)} testID="button-close-day" accessibilityLabel="Close"><Feather name="x" size={18} color={c.mutedForeground} /></Tap>
          </View>
          {ss && !sf.some(f => f.isLunarSabbath) ? <Text style={[s.name, { color: c.foreground, backgroundColor: c.hlPurple, padding: 8, borderRadius: 8 }]}>{es ? (settings.sabbathType === 'lunar' ? 'Shabat Lunar' : 'Shabat Semanal (Shabbat)') : (settings.sabbathType === 'lunar' ? 'Lunar Sabbath' : 'Weekly Sabbath (Shabbat)')}</Text> : null}
          {sf.length ? sf.map((f, i) => (
            <View key={i} style={[s.dayFeast, { borderLeftColor: tone(f.type), backgroundColor: c.muted }]}>
              <Text style={[s.name, { color: c.foreground }]}>{translateFeastName(f.name, lang)} <Text style={[s.meta, { color: c.mutedForeground }]}>{f.hebrewName}</Text></Text>
              <Text style={[s.meta, { color: c.foreground }]}>{translateFeastDesc(f.description, lang)}</Text>
            </View>
          )) : !ss ? <Text style={[s.meta, { color: c.mutedForeground }]}>{es ? 'No hay fiestas este día' : 'No feasts on this day'}</Text> : null}
        </Card>
      ) : null}
    </View>
  );
}

type Draft = { name: string; hebrewName: string; date: string; endDate: string; description: string };
const empty: Draft = { name: '', hebrewName: '', date: '', endDate: '', description: '' };

function FeastForm({ d, set, withHebrew }: { d: Draft; set: (d: Draft) => void; withHebrew?: boolean }) {
  const { w } = useWeb(); const t = w.feasts;
  return (
    <View style={{ gap: 8 }}>
      <Field value={d.name} onChangeText={v => set({ ...d, name: v })} placeholder={`${t.feastName} *`} testID="input-feast-name" />
      {withHebrew ? <Field value={d.hebrewName} onChangeText={v => set({ ...d, hebrewName: v })} placeholder={`${t.hebrewName} (e.g. Yom HaZikaron)`} testID="input-feast-hebrew-name" /> : null}
      <Field value={d.date} onChangeText={v => set({ ...d, date: v })} placeholder={`${t.feastDate} * (YYYY-MM-DD)`} keyboardType="numbers-and-punctuation" maxLength={10} testID="input-feast-date" />
      <Field value={d.endDate} onChangeText={v => set({ ...d, endDate: v })} placeholder={`${t.endDateOptional} (YYYY-MM-DD)`} keyboardType="numbers-and-punctuation" maxLength={10} testID="input-feast-end-date" />
      <Field value={d.description} onChangeText={v => set({ ...d, description: v })} placeholder={t.descriptionPlaceholder} multiline testID="input-feast-description" />
    </View>
  );
}

function CustomRow({ f }: { f: CustomFeast }) {
  const c = useColors(); const qc = useQueryClient(); const { ownerKey } = useAuth(); const { w, lang } = useWeb(); const t = w.feasts; const locale = lang === 'es' ? 'es-ES' : 'en-US';
  const [edit, setEdit] = useState<Draft | null>(null);
  const key = ['custom-feasts', ownerKey];
  const upd = useMutation({ mutationFn: (d: Draft) => api(`/api/custom-feasts/${f.id}`, { method: 'PATCH', json: { name: d.name, date: d.date, endDate: d.endDate || null, description: d.description || null } }),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: key }); setEdit(null); Alert.alert(t.feastUpdated); }, onError: () => Alert.alert(t.failedUpdate) });
  const del = useMutation({ mutationFn: () => api(`/api/custom-feasts/${f.id}`, { method: 'DELETE' }), onSuccess: () => { void qc.invalidateQueries({ queryKey: key }); Alert.alert(t.customFeastRemoved); }, onError: e => Alert.alert(errorMessage(e)) });
  const fd = (s: string) => new Date(s + 'T00:00:00').toLocaleDateString(locale, { month: 'short', day: 'numeric', year: 'numeric' });
  if (edit) return (
    <View style={{ gap: 8, paddingVertical: 8 }}>
      <FeastForm d={edit} set={setEdit} />
      <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'flex-end' }}>
        <Button small variant="ghost" title={w.common.cancel} onPress={() => setEdit(null)} testID={`button-cancel-edit-${f.id}`} />
        <Button small icon="check" title={upd.isPending ? t.saving : w.common.save} disabled={!edit.name.trim() || !validDate(edit.date) || (!!edit.endDate && !validDate(edit.endDate)) || upd.isPending} onPress={() => upd.mutate(edit)} testID={`button-save-feast-${f.id}`} />
      </View>
    </View>
  );
  return (
    <View style={[s.crow, { borderColor: c.border }]} testID={`custom-feast-${f.id}`}>
      <View style={{ flex: 1 }}>
        <Text style={[s.name, { color: c.foreground }]}>{f.name}{matchCustomToLevitical(f.name) ? <Text style={{ color: c.primary, fontSize: 11 }}>  {t.overrides}</Text> : null}</Text>
        <Text style={[s.meta, { color: c.mutedForeground }]}>{fd(f.date)}{f.endDate ? ` – ${fd(f.endDate)}` : ''}</Text>
      </View>
      <Tap onPress={() => setEdit({ name: f.name, hebrewName: f.hebrewName ?? '', date: f.date, endDate: f.endDate ?? '', description: f.description ?? '' })} testID={`button-edit-feast-${f.id}`} style={s.nav} accessibilityLabel="Edit"><Feather name="edit-2" size={16} color={c.mutedForeground} /></Tap>
      <Tap onPress={() => Alert.alert(w.common.delete, f.name, [{ text: w.common.cancel, style: 'cancel' }, { text: w.common.delete, style: 'destructive', onPress: () => del.mutate() }])} disabled={del.isPending} testID={`button-delete-feast-${f.id}`} style={s.nav} accessibilityLabel="Delete"><Feather name="trash-2" size={16} color={c.destructive} /></Tap>
    </View>
  );
}

export default function Feasts() {
  const c = useColors(); const qc = useQueryClient(); const { user, ownerKey } = useAuth(); const { w, lang } = useWeb(); const t = w.feasts;
  const [settings, setSettings] = useState<CalendarSettings>(DEFAULT_SETTINGS);
  const [tab, setTab] = useState<'calendar' | 'list'>('calendar');
  const [showSettings, setShowSettings] = useState(false);
  const [q, setQ] = useState(''); const [edit, setEdit] = useState(false);
  const [adding, setAdding] = useState(false); const [draft, setDraft] = useState<Draft>(empty); const [importing, setImporting] = useState(false);
  const location = useDeviceLocation();
  useEffect(() => { void AsyncStorage.getItem(SETTINGS_KEY).then(v => { if (!v) return; try { const p = JSON.parse(v); setSettings({ ...DEFAULT_SETTINGS, ...p }); } catch { /* keep defaults */ } }); }, []);
  const changeSettings = (s2: CalendarSettings) => { setSettings(s2); void AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(s2)); };
  const localized = useDeep(() => getLocalizedFeasts(lang), [lang]);
  const key = ['custom-feasts', ownerKey];
  const customQ = useQuery({ queryKey: key, queryFn: () => api<CustomFeast[]>('/api/custom-feasts'), enabled: !!user });
  const custom = useMemo(() => customQ.data ?? [], [customQ.data]);
  const add = useMutation({
    mutationFn: (f: { name: string; hebrewName?: string; date: string; endDate?: string; description?: string }) => api('/api/custom-feasts', { method: 'POST', json: { name: f.name, hebrewName: f.hebrewName || null, date: f.date, endDate: f.endDate || null, description: f.description || null, type: 'custom' } }),
    onSuccess: () => void qc.invalidateQueries({ queryKey: key }),
    onError: () => Alert.alert(t.signInToSave),
  });
  const submit = () => {
    if (!draft.name.trim() || !validDate(draft.date) || (draft.endDate.trim() && !validDate(draft.endDate.trim()))) return Alert.alert(t.nameAndDateRequired);
    add.mutate({ name: draft.name.trim(), hebrewName: draft.hebrewName.trim() || undefined, date: draft.date, endDate: draft.endDate.trim() || undefined, description: draft.description.trim() || undefined }, { onSuccess: () => Alert.alert(t.customFeastAdded) });
    setDraft(empty); setAdding(false);
  };
  const importPhoto = async () => {
    const p = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!p.granted) return Alert.alert(t.failedReadFile);
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], base64: true, quality: 0.6 });
    if (r.canceled || !r.assets[0]?.base64) return;
    setImporting(true);
    try {
      const a = r.assets[0];
      const data = await api<{ feasts?: { name: string; hebrewName?: string; date?: string; description?: string }[]; error?: string }>('/api/feast-photo-import', { method: 'POST', json: { image: `data:${a.mimeType ?? 'image/jpeg'};base64,${a.base64}` } });
      if (data.feasts?.length) {
        for (const f of data.feasts) await add.mutateAsync({ name: f.name, hebrewName: f.hebrewName || undefined, date: f.date || new Date().toISOString().split('T')[0], description: f.description || undefined });
        Alert.alert(fmt(t.importedFeasts, { n: data.feasts.length })); setAdding(false);
      } else Alert.alert(data.error || t.noFeastsInImage);
    } catch { Alert.alert(t.failedProcessImage); } finally { setImporting(false); }
  };
  const filtered = localized.filter(f => { const n = q.trim().toLowerCase(); return !n || f.name.toLowerCase().includes(n) || f.hebrewName.toLowerCase().includes(n) || f.description.toLowerCase().includes(n) || f.date.toLowerCase().includes(n) || f.scriptures.some(x => x.toLowerCase().includes(n)); });
  const dateMap = useMemo(() => {
    const lev = getLeviticalFeasts(new Date().getFullYear(), settings.moonType);
    const o = custom.length ? applyCustomFeastOverrides(lev, custom) : lev;
    const m = new Map<string, { date: Date; endDate?: Date }>();
    for (const f of o) { const e = m.get(f.feastId); if (!e) m.set(f.feastId, { date: f.gregorianDate }); else if (f.gregorianDate > e.date) m.set(f.feastId, { date: e.date, endDate: f.gregorianDate }); }
    return m;
  }, [settings.moonType, custom]);
  const group = (title: string, type: string) => { const l = filtered.filter(f => f.type === type); return l.length ? (
    <View key={type} style={{ gap: 8 }}><Text style={[s.h2, { color: c.foreground }]}>{title}</Text>
      {l.map(f => <FeastCard key={f.id} f={f} index={localized.findIndex(x => x.id === f.id)} date={dateMap.get(f.id)} loc={location.loc} />)}</View>) : null; };
  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <Header back title={t.title} right={<View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}><EditToggle pageId="feasts" value={edit} onChange={setEdit} />
        <Tap onPress={() => setShowSettings(v => !v)} testID="button-toggle-settings" accessibilityLabel={t.calendarSettings} style={s.nav}><Feather name="sliders" size={20} color={showSettings ? c.primary : c.foreground} /></Tap></View>} />
      <PanelGate panel="feasts" needsAccount={false} es={lang === 'es'} label={t.title}>
        <EditScope pageId="feasts" editMode={edit}>
          <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 60, gap: 14 }} keyboardShouldPersistTaps="handled">
            <Text style={[s.body, { color: c.mutedForeground }]}>{t.subtitle}</Text>
            <Text style={[s.meta, { color: c.primary }]}><Feather name="moon" size={11} /> {getMoonTypeLabel(settings.moonType, lang)}  |  {getSabbathTypeLabel(settings.sabbathType, lang)}</Text>
            {showSettings ? <>
              <SettingsPanel settings={settings} onChange={changeSettings} location={location} />
              {user && custom.length ? <Card style={{ gap: 4 }}><Text style={[s.label, { color: c.mutedForeground }]}>{t.yourObservedDates}</Text>{custom.map(f => <CustomRow key={f.id} f={f} />)}</Card> : null}
            </> : null}
            <Upcoming settings={settings} custom={custom} loc={location.loc} />
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
              <View style={{ flex: 1 }}><Segmented options={[{ value: 'calendar', label: t.calendar }, { value: 'list', label: t.feastList }]} value={tab} onChange={setTab} testID="feast-tabs" /></View>
              <Button small variant="outline" icon="plus" title={t.addFeast} onPress={() => user ? setAdding(true) : Alert.alert(t.signInToSave)} testID="button-add-feast" />
            </View>
            {tab === 'calendar' ? <CalendarView settings={settings} custom={custom} /> : <>
              <SearchField value={q} onChangeText={setQ} placeholder={t.searchPlaceholder} testID="input-feast-search" />
              {group(t.weeklySabbath, 'sabbath')}{group(t.springFeasts, 'spring')}{group(t.fallFeasts, 'fall')}{group(t.otherAppointed, 'other')}
              {!filtered.length ? <Text style={[s.body, { color: c.mutedForeground, textAlign: 'center' }]}>No feasts found matching "{q}"</Text> : null}
            </>}
          </ScrollView>
        </EditScope>
      </PanelGate>
      <Sheet visible={adding} onClose={() => setAdding(false)} title={t.addCustomFeast} testID="add-feast">
        <View style={{ gap: 10 }}>
          <Button variant="outline" icon="camera" title={importing ? t.processing : t.importFromPhoto} loading={importing} disabled={importing} onPress={() => void importPhoto()} testID="button-upload-photo" />
          <Text style={[s.meta, { color: c.mutedForeground, textAlign: 'center' }]}>{t.orTypeManually}</Text>
          <FeastForm d={draft} set={setDraft} withHebrew />
          <Button icon="plus" title={t.addFeast} loading={add.isPending} onPress={submit} testID="button-submit-feast" />
        </View>
      </Sheet>
    </View>
  );
}
const s = StyleSheet.create({
  h: { fontFamily: fonts.serifSemi, fontSize: 16.5 },
  h2: { fontFamily: fonts.serifSemi, fontSize: 20, marginTop: 6 },
  body: { fontFamily: fonts.sans, fontSize: 14.5, lineHeight: 22 },
  quote: { fontFamily: fonts.serifItalic, fontSize: 14.5, lineHeight: 22 },
  meta: { fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 18 },
  metaB: { fontFamily: fonts.sansSemi, fontSize: 12.5 },
  label: { fontFamily: fonts.sansSemi, fontSize: 11, letterSpacing: 1, textTransform: 'uppercase' },
  name: { fontFamily: fonts.sansSemi, fontSize: 14 },
  tag: { fontFamily: fonts.sansSemi, fontSize: 10.5, borderRadius: 8, paddingHorizontal: 7, paddingVertical: 2, overflow: 'hidden' },
  tiny: { fontFamily: fonts.sans, fontSize: 10 },
  micro: { fontFamily: fonts.sansSemi, fontSize: 7.5 },
  dayNum: { fontFamily: fonts.sansSemi, fontSize: 12.5 },
  feast: { borderWidth: 1, borderLeftWidth: 4, borderRadius: 12, overflow: 'hidden' },
  dot: { width: 8, height: 8, borderRadius: 4 },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, overflow: 'hidden', gap: StyleSheet.hairlineWidth },
  cell: { width: `${100 / 7 - 0.3}%`, minHeight: 62, padding: 3, gap: 2 },
  dow: { minHeight: 26, alignItems: 'center', justifyContent: 'center' },
  pill: { borderRadius: 3, paddingHorizontal: 2, paddingVertical: 1 },
  nav: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  dayFeast: { borderLeftWidth: 4, borderRadius: 8, padding: 10, gap: 4 },
  crow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth },
});
