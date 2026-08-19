export const PREMIUM_PANEL_OPTIONS = [
  { id: "read", title: "Read Bible", titleEs: "Leer la Biblia" },
  { id: "bible-ai", title: "Bible AI", titleEs: "Biblia IA" },
  { id: "search", title: "Search", titleEs: "Buscar" },
  { id: "strongs", title: "Strong's Concordance", titleEs: "Concordancia de Strong" },
  { id: "dictionary", title: "Dictionary", titleEs: "Diccionario" },
  { id: "crudens", title: "Cruden's Concordance", titleEs: "Concordancia de Cruden" },
  { id: "kings", title: "Kings", titleEs: "Reyes" },
  { id: "prophets", title: "Prophets", titleEs: "Profetas" },
  { id: "maps", title: "Biblical Maps", titleEs: "Mapas Bíblicos" },
  { id: "feasts", title: "Feast Days", titleEs: "Días de Fiesta" },
  { id: "laws", title: "Laws of Moses", titleEs: "Leyes de Moisés" },
  { id: "yahawashi", title: "Yahawashi", titleEs: "Yahawashi" },
  { id: "disciples", title: "12 Disciples", titleEs: "12 Discípulos" },
  { id: "paul", title: "Saul/Paul", titleEs: "Saulo/Pablo" },
  { id: "david", title: "King David", titleEs: "Rey David" },
  { id: "history", title: "Israelite History", titleEs: "Historia Israelita" },
  { id: "lashawan", title: "Learn Lashawan Qadash", titleEs: "Aprender Lashawan Qadash" },
  { id: "original-translator", title: "Original-Text Translator", titleEs: "Traductor de Texto Original" },
  { id: "translator", title: "Study Keyboard", titleEs: "Teclado de Estudio" },
  { id: "bookmarks", title: "Notes & Bookmarks", titleEs: "Notas y Marcadores" },
  { id: "clean-check", title: "Clean or Unclean?", titleEs: "¿Limpio o Inmundo?" },
  { id: "music", title: "Truth Muzic Radio", titleEs: "Radio Truth Muzic" },
  { id: "community", title: "Community", titleEs: "Comunidad" },
  { id: "notifications", title: "Notifications", titleEs: "Notificaciones" },
  { id: "clip-studio", title: "Clip Studio", titleEs: "Estudio de Clips" },
  { id: "media-studio", title: "Media Studio", titleEs: "Estudio de Medios" },
] as const;

export type PremiumPanelId = (typeof PREMIUM_PANEL_OPTIONS)[number]["id"];

export const PREMIUM_PANEL_IDS = new Set<string>(
  PREMIUM_PANEL_OPTIONS.map((panel) => panel.id),
);

export const DEFAULT_PREMIUM_PANEL_IDS: PremiumPanelId[] = [
  "clip-studio",
  "media-studio",
];