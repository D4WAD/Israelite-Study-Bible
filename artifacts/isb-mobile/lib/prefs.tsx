import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

/* Public, device-level reading preferences (no account data lives here). */
export type Language = 'en' | 'es';
export type ThemeChoice = 'system' | 'light' | 'dark';
export type BibleVersion = 'isb' | 'kjv' | 'lexicon' | 'nlt' | 'niv' | 'esv' | 'gnt' | 'ts2009' | 'isb-es' | 'rv1960' | 'nvi-es' | 'lbla';
export type TtsVoice = 'onyx' | 'echo' | 'fable' | 'alloy' | 'nova' | 'shimmer';
export const TTS_VOICES: TtsVoice[] = ['onyx', 'echo', 'fable', 'alloy', 'nova', 'shimmer'];
export type SacredNameStyle = 'yahawah' | 'yahuah' | 'custom';
export interface CustomSacredNames { god: string; messiah: string; elohim: string; israel: string }
export interface ReadingPosition { bookId: number; chapter: number }

export const VERSION_LABELS: Record<BibleVersion, string> = {
  isb: 'ISB Edition', kjv: 'KJV with Apocrypha', lexicon: 'Lexicon (Interlinear)', nlt: 'New Living Translation',
  niv: 'New International Version', esv: 'English Standard Version', gnt: 'Good News Translation', ts2009: 'The Scriptures 2009',
  'isb-es': 'ISB Edición Española', rv1960: 'Reina-Valera 1960', 'nvi-es': 'Nueva Versión Internacional', lbla: 'La Biblia de las Américas',
};
export const ENGLISH_VERSIONS: BibleVersion[] = ['isb', 'kjv', 'lexicon', 'nlt', 'niv', 'esv', 'gnt', 'ts2009'];
export const SPANISH_VERSIONS: BibleVersion[] = ['isb-es', 'rv1960', 'nvi-es', 'lbla'];
export const CONTEXTUAL_VERSIONS: BibleVersion[] = ['isb', 'kjv', 'lexicon'];

const SPANISH_BOOK_NAMES: Record<string, string> = {
  Genesis: 'Génesis', Exodus: 'Éxodo', Leviticus: 'Levítico', Numbers: 'Números', Deuteronomy: 'Deuteronomio', Joshua: 'Josué',
  Judges: 'Jueces', Ruth: 'Rut', '1 Samuel': '1 Samuel', '2 Samuel': '2 Samuel', '1 Kings': '1 Reyes', '2 Kings': '2 Reyes',
  '1 Chronicles': '1 Crónicas', '2 Chronicles': '2 Crónicas', Ezra: 'Esdras', Nehemiah: 'Nehemías', Esther: 'Ester', Job: 'Job',
  Psalms: 'Salmos', Proverbs: 'Proverbios', Ecclesiastes: 'Eclesiastés', "Solomon's Song": 'Cantar de los Cantares', Isaiah: 'Isaías',
  Jeremiah: 'Jeremías', Lamentations: 'Lamentaciones', Ezekiel: 'Ezequiel', Daniel: 'Daniel', Hosea: 'Oseas', Joel: 'Joel', Amos: 'Amós',
  Obadiah: 'Abdías', Jonah: 'Jonás', Micah: 'Miqueas', Nahum: 'Nahúm', Habakkuk: 'Habacuc', Zephaniah: 'Sofonías', Haggai: 'Hageo',
  Zechariah: 'Zacarías', Malachi: 'Malaquías', Matthew: 'Mateo', Mark: 'Marcos', Luke: 'Lucas', John: 'Juan', Acts: 'Hechos',
  Romans: 'Romanos', '1 Corinthians': '1 Corintios', '2 Corinthians': '2 Corintios', Galatians: 'Gálatas', Ephesians: 'Efesios',
  Philippians: 'Filipenses', Colossians: 'Colosenses', '1 Thessalonians': '1 Tesalonicenses', '2 Thessalonians': '2 Tesalonicenses',
  '1 Timothy': '1 Timoteo', '2 Timothy': '2 Timoteo', Titus: 'Tito', Philemon: 'Filemón', Hebrews: 'Hebreos', James: 'Santiago',
  '1 Peter': '1 Pedro', '2 Peter': '2 Pedro', '1 John': '1 Juan', '2 John': '2 Juan', '3 John': '3 Juan', Jude: 'Judas',
  Revelation: 'Apocalipsis', '1 Esdras': '1 Esdras', '2 Esdras': '2 Esdras', Tobit: 'Tobías', Judith: 'Judit',
  'Additions to Esther': 'Adiciones a Ester', 'Wisdom of Solomon': 'Sabiduría de Salomón', Sirach: 'Eclesiástico (Sirácida)',
  Baruch: 'Baruc', 'Prayer of Azariah': 'Oración de Azarías', Susanna: 'Susana', 'Bel and the Dragon': 'Bel y el Dragón',
  'Prayer of Manasseh': 'Oración de Manasés', '1 Maccabees': '1 Macabeos', '2 Maccabees': '2 Macabeos', '3 Maccabees': '3 Macabeos',
  '4 Maccabees': '4 Macabeos',
};
const strip = (name: string) => name.replace(/\s*\([^)]+\)\s*$/, '').trim();

/* Sacred-name transform — identical rules to the website's lib/sacred-names.ts */
export function transformSacredNames(text: string, style: SacredNameStyle, custom?: CustomSacredNames): string {
  if (!text || style === 'yahawah') return text;
  let t = text;
  if (style === 'yahuah') {
    t = t.replace(/YAHAWASHI/g, 'YAHUSHA').replace(/Yahawashi/g, 'Yahusha').replace(/yahawashi/g, 'yahusha')
      .replace(/\bYahawah\b/g, 'Yahuah').replace(/\bYAHAWAH\b/g, 'YAHUAH').replace(/\byahawah\b/g, 'yahuah')
      .replace(/Ahlahayam/g, 'Elohim').replace(/ahlahayam/g, 'elohim').replace(/AHLAHAYAM/g, 'ELOHIM')
      .replace(/Yasharahla/g, 'Yisrael').replace(/YASHARAHLA/g, 'YISRAEL').replace(/Yasharahlites/g, 'Yisraelites')
      .replace(/Yasharahlite/g, 'Yisraelite').replace(/Ahlawah/g, 'Eloah').replace(/ahlawah/g, 'eloah').replace(/AHLAWAH/g, 'ELOAH')
      .replace(/Ahdawan/g, 'Adonai').replace(/ahdawan/g, 'adonai').replace(/Ahdan/g, 'Adon').replace(/ahdan/g, 'adon')
      .replace(/Ahla/g, 'El').replace(/ahla/g, 'el');
  } else if (style === 'custom' && custom) {
    const { god, messiah, elohim, israel } = custom;
    if (messiah) t = t.replace(/YAHAWASHI/g, messiah.toUpperCase()).replace(/Yahawashi/g, messiah).replace(/yahawashi/g, messiah.toLowerCase());
    if (god) t = t.replace(/\bYahawah\b/g, god).replace(/\bYAHAWAH\b/g, god.toUpperCase()).replace(/\byahawah\b/g, god.toLowerCase());
    if (elohim) t = t.replace(/Ahlahayam/g, elohim).replace(/ahlahayam/g, elohim.toLowerCase()).replace(/AHLAHAYAM/g, elohim.toUpperCase());
    if (israel) t = t.replace(/Yasharahla/g, israel).replace(/YASHARAHLA/g, israel.toUpperCase())
      .replace(/Yasharahlites/g, israel + (israel.endsWith('l') ? 'ites' : 's')).replace(/Yasharahlite/g, israel + (israel.endsWith('l') ? 'ite' : ''));
  }
  return t;
}

const STRINGS = {
  en: {
    read: 'Read', search: 'Search', study: 'Study', library: 'Library', settings: 'Settings',
    retry: 'Try again', loading: 'Loading', cancel: 'Cancel', save: 'Save', delete: 'Delete', edit: 'Edit', close: 'Close', done: 'Done',
    signIn: 'Sign in', signOut: 'Sign out', signInToSave: 'Sign in to keep highlights, notes and bookmarks with your account.',
    oldTestament: 'Old Testament', newTestament: 'New Testament', apocrypha: 'Apocrypha', introduction: 'Introduction',
    chapter: 'Chapter', chapters: 'Chapters', version: 'Version', books: 'Books', noIntro: 'No introduction is available for this book yet.',
    previous: 'Previous', next: 'Next', wordStudy: 'Word study', wordStudyOn: 'Tap any underlined word for its Strong\'s entry.',
    noTags: 'Contextual Strong\'s tags are available in ISB, KJV and Lexicon for the Old and New Testaments.',
    highlight: 'Highlight', removeHighlight: 'Remove highlight', notes: 'Notes', addNote: 'Add note', notePlaceholder: 'Write a study note for this verse',
    bookmark: 'Bookmark', bookmarked: 'Bookmarked', share: 'Share', copy: 'Copy', copied: 'Copied', listen: 'Listen', stop: 'Stop',
    taggedWords: 'Original-language words', source: 'Source', listenChapter: 'Listen to chapter',
    searchScripture: 'Scripture', strongs: "Strong's", dictionary: 'Dictionary', concordance: "Cruden's",
    searchPlaceholder: 'Search words or phrases', strongsPlaceholder: 'Number (H430, G2316) or word', typeMore: 'Type at least 3 letters to search Scripture.',
    noResults: 'Nothing matched that search.', loadMore: 'Load more', results: 'results',
    definition: 'Definition', pronunciation: 'Pronunciation', etymology: 'Etymology', partOfSpeech: 'Part of speech',
    gesenius: 'Gesenius Hebrew-Chaldee Lexicon', thayer: "Thayer's Greek-English Lexicon", fullUnavailable: 'No full-lexicon entry exists in the source for this number.',
    usage: 'Usage across Scripture', translatedAs: 'Translated as', occurrences: 'Occurrences', verses: 'verses',
    planTitle: 'Study plan', progress: 'Progress', todayDone: "Today's study is checked in", markToday: "Check in today's study", undo: 'Undo',
    complete: 'Mark complete', completed: 'Completed', remaining: 'Remaining', all: 'All', nextSession: 'Next session',
    reminders: 'Study reminders (9 AM and 7 PM local time)', timezone: 'Time zone', useDeviceZone: "Use this device's time zone",
    skipTitle: 'Skip forward', skipNote: "Premium and admin users can choose a later session. Earlier sessions stay unfinished, and today's check-in stays unchanged.",
    skipNext: 'Skip to next session', skipChoose: 'Choose a later session', skipReturn: 'Return to first unfinished session',
    signInStudy: 'Sign in to record progress, daily check-ins and reminders.', sessions: 'sessions', of: 'of',
    language: 'Language', sacredNames: 'Sacred names', theme: 'Appearance', textSize: 'Reading size', system: 'System', light: 'Sepia', dark: 'Dark',
    account: 'Account', deleteAccount: 'Delete account', deleteConfirm: 'This permanently deletes your account, notes, highlights, bookmarks and study progress. Apple subscriptions must be cancelled separately in Apple settings.',
    premium: 'Premium', offlineLibrary: 'Offline library', bookmarksNotes: 'Bookmarks & notes', apocryphaResearch: 'Apocrypha research',
    customNames: 'Custom names', god: 'Name of the Most High', messiah: 'Name of the Messiah', elohim: 'Word for God', israel: 'Name for Israel',
    verseOfDay: 'Verse of the Day', readChapter: 'Read chapter', offline: 'Offline — showing saved data',
  },
  es: {
    read: 'Leer', search: 'Buscar', study: 'Estudio', library: 'Biblioteca', settings: 'Ajustes',
    retry: 'Reintentar', loading: 'Cargando', cancel: 'Cancelar', save: 'Guardar', delete: 'Eliminar', edit: 'Editar', close: 'Cerrar', done: 'Listo',
    signIn: 'Iniciar sesión', signOut: 'Cerrar sesión', signInToSave: 'Inicia sesión para guardar resaltados, notas y marcadores en tu cuenta.',
    oldTestament: 'Antiguo Testamento', newTestament: 'Nuevo Testamento', apocrypha: 'Apócrifos', introduction: 'Introducción',
    chapter: 'Capítulo', chapters: 'Capítulos', version: 'Versión', books: 'Libros', noIntro: 'Aún no hay introducción para este libro.',
    previous: 'Anterior', next: 'Siguiente', wordStudy: 'Estudio de palabras', wordStudyOn: 'Toca una palabra subrayada para ver su entrada Strong.',
    noTags: 'Las etiquetas Strong contextuales están disponibles en ISB, KJV y Léxico para el Antiguo y Nuevo Testamento.',
    highlight: 'Resaltar', removeHighlight: 'Quitar resaltado', notes: 'Notas', addNote: 'Añadir nota', notePlaceholder: 'Escribe una nota de estudio para este versículo',
    bookmark: 'Marcador', bookmarked: 'Guardado', share: 'Compartir', copy: 'Copiar', copied: 'Copiado', listen: 'Escuchar', stop: 'Detener',
    taggedWords: 'Palabras del idioma original', source: 'Fuente', listenChapter: 'Escuchar capítulo',
    searchScripture: 'Escritura', strongs: 'Strong', dictionary: 'Diccionario', concordance: 'Cruden',
    searchPlaceholder: 'Buscar palabras o frases', strongsPlaceholder: 'Número (H430, G2316) o palabra', typeMore: 'Escribe al menos 3 letras para buscar.',
    noResults: 'No hubo resultados.', loadMore: 'Cargar más', results: 'resultados',
    definition: 'Definición', pronunciation: 'Pronunciación', etymology: 'Etimología', partOfSpeech: 'Categoría gramatical',
    gesenius: 'Léxico hebreo-caldeo de Gesenius', thayer: 'Léxico griego-inglés de Thayer', fullUnavailable: 'La fuente no contiene una entrada de léxico completa para este número.',
    usage: 'Uso en las Escrituras', translatedAs: 'Traducido como', occurrences: 'Apariciones', verses: 'versículos',
    planTitle: 'Plan de estudio', progress: 'Progreso', todayDone: 'El estudio de hoy está registrado', markToday: 'Registrar el estudio de hoy', undo: 'Deshacer',
    complete: 'Marcar completada', completed: 'Completadas', remaining: 'Pendientes', all: 'Todas', nextSession: 'Siguiente sesión',
    reminders: 'Recordatorios (9 AM y 7 PM hora local)', timezone: 'Zona horaria', useDeviceZone: 'Usar la zona de este dispositivo',
    skipTitle: 'Saltar hacia adelante', skipNote: 'Los usuarios premium y administradores pueden elegir una sesión posterior. Las anteriores siguen pendientes y el registro de hoy no cambia.',
    skipNext: 'Saltar a la siguiente sesión', skipChoose: 'Elegir una sesión posterior', skipReturn: 'Volver a la primera sesión pendiente',
    signInStudy: 'Inicia sesión para registrar progreso, registros diarios y recordatorios.', sessions: 'sesiones', of: 'de',
    language: 'Idioma', sacredNames: 'Nombres sagrados', theme: 'Apariencia', textSize: 'Tamaño de lectura', system: 'Sistema', light: 'Sepia', dark: 'Oscuro',
    account: 'Cuenta', deleteAccount: 'Eliminar cuenta', deleteConfirm: 'Esto elimina permanentemente tu cuenta, notas, resaltados, marcadores y progreso. Las suscripciones de Apple deben cancelarse por separado en Ajustes.',
    premium: 'Premium', offlineLibrary: 'Biblioteca sin conexión', bookmarksNotes: 'Marcadores y notas', apocryphaResearch: 'Investigación de Apócrifos',
    customNames: 'Nombres personalizados', god: 'Nombre del Altísimo', messiah: 'Nombre del Mesías', elohim: 'Palabra para Dios', israel: 'Nombre para Israel',
    verseOfDay: 'Versículo del día', readChapter: 'Leer capítulo', offline: 'Sin conexión — mostrando datos guardados',
  },
};
export type Strings = typeof STRINGS.en;

interface Prefs {
  ready: boolean; language: Language; theme: ThemeChoice; version: BibleVersion; sacredNameStyle: SacredNameStyle;
  customNames: CustomSacredNames; fontScale: number; position: ReadingPosition;
  accentColor: string | null; ttsVoice: TtsVoice; ttsRate: number; layout: { order: string[]; hidden: string[] } | null;
  setAccentColor(hex: string | null): void; setTtsVoice(v: TtsVoice): void; setTtsRate(r: number): void; setLayout(l: { order: string[]; hidden: string[] } | null): void;
  t: Strings; isSpanish: boolean;
  setLanguage(l: Language): void; setTheme(t: ThemeChoice): void; setVersion(v: BibleVersion): void;
  setSacredNameStyle(s: SacredNameStyle): void; setCustomNames(n: CustomSacredNames): void; setFontScale(n: number): void;
  setPosition(p: ReadingPosition): void;
  displayBookName(name: string): string; sn(text: string): string;
}
const KEY = 'isb.prefs.v1';
const defaults = {
  language: 'en' as Language, theme: 'system' as ThemeChoice, version: 'isb' as BibleVersion, sacredNameStyle: 'yahawah' as SacredNameStyle,
  customNames: { god: '', messiah: '', elohim: '', israel: '' }, fontScale: 1, position: { bookId: 1, chapter: 1 },
  accentColor: null as string | null, ttsVoice: 'onyx' as TtsVoice, ttsRate: 1, layout: null as { order: string[]; hidden: string[] } | null,
};
const Ctx = createContext<Prefs | null>(null);

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState(defaults);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(KEY).then(raw => {
      if (raw) { try { setState(s => ({ ...s, ...JSON.parse(raw) })); } catch { /* corrupt prefs fall back to defaults */ } }
    }).finally(() => setReady(true));
  }, []);
  const update = useCallback((patch: Partial<typeof defaults>) => {
    setState(s => { const next = { ...s, ...patch }; void AsyncStorage.setItem(KEY, JSON.stringify(next)); return next; });
  }, []);
  const setLanguage = useCallback((language: Language) => {
    setState(s => {
      let version = s.version;
      if (language === 'es' && ENGLISH_VERSIONS.includes(version)) {
        const m: Record<string, BibleVersion> = { isb: 'isb-es', kjv: 'rv1960', lexicon: 'isb-es', nlt: 'rv1960', niv: 'nvi-es', esv: 'lbla', gnt: 'rv1960', ts2009: 'rv1960' };
        version = m[version] ?? 'isb-es';
      } else if (language === 'en' && SPANISH_VERSIONS.includes(version)) {
        const m: Record<string, BibleVersion> = { 'isb-es': 'isb', rv1960: 'kjv', 'nvi-es': 'niv', lbla: 'esv' };
        version = m[version] ?? 'isb';
      }
      const next = { ...s, language, version }; void AsyncStorage.setItem(KEY, JSON.stringify(next)); return next;
    });
  }, []);
  const isSpanish = SPANISH_VERSIONS.includes(state.version);
  const value = useMemo<Prefs>(() => ({
    ...state, ready, t: STRINGS[state.language], isSpanish, setLanguage,
    setTheme: theme => update({ theme }), setVersion: version => update({ version }),
    setSacredNameStyle: sacredNameStyle => update({ sacredNameStyle }), setCustomNames: customNames => update({ customNames }),
    setFontScale: fontScale => update({ fontScale: Math.min(1.6, Math.max(0.8, Math.round(fontScale * 100) / 100)) }),
    setPosition: position => update({ position }),
    setAccentColor: hex => update({ accentColor: hex && /^#[0-9a-f]{6}$/i.test(hex) ? hex.toUpperCase() : null }),
    setTtsVoice: ttsVoice => update({ ttsVoice: TTS_VOICES.includes(ttsVoice) ? ttsVoice : 'onyx' }),
    setTtsRate: r => update({ ttsRate: Math.min(2, Math.max(0.5, r)) }),
    setLayout: layout => update({ layout }),
    displayBookName: (name: string) => {
      const base = strip(name);
      if (isSpanish) {
        const es = SPANISH_BOOK_NAMES[base];
        if (!es) return state.version === 'isb-es' ? name : base;
        if (state.version === 'isb-es') { const tr = name.match(/\(([^)]+)\)$/); return tr ? `${es} (${tr[1]})` : es; }
        return es;
      }
      return state.version !== 'isb' && state.version !== 'lexicon' ? base : name;
    },
    sn: (text: string) => transformSacredNames(text, state.sacredNameStyle, state.customNames),
  }), [state, ready, isSpanish, setLanguage, update]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export function usePrefs() {
  const v = useContext(Ctx);
  if (!v) throw new Error('PreferencesProvider is missing.');
  return v;
}
