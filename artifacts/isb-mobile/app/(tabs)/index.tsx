import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, PanResponder, Platform, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { api, apiOrigin } from '@/lib/api';
import { useWeb } from '@/lib/study';
import { getHeadingForVerse } from '@/lib/content/section-headings';
import {
  CrossRefSheet, PronunciationSheet, TextEditSheet, VerseEditSheet, applyPronunciations, useChapterCrossRefs, useNameReplacements, usePronunciations,
} from '@/components/ReaderExtras';
import { ShareVerseImage } from '@/components/ShareVerseImage';
import { interlinearCells, resolveStrongsPhrase, splitVerseWords } from '@/lib/strongs-phrases';
import { useAuth } from '@/lib/account-auth';
import { publicGet } from '@/lib/offline';
import { ClipPlayer } from '@/lib/audio';
import { getSpeechFile } from '@/lib/native-files';
import {
  CONTEXTUAL_VERSIONS, ENGLISH_VERSIONS, SPANISH_VERSIONS, VERSION_LABELS, usePrefs, type BibleVersion,
} from '@/lib/prefs';
import {
  HIGHLIGHT_COLORS, chapterUrl, errorMessage, highlightKey, strongsChapterUrl,
  type Book, type Bookmark, type ChapterStrongs, type Highlight, type Note, type StrongsWord, type Verse,
} from '@/lib/data';
import {
  Button, Chip, EmptyState, ErrorState, Field, IconButton, SectionLabel, Segmented, Sheet, SkeletonLines, TAB_SPACE, Tap, useTopInset,
} from '@/components/ui';

type Canon = 'OT' | 'NT' | 'Apocrypha';

export default function ReaderScreen() {
  const c = useColors();
  const top = useTopInset();
  const qc = useQueryClient();
  const prefs = usePrefs();
  const { t, version, sacredNameStyle, customNames, fontScale, displayBookName, setPosition, position, language } = prefs;
  const { user, ownerKey, login } = useAuth();
  const params = useLocalSearchParams<{ book?: string; chapter?: string; verse?: string; n?: string }>();
  const { w } = useWeb();
  const isAdmin = !!user?.isAdmin;

  const [bookId, setBookId] = useState(position.bookId);
  const [chapter, setChapter] = useState(position.chapter);
  const [targetVerse, setTargetVerse] = useState<number | null>(null);
  useEffect(() => {
    if (!params.book) return;
    const b = Number(params.book), ch = Number(params.chapter ?? 1);
    if (Number.isInteger(b) && b > 0 && Number.isInteger(ch) && ch >= 0) {
      setBookId(b); setChapter(ch); setSelected(null);
      const v = params.verse ? Number(params.verse) : NaN;
      setTargetVerse(Number.isInteger(v) && v > 0 ? v : null);
      if (!(Number.isInteger(v) && v > 0)) scrollRef.current?.scrollTo({ y: 0, animated: false });
    }
  }, [params.book, params.chapter, params.verse, params.n]);
  useEffect(() => { setPosition({ bookId, chapter }); }, [bookId, chapter]); // eslint-disable-line react-hooks/exhaustive-deps

  const [pickerOpen, setPickerOpen] = useState(false);
  const [versionOpen, setVersionOpen] = useState(false);
  const [wordStudy, setWordStudy] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [word, setWord] = useState<StrongsWord | null>(null);
  /* Source-token identity of the tapped word/phrase, kept for the popup and occurrence links. */
  const [wordCtx, setWordCtx] = useState<{ verse: number; wordIndices: number[]; text: string; sourceTokenIndex: number | null; sourceSurface: string } | null>(null);
  const [ilMode, setIlMode] = useState<'english' | 'hebrew' | 'greek'>('english');
  const [xrefVerse, setXrefVerse] = useState<number | null>(null);
  const [pronWord, setPronWord] = useState<string | null>(null);
  const [editVerse, setEditVerse] = useState<Verse | null>(null);
  const [editBookName, setEditBookName] = useState(false);
  const [editIntro, setEditIntro] = useState(false);
  const [shareImage, setShareImage] = useState<Verse | null>(null);
  const applyNames = useNameReplacements();
  const pronunciations = usePronunciations();
  const pronMap = useMemo(() => new Map((pronunciations.data ?? []).map(p => [p.name.toLowerCase(), p.pronunciation])), [pronunciations.data]);

  const books = useQuery({ queryKey: ['books'], queryFn: () => publicGet<Book[]>('/api/books'), staleTime: Infinity });
  const book = books.data?.find(b => b.id === bookId);
  const isIntro = chapter === 0;
  const contextual = CONTEXTUAL_VERSIONS.includes(version) && book?.testament !== 'Apocrypha';
  const customKey = sacredNameStyle === 'custom' ? JSON.stringify(customNames) : '';

  const verses = useQuery({
    queryKey: ['chapter', bookId, chapter, version, sacredNameStyle, customKey],
    queryFn: () => publicGet<Verse[]>(chapterUrl(bookId, chapter, version, sacredNameStyle, customNames)),
    enabled: !isIntro,
  });
  const intro = useQuery({
    queryKey: ['intro', bookId],
    queryFn: async () => {
      try { return await publicGet<{ introduction: string }>(`/api/books/${bookId}/introduction`); }
      catch (e) { if ((e as { status?: number }).status === 404) return null; throw e; }
    },
    enabled: isIntro,
  });
  const strongs = useQuery({
    queryKey: ['strongs-chapter', bookId, chapter, version, sacredNameStyle, customKey],
    queryFn: () => publicGet<ChapterStrongs>(strongsChapterUrl(bookId, chapter, version, sacredNameStyle, customNames)),
    enabled: contextual && !isIntro && (wordStudy || selected !== null || version === 'lexicon'),
    staleTime: Infinity,
  });
  const highlights = useQuery({
    queryKey: ['highlights', ownerKey, bookId, chapter],
    queryFn: () => api<Highlight[]>(`/api/highlights/${bookId}/${chapter}`), enabled: !!user && !isIntro,
  });
  const notes = useQuery({
    queryKey: ['notes', ownerKey, bookId, chapter],
    queryFn: () => api<Note[]>(`/api/notes/${bookId}/${chapter}`), enabled: !!user && !isIntro,
  });
  const bookmarks = useQuery({ queryKey: ['bookmarks', ownerKey], queryFn: () => api<Bookmark[]>('/api/bookmarks'), enabled: !!user });

  const hlMap = useMemo(() => new Map((highlights.data ?? []).map(h => [h.verse, h.color])), [highlights.data]);
  const noteVerses = useMemo(() => new Set((notes.data ?? []).map(n => n.verse)), [notes.data]);
  const chapterMark = bookmarks.data?.find(b => b.bookId === bookId && b.chapter === chapter && !b.verse);

  const xrefs = useChapterCrossRefs(bookId, chapter, !isIntro);
  const isLexicon = version === 'lexicon';
  const es = language === 'es';
  const name = book ? displayBookName(book.name) : '';
  const ref = (v?: number) => `${name} ${isIntro ? t.introduction : chapter}${v ? `:${v}` : ''}`;

  /* --- navigation --- */
  const go = useCallback((b: number, ch: number) => {
    setBookId(b); setChapter(ch); setSelected(null); setTargetVerse(null);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, []);
  const ordered = books.data ?? [];
  const idx = ordered.findIndex(b => b.id === bookId);
  const prev = () => {
    if (chapter > 1) go(bookId, chapter - 1);
    else if (chapter === 1) go(bookId, 0);
    else if (idx > 0) go(ordered[idx - 1].id, ordered[idx - 1].chapterCount);
  };
  const next = () => {
    if (book && chapter < book.chapterCount) go(bookId, chapter + 1);
    else if (idx >= 0 && idx < ordered.length - 1) go(ordered[idx + 1].id, 1);
  };
  const nextRef = useRef(next); nextRef.current = next;
  const prevRef = useRef(prev); prevRef.current = prev;
  const pan = useRef(PanResponder.create({
    onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dx) > 24 && Math.abs(g.dx) > Math.abs(g.dy) * 2.2,
    onPanResponderRelease: (_e, g) => { if (g.dx < -80) nextRef.current(); else if (g.dx > 80) prevRef.current(); },
  })).current;

  /* --- verse jump --- */
  const scrollRef = useRef<React.ElementRef<typeof ScrollView>>(null);
  const offsets = useRef<Record<number, number>>({});
  useEffect(() => { offsets.current = {}; }, [bookId, chapter, version]);
  const tryScroll = useCallback(() => {
    if (targetVerse && offsets.current[targetVerse] !== undefined) {
      scrollRef.current?.scrollTo({ y: Math.max(0, offsets.current[targetVerse] - 12), animated: true });
      setTargetVerse(null);
    }
  }, [targetVerse]);

  /* --- audio (authenticated TTS, continuous chapter progression) --- */
  const pronRef = useRef(pronunciations.data); pronRef.current = pronunciations.data;
  const player = useRef(new ClipPlayer()).current;
  useEffect(() => { player.setRate(prefs.ttsRate); }, [player, prefs.ttsRate]);
  const [playing, setPlaying] = useState<number | null>(null);
  const [audioBusy, setAudioBusy] = useState(false);
  const runId = useRef(0);
  const autoplay = useRef(false);
  const stopAudio = useCallback(() => { runId.current++; player.stop(); setPlaying(null); setAudioBusy(false); autoplay.current = false; }, [player]);
  useEffect(() => () => stopAudio(), [stopAudio]);
  useEffect(() => { if (!autoplay.current) stopAudio(); }, [bookId, chapter, version]); // eslint-disable-line react-hooks/exhaustive-deps
  const playFrom = useCallback(async (start: number) => {
    const list = verses.data ?? [];
    const id = ++runId.current;
    autoplay.current = false;
    const lang = SPANISH_VERSIONS.includes(version) ? 'es' : 'en';
    try {
      setAudioBusy(true);
      const say = async (txt: string) => (await getSpeechFile(applyPronunciations(txt, pronRef.current), prefs.ttsVoice, lang)).uri;
      let pending = list.find(v => v.verse >= start) ? say(list.find(v => v.verse >= start)!.text) : null;
      for (let i = list.findIndex(v => v.verse >= start); i >= 0 && i < list.length; i++) {
        const uri = await pending!;
        if (id !== runId.current) return;
        pending = i + 1 < list.length ? say(list[i + 1].text) : null;
        pending?.catch(() => {});
        setAudioBusy(false); setPlaying(list[i].verse);
        const y = offsets.current[list[i].verse];
        if (y !== undefined) scrollRef.current?.scrollTo({ y: Math.max(0, y - 80), animated: true });
        await player.play(uri);
        if (id !== runId.current) return;
      }
      setPlaying(null);
      if (book && chapter < book.chapterCount) { autoplay.current = true; go(bookId, chapter + 1); }
    } catch (e) {
      if (id === runId.current) { setPlaying(null); setAudioBusy(false); Alert.alert(t.listen, errorMessage(e)); }
    }
  }, [verses.data, version, player, book, chapter, bookId, go, t.listen, prefs.ttsVoice]);
  useEffect(() => {
    if (autoplay.current && verses.data?.length && !verses.isFetching) void playFrom(1);
  }, [verses.data, verses.isFetching, playFrom]);

  /* --- personal tools --- */
  const requireUser = () => {
    if (user) return true;
    Alert.alert(t.signIn, t.signInToSave, [{ text: t.cancel, style: 'cancel' }, { text: t.signIn, onPress: () => login().catch(e => Alert.alert(t.signIn, errorMessage(e))) }]);
    return false;
  };
  const invalidate = (k: string) => qc.invalidateQueries({ queryKey: [k, ownerKey] });
  const setHl = useMutation({
    mutationFn: (v: { verse: number; color: string | null }) => v.color
      ? api('/api/highlights', { method: 'POST', json: { bookId, chapter, verse: v.verse, color: v.color } })
      : api(`/api/highlights/${bookId}/${chapter}/${v.verse}`, { method: 'DELETE' }),
    onSuccess: () => invalidate('highlights'), onError: e => Alert.alert(t.highlight, errorMessage(e)),
  });
  const toggleBookmark = useMutation({
    mutationFn: async (v: number | null) => {
      const existing = bookmarks.data?.find(b => b.bookId === bookId && b.chapter === chapter && (v ? b.verse === v : !b.verse));
      if (existing) return api(`/api/bookmarks/${existing.id}`, { method: 'DELETE' });
      return api('/api/bookmarks', { method: 'POST', json: { bookId, chapter, ...(v ? { verse: v } : {}), label: v ? ref(v) : chapter === 0 ? `${name} Introduction` : ref() } });
    },
    onSuccess: () => invalidate('bookmarks'), onError: e => Alert.alert(t.bookmark, errorMessage(e)),
  });

  /* --- word taps: single = verse actions / word study, double = admin verse edit, triple = pronunciation (same 400ms window as web) --- */
  const tapRef = useRef<{ word: string; verse: number; count: number; time: number } | null>(null);
  const tapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (tapTimer.current) clearTimeout(tapTimer.current); }, []);
  const onWordTap = (v: Verse, raw: string, tag?: StrongsWord, wordIndex?: number) => {
    const wd = raw.replace(/^[^A-Za-z']+|[^A-Za-z']+$/g, '');
    const now = Date.now();
    if (tapTimer.current) { clearTimeout(tapTimer.current); tapTimer.current = null; }
    const prev = tapRef.current;
    if (prev && prev.word === wd && prev.verse === v.verse && now - prev.time < 400) {
      const count = prev.count + 1;
      if (count >= 3) { tapRef.current = null; setEditVerse(null); if (wd) setPronWord(wd); return; }
      tapRef.current = { word: wd, verse: v.verse, count, time: now };
      if (isAdmin) setEditVerse(v);
      return;
    }
    tapRef.current = { word: wd, verse: v.verse, count: 1, time: now };
    tapTimer.current = setTimeout(() => { tapTimer.current = null; if ((wordStudy || isLexicon) && tag && wordIndex !== undefined) openWord(v, wordIndex, tag); else setSelected(v.verse); }, 400);
  };
  const openWord = (v: Verse, wordIndex: number, tag: StrongsWord) => {
    const words = splitVerseWords(v.text);
    const phrase = resolveStrongsPhrase(strongs.data?.verses?.[v.verse], wordIndex, words);
    setWordCtx({ verse: v.verse, wordIndices: phrase?.wordIndices ?? [wordIndex], text: phrase?.text ?? words[wordIndex] ?? tag.surface,
      sourceTokenIndex: tag.sourceTokenIndex, sourceSurface: tag.sourceSurface });
    setWord(tag);
  };
  const speakOnce = useCallback(async (txt: string) => {
    const id = ++runId.current; player.stop();
    try { const uri = (await getSpeechFile(txt, prefs.ttsVoice, SPANISH_VERSIONS.includes(version) ? 'es' : 'en')).uri; if (id === runId.current) await player.play(uri); }
    catch (e) { if (id === runId.current) Alert.alert(t.listen, errorMessage(e)); }
  }, [player, version, t.listen, prefs.ttsVoice]);

  const selectedVerse = verses.data?.find(v => v.verse === selected) ?? null;
  const fs = 18 * fontScale;

  const renderWords = (v: Verse) => {
    const tags = wordStudy ? strongs.data?.verses?.[v.verse] : undefined;
    const red = new Set(v.redLetterWordIndices ?? []);
    const parts = splitVerseWords(v.text);
    const activeIdx = word && wordCtx?.verse === v.verse ? wordCtx.wordIndices : null;
    return parts.map((wd, i) => {
      const tag = tags?.[i];
      const style = [red.has(i) && { color: c.redLetter }, tag && { textDecorationLine: 'underline' as const, textDecorationStyle: 'dotted' as const, textDecorationColor: c.primary },
        activeIdx?.includes(i) && { backgroundColor: c.secondary, color: c.primary }];
      return (
        <Text key={i} style={style} onPress={() => onWordTap(v, wd, tag, i)} onLongPress={() => setSelected(v.verse)} accessibilityRole={tag ? 'link' : undefined}
          accessibilityLabel={tag ? `${wd}, ${tag.strongsNumbers.join(', ')}` : undefined} testID={`word-${v.verse}-${i}`}>
          {wd}{i < parts.length - 1 ? ' ' : ''}
        </Text>
      );
    });
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <View style={[styles.top, { paddingTop: top + 6, borderBottomColor: c.border, backgroundColor: c.background }]}>
        <Tap onPress={() => setPickerOpen(true)} testID="reader-open-picker" accessibilityLabel={`${ref()}. Choose book and chapter`} style={styles.titleBtn}>
          <Text numberOfLines={1} style={[styles.title, { color: c.foreground }]}>{book ? ref() : t.loading}</Text>
          <Feather name="chevron-down" size={18} color={c.mutedForeground} />
        </Tap>
        <View style={styles.toolbar}>
          <Tap onPress={() => setVersionOpen(true)} testID="reader-open-version" accessibilityLabel={`${t.version}: ${VERSION_LABELS[version]}`}
            style={[styles.versionPill, { backgroundColor: c.secondary, borderColor: c.border }]}>
            <Text style={[styles.versionText, { color: c.secondaryForeground }]}>{version.toUpperCase()}</Text>
          </Tap>
          <View style={{ flex: 1 }} />
          {!isIntro && contextual ? <IconButton icon="type" label={t.wordStudy} active={wordStudy} onPress={() => setWordStudy(w => !w)} testID="reader-word-study" /> : null}
          {!isIntro ? <IconButton icon={playing || audioBusy ? 'square' : 'headphones'} label={playing || audioBusy ? t.stop : t.listenChapter}
            onPress={() => (playing || audioBusy ? stopAudio() : void playFrom(1))} active={!!playing || audioBusy} testID="reader-audio" /> : null}
          {isAdmin && book ? <IconButton icon="edit-2" label="Edit book name" onPress={() => setEditBookName(true)} testID="button-edit-book-name" /> : null}
          <IconButton icon="bookmark" label={chapterMark ? t.bookmarked : t.bookmark} active={!!chapterMark}
            onPress={() => requireUser() && toggleBookmark.mutate(null)} testID="reader-bookmark-chapter" />
        </View>
        {wordStudy && !isIntro ? <Text style={[styles.hint, { color: c.mutedForeground }]}>{strongs.isLoading ? t.loading : strongs.isError ? errorMessage(strongs.error) : t.wordStudyOn}</Text> : null}
      </View>

      <ScrollView ref={scrollRef} {...pan.panHandlers} contentContainerStyle={{ paddingHorizontal: 22, paddingTop: 18, paddingBottom: TAB_SPACE }}
        testID="reader-scroll">
        {books.isError ? <ErrorState message={errorMessage(books.error)} onRetry={() => books.refetch()} testID="reader-books-retry" /> : null}
        {isIntro ? (
          intro.isLoading ? <SkeletonLines count={10} /> :
          intro.isError ? <ErrorState message={errorMessage(intro.error)} onRetry={() => intro.refetch()} testID="reader-intro-retry" /> :
          intro.data ? (
            <View>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={[styles.chapterHead, { color: c.primary, flex: 1 }]}>{t.introduction}</Text>
                {isAdmin ? <Button small variant="ghost" icon="edit-2" title={t.edit} onPress={() => setEditIntro(true)} testID="button-edit-intro" /> : null}
              </View>
              <Text selectable style={[styles.intro, { color: c.foreground, fontSize: 16 * fontScale, lineHeight: 28 * fontScale }]}>{prefs.sn(intro.data.introduction)}</Text>
            </View>
          ) : <EmptyState icon="file-text" title={t.introduction} body={t.noIntro} action={<View style={{ flexDirection: 'row', gap: 8 }}>
              <Button title={`${t.chapter} 1`} onPress={() => go(bookId, 1)} testID="intro-go-ch1" small />
              {isAdmin ? <Button small variant="outline" icon="plus" title={t.edit} onPress={() => setEditIntro(true)} testID="button-add-intro" /> : null}
            </View>} />
        ) : verses.isLoading ? <SkeletonLines count={14} /> :
          verses.isError ? <ErrorState message={errorMessage(verses.error)} onRetry={() => verses.refetch()} testID="reader-chapter-retry" /> :
          !verses.data?.length ? <EmptyState icon="book" title={ref()} body={`${VERSION_LABELS[version]} has no text for this chapter.`} /> : (
          <View>
            <Text style={[styles.chapterNum, { color: c.primary }]} accessibilityRole="header">{chapter}</Text>
            {isLexicon ? (
              <View style={{ gap: 8, marginBottom: 12 }}>
                <Text style={[styles.hint, { color: c.primary, textAlign: 'center' }]} testID="badge-lexicon">{book?.testament === 'OT' ? 'Hebrew Interlinear' : book?.testament === 'NT' ? 'Greek Interlinear' : 'Interlinear'}</Text>
                <Segmented value={ilMode} onChange={setIlMode} testID="lexicon-language-toggle"
                  options={[{ value: 'english', label: w.read.lexiconEnglish }, { value: 'hebrew', label: w.read.lexiconHebrew }, { value: 'greek', label: w.read.lexiconGreek }]} />
                {!contextual ? <Text style={[styles.hint, { color: c.mutedForeground }]} testID="interlinear-unavailable">{es ? 'Las etiquetas del texto original no están disponibles para este libro en la fuente actual. Se muestra solo el texto en inglés.' : 'Original-language source tags are not available for this book in the current source. Showing English text only.'}</Text>
                  : strongs.isLoading ? <SkeletonLines count={2} />
                  : strongs.isError ? <ErrorState message={errorMessage(strongs.error)} onRetry={() => strongs.refetch()} testID="interlinear-retry" />
                  : !strongs.data?.source || !Object.keys(strongs.data.verses ?? {}).length ? <Text style={[styles.hint, { color: c.mutedForeground }]} testID="interlinear-unavailable">{es ? 'Este capítulo no tiene etiquetas de fuente. No se muestran palabras originales.' : 'This chapter has no source tags. No original words are shown.'}</Text>
                  : null}
              </View>
            ) : null}
            {verses.data.map(v => {
              const hl = hlMap.get(v.verse);
              const headingRaw = getHeadingForVerse(bookId, chapter, v.verse);
              const heading = headingRaw ? prefs.sn(applyNames(headingRaw)) : null;
              const xc = xrefs.data?.[v.verse]?.length ?? 0;
              return (
                <React.Fragment key={v.id ?? v.verse}>
                {heading ? <Text style={[styles.heading, { color: c.primary, fontSize: 17 * fontScale }]} accessibilityRole="header" testID={`section-heading-${v.verse}`}>{heading}</Text> : null}
                {isLexicon ? (
                  <View onLayout={e => { offsets.current[v.verse] = e.nativeEvent.layout.y; if (v.verse === targetVerse) tryScroll(); }} testID={`verse-${v.verse}`}
                    style={[styles.ilVerse, hl && { backgroundColor: c[highlightKey(hl)] }, playing === v.verse && { backgroundColor: c.secondary }]}>
                    <Tap onPress={() => setSelected(v.verse)} testID={`verse-number-${v.verse}`} accessibilityLabel={`${w.read.verse} ${v.verse}`} style={styles.ilNum}>
                      <Text style={[styles.vnum, { color: c.primary, fontSize: fs * 0.7 }]}>{v.verse}{noteVerses.has(v.verse) ? '*' : ''}</Text>
                    </Tap>
                    {interlinearCells(splitVerseWords(v.text), strongs.data?.verses?.[v.verse]).map(cell => {
                      const tag = cell.tag;
                      const hebrew = tag?.strongsNumbers[0]?.startsWith('H');
                      const orig = tag ? tag.entries.map(e => e.originalWord).join(' · ') : '';
                      const english = cell.words.join(' ');
                      const showOrig = ilMode !== 'english' && !!tag;
                      const red = (v.redLetterWordIndices ?? []).includes(cell.start);
                      const active = !!word && wordCtx?.verse === v.verse && wordCtx.wordIndices.includes(cell.start);
                      const toneC = hebrew ? c.hebrewInk : c.greekInk;
                      return (
                        <Tap key={cell.start} onPress={() => onWordTap(v, cell.words[0], tag, cell.start)} onLongPress={() => setSelected(v.verse)} haptic={false}
                          testID={`interlinear-word-${v.verse}-${cell.start}`} accessibilityLabel={tag ? `${english}, ${orig}, ${tag.strongsNumbers.join(', ')}` : english}
                          style={[styles.ilCell, active && { backgroundColor: c.secondary, borderColor: c.primary }]}>
                          <Text style={[styles.ilPrimary, { fontSize: (showOrig ? 19 : 16) * fontScale, color: showOrig ? toneC : red ? c.redLetter : c.foreground, writingDirection: showOrig && hebrew ? 'rtl' : 'ltr' }]}>{showOrig ? orig : english}</Text>
                          {tag ? <>
                            <Text style={[styles.ilSecondary, { color: showOrig ? c.mutedForeground : toneC, writingDirection: !showOrig && hebrew ? 'rtl' : 'ltr' }]}>{showOrig ? english : orig}</Text>
                            <Text style={[styles.ilNums, { color: toneC }]}>{tag.strongsNumbers.join(' · ')}</Text>
                          </> : <Text style={[styles.ilSecondary, { color: 'transparent' }]}>·</Text>}
                        </Tap>
                      );
                    })}
                  </View>
                ) : (
                <Text onLayout={e => { offsets.current[v.verse] = e.nativeEvent.layout.y; if (v.verse === targetVerse) tryScroll(); }}
                  onLongPress={() => setSelected(v.verse)}
                  testID={`verse-${v.verse}`} accessibilityHint="Opens verse actions"
                  style={[styles.verse, { color: c.foreground, fontSize: fs, lineHeight: fs * 1.75 },
                    hl && { backgroundColor: c[highlightKey(hl)] }, playing === v.verse && { backgroundColor: c.secondary },
                    selected === v.verse && { textDecorationLine: 'underline', textDecorationColor: c.primary }]}>
                  <Text style={[styles.vnum, { color: c.primary, fontSize: fs * 0.62 }]} onPress={() => setSelected(v.verse)} testID={`verse-number-${v.verse}`}
                    accessibilityRole="button" accessibilityLabel={`${w.read.verse} ${v.verse}`}>{v.verse}{noteVerses.has(v.verse) ? '*' : ''} </Text>
                  {renderWords(v)}
                  <Text onPress={() => setXrefVerse(v.verse)} testID={`cross-ref-icon-${v.verse}`} accessibilityRole="button"
                    accessibilityLabel={`${w.strongs.crossReferences} ${v.verse}${xc ? `, ${xc}` : ''}`} style={{ color: xc ? c.primary : c.mutedForeground, fontSize: fs * 0.7 }}>
                    {'  '}<Feather name="message-square" size={Math.round(fs * 0.62)} />{xc ? <Text style={{ fontFamily: fonts.sansBold, fontSize: fs * 0.55 }}>{xc}</Text> : null}
                  </Text>
                </Text>
                )}
                </React.Fragment>
              );
            })}
            {contextual && strongs.data?.source && (wordStudy || isLexicon) ? (
              <Text style={[styles.source, { color: c.mutedForeground }]}>{t.source}: {strongs.data.source.name} ({strongs.data.source.version})</Text>
            ) : null}
          </View>
        )}
        <View style={styles.nav}>
          <Button title={t.previous} icon="chevron-left" variant="outline" onPress={prev} testID="reader-prev" disabled={idx <= 0 && chapter === 0} small />
          <Button title={t.next} icon="chevron-right" variant="outline" onPress={next} testID="reader-next" disabled={!book || (idx === ordered.length - 1 && chapter === book.chapterCount)} small />
        </View>
      </ScrollView>

      <BookPicker visible={pickerOpen} onClose={() => setPickerOpen(false)} books={books.data ?? []} current={bookId}
        onPick={(b, ch, v) => { setPickerOpen(false); go(b, ch); if (v) setTargetVerse(v); }} />

      <Sheet visible={versionOpen} onClose={() => setVersionOpen(false)} title={t.version} testID="version-sheet">
        {[{ label: 'English', list: ENGLISH_VERSIONS }, { label: 'Español', list: SPANISH_VERSIONS }].map(group => (
          <View key={group.label} style={{ marginBottom: 14 }}>
            <SectionLabel>{group.label}</SectionLabel>
            {group.list.map((v: BibleVersion) => (
              <Tap key={v} onPress={() => { prefs.setVersion(v); setVersionOpen(false); }} testID={`version-${v}`} accessibilityLabel={VERSION_LABELS[v]}
                style={[styles.versionRow, { borderColor: v === version ? c.primary : c.border, backgroundColor: v === version ? c.secondary : c.card }]}>
                <Text style={[styles.versionCode, { color: c.primary }]}>{v.toUpperCase()}</Text>
                <Text style={[styles.versionName, { color: c.foreground }]}>{VERSION_LABELS[v]}</Text>
                {v === version ? <Feather name="check" size={18} color={c.primary} /> : null}
              </Tap>
            ))}
          </View>
        ))}
      </Sheet>

      <VerseSheet
        verse={selectedVerse} refLabel={selectedVerse ? ref(selectedVerse.verse) : ''} onClose={() => setSelected(null)}
        highlight={selectedVerse ? hlMap.get(selectedVerse.verse) ?? null : null}
        onHighlight={color => requireUser() && selectedVerse && setHl.mutate({ verse: selectedVerse.verse, color })}
        notes={(notes.data ?? []).filter(n => n.verse === selected)}
        bookmarked={!!bookmarks.data?.find(b => b.bookId === bookId && b.chapter === chapter && b.verse === selected)}
        onBookmark={() => requireUser() && selected && toggleBookmark.mutate(selected)}
        onListen={() => { if (selected) { const s = selected; setSelected(null); void playFrom(s); } }}
        requireUser={requireUser} bookId={bookId} chapter={chapter} versionLabel={VERSION_LABELS[version]}
        tags={contextual && selected ? strongs.data?.verses?.[selected] : undefined} tagsLoading={strongs.isLoading} contextual={contextual}
        sourceName={strongs.data?.source?.name} language={language}
        onShareImage={() => { const v = selectedVerse; setSelected(null); if (v) setShareImage(v); }}
        onCrossRefs={() => { const v = selected; setSelected(null); setXrefVerse(v); }}
        onEdit={isAdmin ? () => { const v = selectedVerse; setSelected(null); setEditVerse(v); } : undefined}
        shareImageLabel={w.read.shareAsImage} crossRefLabel={w.strongs.crossReferences}
      />

      <CrossRefSheet bookId={bookId} chapter={chapter} verse={xrefVerse} books={books.data} onClose={() => setXrefVerse(null)}
        urlFor={(b, ch) => chapterUrl(b, ch, version, sacredNameStyle, customNames)}
        onNavigate={(b, ch, v) => { go(b, ch); setTargetVerse(v); }} />
      <PronunciationSheet word={pronWord} existing={pronWord ? pronMap.get(pronWord.toLowerCase()) ?? null : null} canEdit={isAdmin}
        onClose={() => setPronWord(null)} onSpeak={txt => void speakOnce(txt)} />
      <VerseEditSheet verse={isAdmin ? editVerse : null} refLabel={editVerse ? ref(editVerse.verse) : ''} onClose={() => setEditVerse(null)} />
      <TextEditSheet open={isAdmin && editBookName} title="Edit book name" initial={book?.name ?? ''} onClose={() => setEditBookName(false)} testID="book-name-editor"
        onSave={async nm => { await api(`/api/books/${bookId}`, { method: 'PATCH', json: { name: nm } }); await qc.invalidateQueries({ queryKey: ['books'] }); Alert.alert('Book name updated'); }} />
      <TextEditSheet open={isAdmin && editIntro} title={`${t.introduction} — ${name}`} initial={intro.data?.introduction ?? ''} multiline onClose={() => setEditIntro(false)} testID="intro-editor"
        onSave={async txt => { await api(`/api/books/${bookId}/introduction`, { method: 'PATCH', json: { introduction: txt } }); await qc.invalidateQueries({ queryKey: ['intro', bookId] }); }} />
      <ShareVerseImage open={!!shareImage} onClose={() => setShareImage(null)} verseText={shareImage?.text ?? ''} verseRef={shareImage ? `${ref(shareImage.verse)} (${VERSION_LABELS[version]})` : ''}
        verseLink={shareImage ? `${apiOrigin()}/?book=${bookId}&chapter=${chapter}&verse=${shareImage.verse}` : ''} />

      <Sheet visible={!!word} onClose={() => { setWord(null); setWordCtx(null); }} title={wordCtx?.text ?? word?.surface ?? ''} testID="word-sheet">
        {wordCtx ? (
          <Text style={[styles.source, { color: c.mutedForeground, marginTop: 0, marginBottom: 8 }]} testID="word-context">
            {ref(wordCtx.verse)}{wordCtx.sourceTokenIndex !== null ? ` · ${es ? 'Token de fuente' : 'Source token'} #${wordCtx.sourceTokenIndex + 1}` : ''}{wordCtx.wordIndices.length > 1 ? ` · ${es ? 'frase de' : 'phrase of'} ${wordCtx.wordIndices.length}` : ''}
          </Text>
        ) : null}
        {word?.entries.map(e => (
          <Tap key={e.strongsNumber} onPress={() => {
            const ctx = wordCtx; setWord(null); setWordCtx(null);
            router.push({ pathname: '/strongs/[number]', params: { number: e.strongsNumber, ...(ctx ? { fromBook: String(bookId), fromChapter: String(chapter), fromVerse: String(ctx.verse),
              phrase: ctx.text, surface: ctx.sourceSurface, ...(ctx.sourceTokenIndex !== null ? { token: String(ctx.sourceTokenIndex) } : {}) } : {}) } });
          }} testID={`word-entry-${e.strongsNumber}`}
            accessibilityLabel={`${e.strongsNumber} ${e.gloss}`} style={[styles.wordEntry, { borderColor: c.border, backgroundColor: c.card }]}>
            <Text style={[styles.orig, { color: c.foreground }]}>{e.originalWord}</Text>
            <View style={{ flex: 1 }}>
              <Text style={[styles.wordNum, { color: c.primary }]}>{e.strongsNumber} · {e.language}</Text>
              <Text style={[styles.gloss, { color: c.foreground }]}>{e.gloss}</Text>
            </View>
            <Feather name="chevron-right" size={18} color={c.mutedForeground} />
          </Tap>
        ))}
        {word && word.sourceSurface ? <Text style={[styles.source, { color: c.mutedForeground }]}>Source text: {word.sourceSurface}</Text> : null}
      </Sheet>
    </View>
  );
}

function BookPicker({ visible, onClose, books, current, onPick }: { visible: boolean; onClose: () => void; books: Book[]; current: number; onPick: (b: number, ch: number, v?: number) => void }) {
  const c = useColors();
  const { t, displayBookName } = usePrefs();
  const currentBook = books.find(b => b.id === current);
  const [canon, setCanon] = useState<Canon>((currentBook?.testament as Canon) ?? 'OT');
  const [chosen, setChosen] = useState<Book | null>(null);
  const [jump, setJump] = useState('');
  useEffect(() => { if (visible) { setChosen(null); setJump(''); if (currentBook) setCanon(currentBook.testament as Canon); } }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps
  const list = books.filter(b => b.testament === canon);
  const doJump = () => {
    const m = jump.trim().match(/^(\d+)(?::(\d+))?$/);
    const b = chosen ?? currentBook;
    if (!m || !b) return;
    const ch = Number(m[1]);
    if (ch < 0 || ch > b.chapterCount) { Alert.alert(t.chapter, `${displayBookName(b.name)} has ${b.chapterCount} chapters.`); return; }
    onPick(b.id, ch, m[2] ? Number(m[2]) : undefined);
  };
  return (
    <Sheet visible={visible} onClose={onClose} title={chosen ? displayBookName(chosen.name) : t.books} testID="book-picker">
      {!chosen ? (
        <>
          <Segmented value={canon} onChange={setCanon} testID="canon"
            options={[{ value: 'OT', label: t.oldTestament }, { value: 'NT', label: t.newTestament }, { value: 'Apocrypha', label: t.apocrypha }]} />
          <View style={{ height: 12 }} />
          {list.map(b => (
            <Tap key={b.id} onPress={() => setChosen(b)} testID={`book-${b.id}`} accessibilityLabel={displayBookName(b.name)}
              style={[styles.bookRow, { borderBottomColor: c.border }]}>
              <Text style={[styles.bookName, { color: b.id === current ? c.primary : c.foreground }]}>{displayBookName(b.name)}</Text>
              <Text style={[styles.bookCount, { color: c.mutedForeground }]}>{b.chapterCount}</Text>
            </Tap>
          ))}
        </>
      ) : (
        <>
          <Tap onPress={() => setChosen(null)} testID="picker-back" style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 12 }}>
            <Feather name="chevron-left" size={16} color={c.primary} /><Text style={{ color: c.primary, fontFamily: fonts.sansMedium }}>{t.books}</Text>
          </Tap>
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
            <Field value={jump} onChangeText={setJump} placeholder="3:16" keyboardType="numbers-and-punctuation" testID="picker-jump" style={{ flex: 1 }}
              onSubmitEditing={doJump} accessibilityLabel="Jump to chapter and verse" />
            <Button title="Go" onPress={doJump} testID="picker-jump-go" />
          </View>
          <View style={styles.grid}>
            <Tap onPress={() => onPick(chosen.id, 0)} testID="chapter-intro" accessibilityLabel={t.introduction}
              style={[styles.cell, styles.cellWide, { backgroundColor: c.secondary, borderColor: c.border }]}>
              <Text style={[styles.cellText, { color: c.foreground }]}>{t.introduction}</Text>
            </Tap>
            {Array.from({ length: chosen.chapterCount }, (_, i) => i + 1).map(ch => (
              <Tap key={ch} onPress={() => onPick(chosen.id, ch)} testID={`chapter-${ch}`} accessibilityLabel={`${t.chapter} ${ch}`}
                style={[styles.cell, { backgroundColor: c.card, borderColor: c.border }]}>
                <Text style={[styles.cellText, { color: c.foreground }]}>{ch}</Text>
              </Tap>
            ))}
          </View>
        </>
      )}
    </Sheet>
  );
}

function VerseSheet(props: {
  verse: Verse | null; refLabel: string; onClose: () => void; highlight: string | null; onHighlight: (c: string | null) => void;
  notes: Note[]; bookmarked: boolean; onBookmark: () => void; onListen: () => void; requireUser: () => boolean;
  bookId: number; chapter: number; versionLabel: string; tags?: Record<number, StrongsWord>; tagsLoading: boolean; contextual: boolean;
  sourceName?: string; language: string;
  onShareImage: () => void; onCrossRefs: () => void; onEdit?: () => void; shareImageLabel: string; crossRefLabel: string;
}) {
  const c = useColors();
  const { t } = usePrefs();
  const qc = useQueryClient();
  const { ownerKey } = useAuth();
  const [draft, setDraft] = useState('');
  const [editing, setEditing] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => { setDraft(''); setEditing(null); setCopied(false); }, [props.verse?.verse]);
  const refresh = () => qc.invalidateQueries({ queryKey: ['notes', ownerKey] });
  const save = useMutation({
    mutationFn: () => editing
      ? api(`/api/notes/${editing}`, { method: 'PATCH', json: { content: draft.trim() } })
      : api('/api/notes', { method: 'POST', json: { bookId: props.bookId, chapter: props.chapter, verse: props.verse!.verse, content: draft.trim() } }),
    onSuccess: () => { setDraft(''); setEditing(null); refresh(); }, onError: e => Alert.alert(t.notes, errorMessage(e)),
  });
  const remove = useMutation({
    mutationFn: (id: number) => api(`/api/notes/${id}`, { method: 'DELETE' }),
    onSuccess: refresh, onError: e => Alert.alert(t.notes, errorMessage(e)),
  });
  const v = props.verse;
  const tagList = props.tags ? Object.values(props.tags).sort((a, b) => a.wordIndex - b.wordIndex) : [];
  const shareText = v ? `"${v.text}"\n\n${props.refLabel} (${props.versionLabel})\nIsraelite Study Bible` : '';
  return (
    <Sheet visible={!!v} onClose={props.onClose} title={props.refLabel} testID="verse-sheet">
      {v ? (
        <View style={{ gap: 18 }}>
          <Text selectable style={[styles.sheetVerse, { color: c.foreground }]}>{v.text}</Text>
          <View style={styles.actions}>
            <Button small variant="secondary" icon="share" title={t.share} testID="verse-share" onPress={() => void Share.share({ message: shareText })} />
            <Button small variant="secondary" icon={copied ? 'check' : 'copy'} title={copied ? t.copied : t.copy} testID="verse-copy"
              onPress={() => void Clipboard.setStringAsync(shareText).then(() => setCopied(true))} />
            <Button small variant={props.bookmarked ? 'primary' : 'secondary'} icon="bookmark" title={props.bookmarked ? t.bookmarked : t.bookmark} testID="verse-bookmark" onPress={props.onBookmark} />
            <Button small variant="secondary" icon="headphones" title={t.listen} testID="verse-listen" onPress={props.onListen} />
            <Button small variant="secondary" icon="image" title={props.shareImageLabel} testID="verse-share-image" onPress={props.onShareImage} />
            <Button small variant="secondary" icon="message-square" title={props.crossRefLabel} testID="verse-cross-refs" onPress={props.onCrossRefs} />
            {props.onEdit ? <Button small variant="outline" icon="edit-2" title={t.edit} testID="verse-admin-edit" onPress={props.onEdit} /> : null}
          </View>
          <View>
            <SectionLabel>{t.highlight}</SectionLabel>
            <View style={styles.actions}>
              {HIGHLIGHT_COLORS.map(col => (
                <Tap key={col} onPress={() => props.onHighlight(col)} testID={`highlight-color-${col}`} accessibilityLabel={`${t.highlight} ${col}`}
                  accessibilityState={{ selected: props.highlight === col }}
                  style={[styles.swatch, { backgroundColor: c[highlightKey(col)], borderColor: props.highlight === col ? c.foreground : c.border }]}><View /></Tap>
              ))}
              {props.highlight ? <Button small variant="ghost" title={t.removeHighlight} testID="highlight-remove" onPress={() => props.onHighlight(null)} /> : null}
            </View>
          </View>
          <View>
            <SectionLabel>{t.taggedWords}</SectionLabel>
            {!props.contextual ? <Text style={[styles.muted, { color: c.mutedForeground }]}>{t.noTags}</Text> :
              props.tagsLoading ? <SkeletonLines count={3} /> :
              !tagList.length ? <Text style={[styles.muted, { color: c.mutedForeground }]}>No source tags are recorded for this verse.</Text> :
              <View style={styles.actions}>
                {tagList.map(w => w.entries.map(e => (
                  <Tap key={`${w.wordIndex}-${e.strongsNumber}`} onPress={() => { props.onClose(); router.push(`/strongs/${e.strongsNumber}`); }}
                    testID={`tag-${w.wordIndex}-${e.strongsNumber}`} accessibilityLabel={`${w.surface}: ${e.strongsNumber}, ${e.gloss}`}
                    style={[styles.tag, { backgroundColor: c.card, borderColor: c.border }]}>
                    <Text style={[styles.tagSurface, { color: c.foreground }]}>{w.surface}</Text>
                    <Text style={[styles.tagNum, { color: c.primary }]}>{e.strongsNumber} {e.originalWord}</Text>
                  </Tap>
                )))}
              </View>}
            {props.sourceName && tagList.length ? <Text style={[styles.source, { color: c.mutedForeground }]}>{t.source}: {props.sourceName}</Text> : null}
          </View>
          <View>
            <SectionLabel>{t.notes}</SectionLabel>
            {props.notes.map(n => (
              <View key={n.id} style={[styles.note, { borderColor: c.border, backgroundColor: c.card }]}>
                <Text style={[styles.noteText, { color: c.foreground }]}>{n.content}</Text>
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  <Button small variant="ghost" title={t.edit} testID={`note-edit-${n.id}`} onPress={() => { setEditing(n.id); setDraft(n.content); }} />
                  <Button small variant="ghost" title={t.delete} testID={`note-delete-${n.id}`} loading={remove.isPending && remove.variables === n.id}
                    onPress={() => Alert.alert(t.delete, n.content.slice(0, 80), [{ text: t.cancel, style: 'cancel' }, { text: t.delete, style: 'destructive', onPress: () => remove.mutate(n.id) }])} />
                </View>
              </View>
            ))}
            <Field value={draft} onChangeText={setDraft} placeholder={t.notePlaceholder} multiline testID="note-input"
              style={{ minHeight: 84, paddingTop: 12, textAlignVertical: 'top' }} onFocus={() => { props.requireUser(); }} />
            <View style={[styles.actions, { marginTop: 8 }]}>
              <Button title={editing ? t.save : t.addNote} icon="edit-3" testID="note-save" disabled={!draft.trim()} loading={save.isPending}
                onPress={() => props.requireUser() && save.mutate()} small />
              {editing ? <Button title={t.cancel} variant="ghost" testID="note-cancel" onPress={() => { setEditing(null); setDraft(''); }} small /> : null}
            </View>
          </View>
        </View>
      ) : null}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: 16, paddingBottom: 8, borderBottomWidth: StyleSheet.hairlineWidth },
  titleBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', minHeight: 40 },
  title: { fontFamily: fonts.serifSemi, fontSize: 22, letterSpacing: -0.3, maxWidth: 300 },
  toolbar: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  versionPill: { borderWidth: 1, borderRadius: 14, paddingHorizontal: 12, minHeight: 30, justifyContent: 'center' },
  versionText: { fontFamily: fonts.sansBold, fontSize: 12, letterSpacing: 0.8 },
  hint: { fontFamily: fonts.sans, fontSize: 12.5, marginTop: 4 },
  chapterNum: { fontFamily: fonts.serifSemi, fontSize: 54, lineHeight: 60, marginBottom: 6 },
  chapterHead: { fontFamily: fonts.sansSemi, fontSize: 12, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 12 },
  intro: { fontFamily: fonts.serif },
  verse: { fontFamily: fonts.serif, marginBottom: 6, borderRadius: 4 },
  vnum: { fontFamily: fonts.sansBold },
  ilVerse: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', marginBottom: 10, borderRadius: 6 },
  ilNum: { paddingTop: 4, paddingRight: 4, minHeight: 32 },
  ilCell: { alignItems: 'center', paddingHorizontal: 3, paddingVertical: 3, marginRight: 2, marginBottom: 4, borderRadius: 6, borderWidth: 1, borderColor: 'transparent', minHeight: 44 },
  ilPrimary: { fontFamily: fonts.serif },
  ilSecondary: { fontFamily: fonts.serif, fontSize: 11.5, marginTop: 1 },
  ilNums: { fontFamily: fonts.sansMedium, fontSize: 9, marginTop: 1, opacity: 0.75 },
  heading: { fontFamily: fonts.serifSemi, marginTop: 14, marginBottom: 6, letterSpacing: -0.2 },
  source: { fontFamily: fonts.sans, fontSize: 12, marginTop: 14, lineHeight: 17 },
  nav: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 28 },
  versionRow: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderRadius: 10, padding: 12, marginBottom: 8, minHeight: 50 },
  versionCode: { fontFamily: fonts.sansBold, fontSize: 12, width: 58, letterSpacing: 0.6 },
  versionName: { flex: 1, fontFamily: fonts.sansMedium, fontSize: 15 },
  bookRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48, borderBottomWidth: StyleSheet.hairlineWidth },
  bookName: { fontFamily: fonts.serif, fontSize: 16.5, flex: 1 },
  bookCount: { fontFamily: fonts.sans, fontSize: 13 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cell: { width: 52, height: 48, borderRadius: 9, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  cellWide: { width: '100%' },
  cellText: { fontFamily: fonts.sansSemi, fontSize: 15 },
  wordEntry: { flexDirection: 'row', alignItems: 'center', gap: 14, borderWidth: 1, borderRadius: 10, padding: 14, marginBottom: 10 },
  orig: { fontFamily: fonts.serif, fontSize: 26 },
  wordNum: { fontFamily: fonts.sansBold, fontSize: 12.5, letterSpacing: 0.4 },
  gloss: { fontFamily: fonts.sans, fontSize: 15, marginTop: 2 },
  sheetVerse: { fontFamily: fonts.serif, fontSize: 18, lineHeight: 30 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  swatch: { width: 36, height: 36, borderRadius: 18, borderWidth: 2 },
  muted: { fontFamily: fonts.sans, fontSize: 13.5, lineHeight: 19 },
  tag: { borderWidth: 1, borderRadius: 9, paddingHorizontal: 10, paddingVertical: 7 },
  tagSurface: { fontFamily: fonts.serif, fontSize: 15 },
  tagNum: { fontFamily: fonts.sansSemi, fontSize: 11.5, marginTop: 1 },
  note: { borderWidth: 1, borderRadius: 10, padding: 12, marginBottom: 8 },
  noteText: { fontFamily: fonts.sans, fontSize: 14.5, lineHeight: 21 },
});
