import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { useWeb } from '@/lib/study';
import { Button, Card, Header, IconButton, SectionLabel, Tap } from '@/components/ui';

/* Same public radio source as the website's /music page. */
const STREAM_URL = 'https://usa19.fastcast4u.com/truthmuzic';
const API_BASE = 'https://usa19.fastcast4u.com:6310';
const FORECAST_URL = `${API_BASE}/api/v2/forecast/?server=1`;
interface Track { artist: string; title: string; image: string | null; track_length_formatted: string; start_time: string }

function TrackRow({ track, current }: { track: Track; current?: boolean }) {
  const c = useColors();
  return (
    <View style={[styles.track, { backgroundColor: current ? c.secondary : c.card, borderColor: current ? c.primary : c.border }]}>
      {track.image ? <Image source={{ uri: API_BASE + track.image }} style={styles.art} accessibilityLabel={track.title} /> : <View style={[styles.art, { backgroundColor: c.muted, alignItems: 'center', justifyContent: 'center' }]}><Feather name="music" size={18} color={c.primary} /></View>}
      <View style={{ flex: 1 }}>
        <Text numberOfLines={1} style={[styles.tTitle, { color: current ? c.primary : c.foreground }]}>{track.title}</Text>
        <Text numberOfLines={1} style={[styles.tArtist, { color: c.mutedForeground }]}>{track.artist}</Text>
      </View>
      <Text style={[styles.tArtist, { color: c.mutedForeground }]}>{track.track_length_formatted}</Text>
    </View>
  );
}

export default function MusicScreen() {
  const c = useColors();
  const { w } = useWeb();
  const m = w.music;
  const player = useRef<AudioPlayer | null>(null);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [error, setError] = useState<string | null>(null);
  const [current, setCurrent] = useState<Track | null>(null);
  const [upcoming, setUpcoming] = useState<Track[]>([]);
  const [forecastError, setForecastError] = useState(false);

  const fetchForecast = useCallback(async () => {
    try {
      const res = await fetch(FORECAST_URL);
      const data = (await res.json()) as Track[];
      setForecastError(false);
      if (data.length) { setCurrent(data[0]); setUpcoming(data.slice(1, 10)); }
    } catch { setForecastError(true); }
  }, []);
  useEffect(() => { void fetchForecast(); const id = setInterval(fetchForecast, 30_000); return () => clearInterval(id); }, [fetchForecast]);
  useEffect(() => () => { player.current?.remove(); player.current = null; }, []);
  useEffect(() => { if (player.current) player.current.volume = muted ? 0 : volume; }, [muted, volume]);

  const toggle = async () => {
    setError(null);
    if (playing) { player.current?.pause(); player.current?.remove(); player.current = null; setPlaying(false); return; }
    setLoading(true);
    try {
      await setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true });
      const p = createAudioPlayer({ uri: STREAM_URL });
      p.volume = muted ? 0 : volume;
      player.current = p;
      const sub = p.addListener('playbackStatusUpdate', s => {
        if (s.playing) { setPlaying(true); setLoading(false); }
        if (s.isLoaded === false && !s.playing && !s.isBuffering) { /* still connecting */ }
      });
      p.play();
      setTimeout(() => { if (player.current === p && !p.playing) { setLoading(false); setError('The radio stream did not start. Check your connection and try again.'); sub.remove(); } }, 15_000);
    } catch (e) { setLoading(false); setError(e instanceof Error ? e.message : 'Playback failed.'); }
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <Header back title={m.title} subtitle={m.subtitle} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 60, gap: 16 }}>
        <Card style={{ alignItems: 'center', gap: 14, paddingVertical: 24 }}>
          {current?.image ? <Image source={{ uri: API_BASE + current.image }} style={styles.hero} accessibilityLabel={current.title} /> : <View style={[styles.hero, { backgroundColor: c.muted, alignItems: 'center', justifyContent: 'center' }]}><Feather name="radio" size={48} color={c.primary} /></View>}
          <View style={[styles.live, { backgroundColor: c.destructive }]}><Text style={styles.liveText}>{m.live.toUpperCase()}</Text></View>
          <Text style={[styles.nowTitle, { color: c.foreground }]} numberOfLines={2}>{current?.title ?? m.title}</Text>
          <Text style={[styles.tArtist, { color: c.mutedForeground }]}>{current?.artist ?? m.tapToListen}</Text>
          <Tap onPress={toggle} testID="button-play-radio" accessibilityLabel={playing ? 'Pause' : 'Play'} style={[styles.play, { backgroundColor: c.primary }]}>
            {loading ? <ActivityIndicator color={c.primaryForeground} /> : <Feather name={playing ? 'pause' : 'play'} size={30} color={c.primaryForeground} />}
          </Tap>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <IconButton icon={muted ? 'volume-x' : 'volume-2'} label={muted ? 'Unmute' : 'Mute'} onPress={() => setMuted(v => !v)} testID="button-mute" />
            <IconButton icon="minus" label="Volume down" onPress={() => setVolume(v => Math.max(0, Math.round((v - 0.1) * 10) / 10))} testID="volume-down" />
            <Text style={[styles.tArtist, { color: c.foreground, width: 40, textAlign: 'center' }]}>{Math.round((muted ? 0 : volume) * 100)}%</Text>
            <IconButton icon="plus" label="Volume up" onPress={() => setVolume(v => Math.min(1, Math.round((v + 0.1) * 10) / 10))} testID="volume-up" />
          </View>
          {error ? <Text style={[styles.tArtist, { color: c.destructive, textAlign: 'center' }]} accessibilityRole="alert">{error}</Text> : null}
        </Card>
        <View style={{ gap: 8 }}>
          <SectionLabel>{m.comingUp}</SectionLabel>
          {forecastError && !upcoming.length ? <Text style={[styles.tArtist, { color: c.mutedForeground }]}>The schedule is unavailable right now.</Text> : null}
          {upcoming.map((t, i) => <TrackRow key={`${t.start_time}-${i}`} track={t} />)}
        </View>
        <Button variant="outline" icon="external-link" title={m.visitTruthMuzic} onPress={() => void Linking.openURL('https://truthmuzic.com/radio/')} testID="link-truthmuzic" />
      </ScrollView>
    </View>
  );
}
const styles = StyleSheet.create({
  hero: { width: 180, height: 180, borderRadius: 16 },
  live: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10 },
  liveText: { fontFamily: fonts.sansBold, fontSize: 11, color: '#F8F6F1', letterSpacing: 1.2 },
  nowTitle: { fontFamily: fonts.serifSemi, fontSize: 20, textAlign: 'center' },
  play: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  track: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, borderWidth: 1, borderRadius: 12 },
  art: { width: 46, height: 46, borderRadius: 8 },
  tTitle: { fontFamily: fonts.sansSemi, fontSize: 14.5 },
  tArtist: { fontFamily: fonts.sans, fontSize: 12.5 },
});
