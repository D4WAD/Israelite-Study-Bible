import { useEffect, useMemo, useRef } from 'react';
import type { Feather } from '@expo/vector-icons';
import type React from 'react';
import { publicGet } from '@/lib/offline';
import { usePrefs } from '@/lib/prefs';

/* Native mirror of the website's lib/layout-context.tsx ALL_PANELS (same ids, order, fixed rule and default-layout contract). */
export type PanelDef = { id: string; title: string; titleEs: string; route: string; icon: React.ComponentProps<typeof Feather>['name']; fixed?: boolean };
export const ALL_PANELS: PanelDef[] = [
  { id: 'read', title: 'Read Bible', titleEs: 'Leer la Biblia', route: '/', icon: 'book-open', fixed: true },
  { id: 'study-plan', title: 'Bible Study Plan', titleEs: 'Plan de Estudio Bíblico', route: '/study', icon: 'calendar' },
  { id: 'study-progress', title: 'Bible Study Progress', titleEs: 'Progreso del Estudio Bíblico', route: '/study-progress', icon: 'check-square' },
  { id: 'bible-ai', title: 'Bible AI', titleEs: 'IA Bíblica', route: '/bible-ai', icon: 'cpu' },
  { id: 'search', title: 'Search', titleEs: 'Buscar', route: '/search', icon: 'search' },
  { id: 'strongs', title: "Strong's Concordance", titleEs: 'Concordancia de Strong', route: '/search', icon: 'hash' },
  { id: 'dictionary', title: 'Dictionary', titleEs: 'Diccionario', route: '/dictionary', icon: 'book' },
  { id: 'crudens', title: "Cruden's Concordance", titleEs: 'Concordancia de Cruden', route: '/crudens', icon: 'list' },
  { id: 'kings', title: 'Kings of Yasharahla/Ephraim (Ahparyam) & Judah (Yahawadah)', titleEs: 'Reyes de Yasharahla/Efraín (Ahparyam) y Judá (Yahawadah)', route: '/kings', icon: 'award' },
  { id: 'prophets', title: 'Prophets of Scripture', titleEs: 'Profetas de las Escrituras', route: '/prophets', icon: 'mic' },
  { id: 'maps', title: 'Biblical Maps', titleEs: 'Mapas Bíblicos', route: '/maps', icon: 'map' },
  { id: 'feasts', title: 'Feast Days', titleEs: 'Días de Fiesta', route: '/feasts', icon: 'sun' },
  { id: 'laws', title: 'Laws of Moses', titleEs: 'Leyes de Moisés', route: '/laws', icon: 'shield' },
  { id: 'yahawashi', title: 'Yahawashi', titleEs: 'Yahawashi', route: '/yahawashi', icon: 'star' },
  { id: 'disciples', title: '12 Disciples', titleEs: '12 Discípulos', route: '/disciples', icon: 'users' },
  { id: 'paul', title: "Saul/Paul (Sha'ahwala/Inayawa)", titleEs: "Saulo/Pablo (Sha'ahwala/Inayawa)", route: '/paul', icon: 'feather' },
  { id: 'david', title: 'King David (Dawad)', titleEs: 'Rey David (Dawad)', route: '/david', icon: 'music' },
  { id: 'history', title: 'Israelite History', titleEs: 'Historia Israelita', route: '/history', icon: 'clock' },
  { id: 'lashawan', title: 'Learn Lashawan Qadash', titleEs: 'Aprender Lashawan Qadash', route: '/lashawan-qadash', icon: 'type' },
  { id: 'original-translator', title: 'Original-Text Translator', titleEs: 'Traductor de Texto Original', route: '/translator', icon: 'globe' },
  { id: 'translator', title: 'Study Keyboard', titleEs: 'Teclado de Estudio', route: '/name-translator', icon: 'edit-3' },
  { id: 'bookmarks', title: 'Notes & Bookmarks', titleEs: 'Notas y Marcadores', route: '/bookmarks', icon: 'bookmark' },
  { id: 'clean-check', title: 'Clean or Unclean?', titleEs: '¿Limpio o Inmundo?', route: '/clean-check', icon: 'check-circle' },
  { id: 'music', title: 'Truth Muzic Radio', titleEs: 'Radio Truth Muzic', route: '/music', icon: 'radio' },
  { id: 'community', title: 'Community', titleEs: 'Comunidad', route: '/community', icon: 'message-circle' },
  { id: 'notifications', title: 'Notifications', titleEs: 'Notificaciones', route: '/notifications', icon: 'bell' },
];
export const DEFAULT_ORDER = ALL_PANELS.map(p => p.id);
export type LayoutPrefs = { order: string[]; hidden: string[] };

export function validateLayout(parsed: unknown): LayoutPrefs {
  const p = parsed as Partial<LayoutPrefs> | null;
  if (!p || !Array.isArray(p.order) || !Array.isArray(p.hidden)) return { order: DEFAULT_ORDER, hidden: [] };
  const known = new Set(DEFAULT_ORDER);
  const order = p.order.filter((id): id is string => typeof id === 'string' && known.has(id));
  const unique = order.filter((id, i) => order.indexOf(id) === i);
  return {
    order: [...unique, ...DEFAULT_ORDER.filter(id => !unique.includes(id))],
    hidden: p.hidden.filter((id): id is string => typeof id === 'string' && known.has(id) && !ALL_PANELS.find(x => x.id === id)?.fixed),
  };
}

/** Same behaviour as web useLayout: local prefs win; otherwise the admin default layout is adopted once and stored. */
export function useLayout() {
  const { layout, setLayout } = usePrefs();
  const fetched = useRef(false);
  useEffect(() => {
    if (layout || fetched.current) return;
    fetched.current = true;
    publicGet<LayoutPrefs | null>('/api/default-layout').then(d => { if (d && d.order) setLayout(validateLayout(d)); }).catch(() => undefined);
  }, [layout, setLayout]);
  const prefs = useMemo(() => validateLayout(layout ?? { order: DEFAULT_ORDER, hidden: [] }), [layout]);
  const hidden = useMemo(() => new Set(prefs.hidden), [prefs.hidden]);
  const panels = useMemo(() => prefs.order.map(id => ALL_PANELS.find(p => p.id === id)!).filter(p => p && !hidden.has(p.id)), [prefs.order, hidden]);
  const save = (next: LayoutPrefs) => setLayout(validateLayout(next));
  const move = (id: string, dir: -1 | 1) => {
    const o = [...prefs.order]; const i = o.indexOf(id); const j = i + dir;
    if (i < 0 || j < 0 || j >= o.length) return;
    [o[i], o[j]] = [o[j], o[i]]; save({ order: o, hidden: prefs.hidden });
  };
  return {
    order: prefs.order, hidden, panels,
    moveUp: (id: string) => move(id, -1), moveDown: (id: string) => move(id, 1),
    toggleVisibility: (id: string) => { if (ALL_PANELS.find(p => p.id === id)?.fixed) return; save({ order: prefs.order, hidden: hidden.has(id) ? prefs.hidden.filter(x => x !== id) : [...prefs.hidden, id] }); },
    resetLayout: () => save({ order: DEFAULT_ORDER, hidden: [] }),
    isDefault: prefs.hidden.length === 0 && prefs.order.every((id, i) => id === DEFAULT_ORDER[i]),
  };
}
