import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/account-auth';

/* Mirrors lib/db/src/schema/premium-panels.ts and the web usePremiumPanels hook. */
export const PREMIUM_PANEL_OPTIONS = [
  { id: 'read', title: 'Read Bible', titleEs: 'Leer la Biblia' }, { id: 'search', title: 'Search', titleEs: 'Buscar' },
  { id: 'strongs', title: "Strong's Concordance", titleEs: 'Concordancia de Strong' }, { id: 'dictionary', title: 'Dictionary', titleEs: 'Diccionario' },
  { id: 'crudens', title: "Cruden's Concordance", titleEs: 'Concordancia de Cruden' }, { id: 'kings', title: 'Kings', titleEs: 'Reyes' },
  { id: 'prophets', title: 'Prophets', titleEs: 'Profetas' }, { id: 'maps', title: 'Biblical Maps', titleEs: 'Mapas Bíblicos' },
  { id: 'feasts', title: 'Feast Days', titleEs: 'Días de Fiesta' }, { id: 'laws', title: 'Laws of Moses', titleEs: 'Leyes de Moisés' },
  { id: 'yahawashi', title: 'Yahawashi', titleEs: 'Yahawashi' }, { id: 'disciples', title: '12 Disciples', titleEs: '12 Discípulos' },
  { id: 'paul', title: 'Saul/Paul', titleEs: 'Saulo/Pablo' }, { id: 'david', title: 'King David', titleEs: 'Rey David' },
  { id: 'history', title: 'Israelite History', titleEs: 'Historia Israelita' }, { id: 'lashawan', title: 'Learn Lashawan Qadash', titleEs: 'Aprender Lashawan Qadash' },
  { id: 'original-translator', title: 'Original-Text Translator', titleEs: 'Traductor de Texto Original' }, { id: 'translator', title: 'Study Keyboard', titleEs: 'Teclado de Estudio' },
  { id: 'bookmarks', title: 'Notes & Bookmarks', titleEs: 'Notas y Marcadores' }, { id: 'clean-check', title: 'Clean or Unclean?', titleEs: '¿Limpio o Inmundo?' },
  { id: 'music', title: 'Truth Muzic Radio', titleEs: 'Radio Truth Muzic' }, { id: 'community', title: 'Community', titleEs: 'Comunidad' },
  { id: 'notifications', title: 'Notifications', titleEs: 'Notificaciones' }, { id: 'clip-studio', title: 'Clip Studio', titleEs: 'Estudio de Clips' },
  { id: 'media-studio', title: 'Media Studio', titleEs: 'Estudio de Medios' },
] as const;
const ALL = new Set<string>(PREMIUM_PANEL_OPTIONS.map(p => p.id));
const DEFAULTS = ['clip-studio', 'media-studio'];

export function usePremiumPanels() {
  const { user, isLoading } = useAuth();
  const q = useQuery({ queryKey: ['premium-panels'], queryFn: () => api<{ panelIds: string[] }>('/api/premium-panels'), staleTime: 15_000, refetchInterval: 15_000 });
  const unavailable = q.isLoading || q.isError || !q.data;
  const set = new Set(q.data?.panelIds ?? DEFAULTS);
  const isPremiumPanel = (id: string) => id === 'bible-ai' ? false : unavailable ? ALL.has(id) : set.has(id);
  const canAccessPanel = (id: string) => id === 'bible-ai' || !!user?.isAdmin || !!user?.isPremium || (!unavailable && !isPremiumPanel(id));
  return { panelIds: q.data?.panelIds ?? DEFAULTS, isPremiumPanel, canAccessPanel, isLoading: q.isLoading || isLoading, query: q };
}
