export type KeyboardMode = "english" | "modern" | "paleo" | "lashawan_modern" | "lashawan_paleo";

export interface CharEntry {
  char: string;
  name: string;
}

export const MODERN_HEBREW: CharEntry[] = [
  { char: "\u05D0", name: "Aleph" }, { char: "\u05D1", name: "Bet" }, { char: "\u05D2", name: "Gimel" },
  { char: "\u05D3", name: "Dalet" }, { char: "\u05D4", name: "He" }, { char: "\u05D5", name: "Vav" },
  { char: "\u05D6", name: "Zayin" }, { char: "\u05D7", name: "Chet" }, { char: "\u05D8", name: "Tet" },
  { char: "\u05D9", name: "Yod" }, { char: "\u05DB", name: "Kaf" }, { char: "\u05DC", name: "Lamed" },
  { char: "\u05DE", name: "Mem" }, { char: "\u05E0", name: "Nun" }, { char: "\u05E1", name: "Samekh" },
  { char: "\u05E2", name: "Ayin" }, { char: "\u05E4", name: "Pe" }, { char: "\u05E6", name: "Tsadi" },
  { char: "\u05E7", name: "Qof" }, { char: "\u05E8", name: "Resh" }, { char: "\u05E9", name: "Shin" },
  { char: "\u05EA", name: "Tav" },
  { char: "\u05DA", name: "Kaf (final)" }, { char: "\u05DD", name: "Mem (final)" },
  { char: "\u05DF", name: "Nun (final)" }, { char: "\u05E3", name: "Pe (final)" },
  { char: "\u05E5", name: "Tsadi (final)" },
];

export const PALEO_HEBREW: CharEntry[] = [
  { char: "\uD802\uDD00", name: "Aleph" }, { char: "\uD802\uDD01", name: "Beth" },
  { char: "\uD802\uDD02", name: "Gimel" }, { char: "\uD802\uDD03", name: "Daleth" },
  { char: "\uD802\uDD04", name: "He" }, { char: "\uD802\uDD05", name: "Waw" },
  { char: "\uD802\uDD06", name: "Zayin" }, { char: "\uD802\uDD07", name: "Heth" },
  { char: "\uD802\uDD08", name: "Teth" }, { char: "\uD802\uDD09", name: "Yodh" },
  { char: "\uD802\uDD0A", name: "Kaph" }, { char: "\uD802\uDD0B", name: "Lamedh" },
  { char: "\uD802\uDD0C", name: "Mem" }, { char: "\uD802\uDD0D", name: "Nun" },
  { char: "\uD802\uDD0E", name: "Samekh" }, { char: "\uD802\uDD0F", name: "Ayin" },
  { char: "\uD802\uDD10", name: "Pe" }, { char: "\uD802\uDD11", name: "Tsadi" },
  { char: "\uD802\uDD12", name: "Qoph" }, { char: "\uD802\uDD13", name: "Resh" },
  { char: "\uD802\uDD14", name: "Shin" }, { char: "\uD802\uDD15", name: "Taw" },
];

export const LQ_MODERN: CharEntry[] = [
  { char: "\u05D0", name: "Ah" }, { char: "\u05D1", name: "Ba" }, { char: "\u05D2", name: "Ga" },
  { char: "\u05D3", name: "Da" }, { char: "\u05D4", name: "Ha" }, { char: "\u05D5", name: "Wa" },
  { char: "\u05D6", name: "Za" }, { char: "\u05D7", name: "Cha" }, { char: "\u05D8", name: "Ta" },
  { char: "\u05D9", name: "Ya" }, { char: "\u05DB", name: "Ka" }, { char: "\u05DC", name: "La" },
  { char: "\u05DE", name: "Ma" }, { char: "\u05E0", name: "Na" }, { char: "\u05E1", name: "Sa" },
  { char: "\u05E2", name: "I" }, { char: "\u05E4", name: "Pa" }, { char: "\u05E6", name: "Taza" },
  { char: "\u05E7", name: "Qa" }, { char: "\u05E8", name: "Ra" }, { char: "\u05E9", name: "Sha" },
  { char: "\u05EA", name: "Tha" },
  { char: "\u05DA", name: "Ka (final)" }, { char: "\u05DD", name: "Ma (final)" },
  { char: "\u05DF", name: "Na (final)" }, { char: "\u05E3", name: "Pa (final)" },
  { char: "\u05E5", name: "Taza (final)" },
];

export const LQ_PALEO: CharEntry[] = [
  { char: "\uD802\uDD00", name: "Ah" }, { char: "\uD802\uDD01", name: "Ba" },
  { char: "\uD802\uDD02", name: "Ga" }, { char: "\uD802\uDD03", name: "Da" },
  { char: "\uD802\uDD04", name: "Ha" }, { char: "\uD802\uDD05", name: "Wa" },
  { char: "\uD802\uDD06", name: "Za" }, { char: "\uD802\uDD07", name: "Cha" },
  { char: "\uD802\uDD08", name: "Ta" }, { char: "\uD802\uDD09", name: "Ya" },
  { char: "\uD802\uDD0A", name: "Ka" }, { char: "\uD802\uDD0B", name: "La" },
  { char: "\uD802\uDD0C", name: "Ma" }, { char: "\uD802\uDD0D", name: "Na" },
  { char: "\uD802\uDD0E", name: "Sa" }, { char: "\uD802\uDD0F", name: "I" },
  { char: "\uD802\uDD10", name: "Pa" }, { char: "\uD802\uDD11", name: "Taza" },
  { char: "\uD802\uDD12", name: "Qa" }, { char: "\uD802\uDD13", name: "Ra" },
  { char: "\uD802\uDD14", name: "Sha" }, { char: "\uD802\uDD15", name: "Tha" },
];

export const MODE_INFO: Record<KeyboardMode, { label: string; short: string; desc: string; badge?: string }> = {
  english: { label: "English", short: "English", desc: "Standard English keyboard" },
  modern: { label: "Modern Hebrew", short: "Modern", desc: "Square Hebrew script used in the Bible and modern Israel" },
  paleo: { label: "Paleo Hebrew", short: "Paleo", desc: "Ancient Phoenician script, the original Hebrew letters (c. 1000 BCE)" },
  lashawan_modern: { label: "Lashawan Qadash (Modern)", short: "LQ Modern", desc: "Ancient Hebrew sounds with Modern Hebrew letters", badge: "Ancient sounds · Modern letters" },
  lashawan_paleo: { label: "Lashawan Qadash (Paleo)", short: "LQ Paleo", desc: "Ancient Hebrew sounds with Paleo Hebrew letters", badge: "Ancient sounds · Paleo letters" },
};

export const CHAR_SETS: Record<Exclude<KeyboardMode, "english">, CharEntry[]> = {
  modern: MODERN_HEBREW,
  paleo: PALEO_HEBREW,
  lashawan_modern: LQ_MODERN,
  lashawan_paleo: LQ_PALEO,
};

export const ENGLISH_KEYS = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["Z", "X", "C", "V", "B", "N", "M"],
];

export interface LetterEntry {
  lashawan: string;
  ancient: string;
  modern: string;
  name: string;
  sound: string;
  pictograph: string;
}

export const LETTER_MAP: Record<string, LetterEntry> = {
  a: { lashawan: "AL", ancient: "\u{10900}", modern: "א", name: "AL", sound: "Ah", pictograph: "Ox Head" },
  b: { lashawan: "Bat", ancient: "\u{10901}", modern: "ב", name: "Bat", sound: "Ba", pictograph: "Tent" },
  c: { lashawan: "Kap", ancient: "\u{1090A}", modern: "כ", name: "Kap", sound: "Ka", pictograph: "Open Palm" },
  d: { lashawan: "Dal", ancient: "\u{10903}", modern: "ד", name: "Dal", sound: "Da", pictograph: "Door" },
  e: { lashawan: "Hay", ancient: "\u{10904}", modern: "ה", name: "Hay", sound: "Ha", pictograph: "Man With Arms Up" },
  f: { lashawan: "Pay", ancient: "\u{10910}", modern: "פ", name: "Pay", sound: "Pa", pictograph: "Mouth" },
  g: { lashawan: "Gam", ancient: "\u{10902}", modern: "ג", name: "Gam", sound: "Ga", pictograph: "Foot" },
  h: { lashawan: "Chat", ancient: "\u{10907}", modern: "ח", name: "Chat", sound: "Cha", pictograph: "Wall" },
  i: { lashawan: "Yad", ancient: "\u{10909}", modern: "י", name: "Yad", sound: "Ya", pictograph: "Arm & Hand" },
  j: { lashawan: "Yad", ancient: "\u{10909}", modern: "י", name: "Yad", sound: "Ya", pictograph: "Arm & Hand" },
  k: { lashawan: "Kap", ancient: "\u{1090A}", modern: "כ", name: "Kap", sound: "Ka", pictograph: "Open Palm" },
  l: { lashawan: "Lam", ancient: "\u{1090B}", modern: "ל", name: "Lam", sound: "La", pictograph: "Shepherd's Staff" },
  m: { lashawan: "Mam", ancient: "\u{1090C}", modern: "מ", name: "Mam", sound: "Ma", pictograph: "Water" },
  n: { lashawan: "Nan", ancient: "\u{1090D}", modern: "נ", name: "Nan", sound: "Na", pictograph: "Seed" },
  o: { lashawan: "Ayin", ancient: "\u{1090F}", modern: "ע", name: "Ayin", sound: "I", pictograph: "Eye" },
  p: { lashawan: "Pay", ancient: "\u{10910}", modern: "פ", name: "Pay", sound: "Pa", pictograph: "Mouth" },
  q: { lashawan: "Qwah", ancient: "\u{10912}", modern: "ק", name: "Qwah", sound: "Qa", pictograph: "Sun On Horizon" },
  r: { lashawan: "Rash", ancient: "\u{10913}", modern: "ר", name: "Rash", sound: "Ra", pictograph: "Man's Head" },
  s: { lashawan: "Sam", ancient: "\u{1090E}", modern: "ס", name: "Sam", sound: "Sa", pictograph: "Thorn" },
  t: { lashawan: "Taw", ancient: "\u{10915}", modern: "ת", name: "Taw", sound: "Tha", pictograph: "Cross" },
  u: { lashawan: "Waw", ancient: "\u{10905}", modern: "ו", name: "Waw", sound: "Wa", pictograph: "Nail" },
  v: { lashawan: "Waw", ancient: "\u{10905}", modern: "ו", name: "Waw", sound: "Wa", pictograph: "Nail" },
  w: { lashawan: "Waw", ancient: "\u{10905}", modern: "ו", name: "Waw", sound: "Wa", pictograph: "Nail" },
  x: { lashawan: "Sam", ancient: "\u{1090E}", modern: "ס", name: "Sam", sound: "Sa", pictograph: "Thorn" },
  y: { lashawan: "Yad", ancient: "\u{10909}", modern: "י", name: "Yad", sound: "Ya", pictograph: "Arm & Hand" },
  z: { lashawan: "Zan", ancient: "\u{10906}", modern: "ז", name: "Zan", sound: "Za", pictograph: "Weapon" },
};

export const DIGRAPH_MAP: Record<string, LetterEntry> = {
  sh: { lashawan: "Shan", ancient: "\u{10914}", modern: "שׁ", name: "Shan", sound: "Sha", pictograph: "Teeth" },
  th: { lashawan: "Taw", ancient: "\u{10915}", modern: "ת", name: "Taw", sound: "Tha", pictograph: "Cross" },
  ch: { lashawan: "Chat", ancient: "\u{10907}", modern: "ח", name: "Chat", sound: "Cha", pictograph: "Wall" },
  tz: { lashawan: "Taz", ancient: "\u{10911}", modern: "צ", name: "Taz", sound: "Taza", pictograph: "Man On Side" },
  ts: { lashawan: "Taz", ancient: "\u{10911}", modern: "צ", name: "Taz", sound: "Taza", pictograph: "Man On Side" },
  ph: { lashawan: "Pay", ancient: "\u{10910}", modern: "פ", name: "Pay", sound: "Pa", pictograph: "Mouth" },
};

export interface StrongsName {
  hebrew: string;
  strongs: string;
  meaning: string;
  lashawan: string;
  letterBreakdown: { letter: string; ancient: string; modern: string; name: string; sound: string; pictograph: string }[];
}

export const STRONGS_NAMES: Record<string, StrongsName> = {
  adam: { hebrew: "אָדָם", strongs: "H120", meaning: "Man, Mankind, Ruddy", lashawan: "AhDahMa",
    letterBreakdown: [
      { letter: "א", ancient: "\u{10900}", modern: "א", name: "AL", sound: "Ah", pictograph: "Ox Head" },
      { letter: "ד", ancient: "\u{10903}", modern: "ד", name: "Dal", sound: "Da", pictograph: "Door" },
      { letter: "מ", ancient: "\u{1090C}", modern: "מ", name: "Mam", sound: "Ma", pictograph: "Water" },
    ]},
  abraham: { hebrew: "אַבְרָהָם", strongs: "H85", meaning: "Father of a multitude", lashawan: "AhBaRahHahMa",
    letterBreakdown: [
      { letter: "א", ancient: "\u{10900}", modern: "א", name: "AL", sound: "Ah", pictograph: "Ox Head" },
      { letter: "ב", ancient: "\u{10901}", modern: "ב", name: "Bat", sound: "Ba", pictograph: "Tent" },
      { letter: "ר", ancient: "\u{10913}", modern: "ר", name: "Rash", sound: "Ra", pictograph: "Man's Head" },
      { letter: "ה", ancient: "\u{10904}", modern: "ה", name: "Hay", sound: "Ha", pictograph: "Man With Arms Up" },
      { letter: "מ", ancient: "\u{1090C}", modern: "מ", name: "Mam", sound: "Ma", pictograph: "Water" },
    ]},
  david: { hebrew: "דָּוִד", strongs: "H1732", meaning: "Beloved", lashawan: "DaWaDa",
    letterBreakdown: [
      { letter: "ד", ancient: "\u{10903}", modern: "ד", name: "Dal", sound: "Da", pictograph: "Door" },
      { letter: "ו", ancient: "\u{10905}", modern: "ו", name: "Waw", sound: "Wa", pictograph: "Nail" },
      { letter: "ד", ancient: "\u{10903}", modern: "ד", name: "Dal", sound: "Da", pictograph: "Door" },
    ]},
  moses: { hebrew: "מֹשֶׁה", strongs: "H4872", meaning: "Drawing out", lashawan: "MaShaHa",
    letterBreakdown: [
      { letter: "מ", ancient: "\u{1090C}", modern: "מ", name: "Mam", sound: "Ma", pictograph: "Water" },
      { letter: "שׁ", ancient: "\u{10914}", modern: "שׁ", name: "Shan", sound: "Sha", pictograph: "Teeth" },
      { letter: "ה", ancient: "\u{10904}", modern: "ה", name: "Hay", sound: "Ha", pictograph: "Man With Arms Up" },
    ]},
  sarah: { hebrew: "שָׂרָה", strongs: "H8283", meaning: "Princess, Noblewoman", lashawan: "ShaRahHa",
    letterBreakdown: [
      { letter: "שׂ", ancient: "\u{10914}", modern: "שׂ", name: "Shan", sound: "Sha", pictograph: "Teeth" },
      { letter: "ר", ancient: "\u{10913}", modern: "ר", name: "Rash", sound: "Ra", pictograph: "Man's Head" },
      { letter: "ה", ancient: "\u{10904}", modern: "ה", name: "Hay", sound: "Ha", pictograph: "Man With Arms Up" },
    ]},
  israel: { hebrew: "יִשְׂרָאֵל", strongs: "H3478", meaning: "He will rule as God", lashawan: "YaShaRahAhLa",
    letterBreakdown: [
      { letter: "י", ancient: "\u{10909}", modern: "י", name: "Yad", sound: "Ya", pictograph: "Arm & Hand" },
      { letter: "שׂ", ancient: "\u{10914}", modern: "שׂ", name: "Shan", sound: "Sha", pictograph: "Teeth" },
      { letter: "ר", ancient: "\u{10913}", modern: "ר", name: "Rash", sound: "Ra", pictograph: "Man's Head" },
      { letter: "א", ancient: "\u{10900}", modern: "א", name: "AL", sound: "Ah", pictograph: "Ox Head" },
      { letter: "ל", ancient: "\u{1090B}", modern: "ל", name: "Lam", sound: "La", pictograph: "Shepherd's Staff" },
    ]},
  daniel: { hebrew: "דָּנִיֵּאל", strongs: "H1840", meaning: "God is my judge", lashawan: "DahNaYaAhLa",
    letterBreakdown: [
      { letter: "ד", ancient: "\u{10903}", modern: "ד", name: "Dal", sound: "Da", pictograph: "Door" },
      { letter: "נ", ancient: "\u{1090D}", modern: "נ", name: "Nan", sound: "Na", pictograph: "Seed" },
      { letter: "י", ancient: "\u{10909}", modern: "י", name: "Yad", sound: "Ya", pictograph: "Arm & Hand" },
      { letter: "א", ancient: "\u{10900}", modern: "א", name: "AL", sound: "Ah", pictograph: "Ox Head" },
      { letter: "ל", ancient: "\u{1090B}", modern: "ל", name: "Lam", sound: "La", pictograph: "Shepherd's Staff" },
    ]},
  solomon: { hebrew: "שְׁלֹמֹה", strongs: "H8010", meaning: "Peaceable", lashawan: "ShaLaMaHa",
    letterBreakdown: [
      { letter: "שׁ", ancient: "\u{10914}", modern: "שׁ", name: "Shan", sound: "Sha", pictograph: "Teeth" },
      { letter: "ל", ancient: "\u{1090B}", modern: "ל", name: "Lam", sound: "La", pictograph: "Shepherd's Staff" },
      { letter: "מ", ancient: "\u{1090C}", modern: "מ", name: "Mam", sound: "Ma", pictograph: "Water" },
      { letter: "ה", ancient: "\u{10904}", modern: "ה", name: "Hay", sound: "Ha", pictograph: "Man With Arms Up" },
    ]},
  ezra: { hebrew: "עֶזְרָא", strongs: "H5830", meaning: "Help", lashawan: "IZaRahAh",
    letterBreakdown: [
      { letter: "ע", ancient: "\u{1090F}", modern: "ע", name: "Ayin", sound: "I", pictograph: "Eye" },
      { letter: "ז", ancient: "\u{10906}", modern: "ז", name: "Zan", sound: "Za", pictograph: "Weapon" },
      { letter: "ר", ancient: "\u{10913}", modern: "ר", name: "Rash", sound: "Ra", pictograph: "Man's Head" },
      { letter: "א", ancient: "\u{10900}", modern: "א", name: "AL", sound: "Ah", pictograph: "Ox Head" },
    ]},
  ruth: { hebrew: "רוּת", strongs: "H7327", meaning: "Friend, Companion", lashawan: "RaWaTha",
    letterBreakdown: [
      { letter: "ר", ancient: "\u{10913}", modern: "ר", name: "Rash", sound: "Ra", pictograph: "Man's Head" },
      { letter: "ו", ancient: "\u{10905}", modern: "ו", name: "Waw", sound: "Wa", pictograph: "Nail" },
      { letter: "ת", ancient: "\u{10915}", modern: "ת", name: "Taw", sound: "Tha", pictograph: "Cross" },
    ]},
  esther: { hebrew: "אֶסְתֵּר", strongs: "H635", meaning: "Star", lashawan: "AhSaThaRa",
    letterBreakdown: [
      { letter: "א", ancient: "\u{10900}", modern: "א", name: "AL", sound: "Ah", pictograph: "Ox Head" },
      { letter: "ס", ancient: "\u{1090E}", modern: "ס", name: "Sam", sound: "Sa", pictograph: "Thorn" },
      { letter: "ת", ancient: "\u{10915}", modern: "ת", name: "Taw", sound: "Tha", pictograph: "Cross" },
      { letter: "ר", ancient: "\u{10913}", modern: "ר", name: "Rash", sound: "Ra", pictograph: "Man's Head" },
    ]},
  jacob: { hebrew: "יַעֲקֹב", strongs: "H3290", meaning: "Supplanter, Heel-catcher", lashawan: "YaIQaBa",
    letterBreakdown: [
      { letter: "י", ancient: "\u{10909}", modern: "י", name: "Yad", sound: "Ya", pictograph: "Arm & Hand" },
      { letter: "ע", ancient: "\u{1090F}", modern: "ע", name: "Ayin", sound: "I", pictograph: "Eye" },
      { letter: "ק", ancient: "\u{10912}", modern: "ק", name: "Qwah", sound: "Qa", pictograph: "Sun On Horizon" },
      { letter: "ב", ancient: "\u{10901}", modern: "ב", name: "Bat", sound: "Ba", pictograph: "Tent" },
    ]},
  joseph: { hebrew: "יוֹסֵף", strongs: "H3130", meaning: "He will add", lashawan: "YaWaSaPa",
    letterBreakdown: [
      { letter: "י", ancient: "\u{10909}", modern: "י", name: "Yad", sound: "Ya", pictograph: "Arm & Hand" },
      { letter: "ו", ancient: "\u{10905}", modern: "ו", name: "Waw", sound: "Wa", pictograph: "Nail" },
      { letter: "ס", ancient: "\u{1090E}", modern: "ס", name: "Sam", sound: "Sa", pictograph: "Thorn" },
      { letter: "פ", ancient: "\u{10910}", modern: "פ", name: "Pay", sound: "Pa", pictograph: "Mouth" },
    ]},
  samuel: { hebrew: "שְׁמוּאֵל", strongs: "H8050", meaning: "Heard of God", lashawan: "ShaMaWaAhLa",
    letterBreakdown: [
      { letter: "שׁ", ancient: "\u{10914}", modern: "שׁ", name: "Shan", sound: "Sha", pictograph: "Teeth" },
      { letter: "מ", ancient: "\u{1090C}", modern: "מ", name: "Mam", sound: "Ma", pictograph: "Water" },
      { letter: "ו", ancient: "\u{10905}", modern: "ו", name: "Waw", sound: "Wa", pictograph: "Nail" },
      { letter: "א", ancient: "\u{10900}", modern: "א", name: "AL", sound: "Ah", pictograph: "Ox Head" },
      { letter: "ל", ancient: "\u{1090B}", modern: "ל", name: "Lam", sound: "La", pictograph: "Shepherd's Staff" },
    ]},
  joshua: { hebrew: "יְהוֹשֻׁעַ", strongs: "H3091", meaning: "Yah is salvation", lashawan: "YaHaWaShI",
    letterBreakdown: [
      { letter: "י", ancient: "\u{10909}", modern: "י", name: "Yad", sound: "Ya", pictograph: "Arm & Hand" },
      { letter: "ה", ancient: "\u{10904}", modern: "ה", name: "Hay", sound: "Ha", pictograph: "Man With Arms Up" },
      { letter: "ו", ancient: "\u{10905}", modern: "ו", name: "Waw", sound: "Wa", pictograph: "Nail" },
      { letter: "שׁ", ancient: "\u{10914}", modern: "שׁ", name: "Shan", sound: "Sha", pictograph: "Teeth" },
      { letter: "ע", ancient: "\u{1090F}", modern: "ע", name: "Ayin", sound: "I", pictograph: "Eye" },
    ]},
  elijah: { hebrew: "אֵלִיָּהוּ", strongs: "H452", meaning: "My God is Yah", lashawan: "AhLaYaHaWa",
    letterBreakdown: [
      { letter: "א", ancient: "\u{10900}", modern: "א", name: "AL", sound: "Ah", pictograph: "Ox Head" },
      { letter: "ל", ancient: "\u{1090B}", modern: "ל", name: "Lam", sound: "La", pictograph: "Shepherd's Staff" },
      { letter: "י", ancient: "\u{10909}", modern: "י", name: "Yad", sound: "Ya", pictograph: "Arm & Hand" },
      { letter: "ה", ancient: "\u{10904}", modern: "ה", name: "Hay", sound: "Ha", pictograph: "Man With Arms Up" },
      { letter: "ו", ancient: "\u{10905}", modern: "ו", name: "Waw", sound: "Wa", pictograph: "Nail" },
    ]},
  isaiah: { hebrew: "יְשַׁעְיָהוּ", strongs: "H3470", meaning: "Salvation of Yah", lashawan: "YaShIYaHaWa",
    letterBreakdown: [
      { letter: "י", ancient: "\u{10909}", modern: "י", name: "Yad", sound: "Ya", pictograph: "Arm & Hand" },
      { letter: "שׁ", ancient: "\u{10914}", modern: "שׁ", name: "Shan", sound: "Sha", pictograph: "Teeth" },
      { letter: "ע", ancient: "\u{1090F}", modern: "ע", name: "Ayin", sound: "I", pictograph: "Eye" },
      { letter: "י", ancient: "\u{10909}", modern: "י", name: "Yad", sound: "Ya", pictograph: "Arm & Hand" },
      { letter: "ה", ancient: "\u{10904}", modern: "ה", name: "Hay", sound: "Ha", pictograph: "Man With Arms Up" },
      { letter: "ו", ancient: "\u{10905}", modern: "ו", name: "Waw", sound: "Wa", pictograph: "Nail" },
    ]},
  jeremiah: { hebrew: "יִרְמְיָהוּ", strongs: "H3414", meaning: "Yah will exalt", lashawan: "YaRaMaYaHaWa",
    letterBreakdown: [
      { letter: "י", ancient: "\u{10909}", modern: "י", name: "Yad", sound: "Ya", pictograph: "Arm & Hand" },
      { letter: "ר", ancient: "\u{10913}", modern: "ר", name: "Rash", sound: "Ra", pictograph: "Man's Head" },
      { letter: "מ", ancient: "\u{1090C}", modern: "מ", name: "Mam", sound: "Ma", pictograph: "Water" },
      { letter: "י", ancient: "\u{10909}", modern: "י", name: "Yad", sound: "Ya", pictograph: "Arm & Hand" },
      { letter: "ה", ancient: "\u{10904}", modern: "ה", name: "Hay", sound: "Ha", pictograph: "Man With Arms Up" },
      { letter: "ו", ancient: "\u{10905}", modern: "ו", name: "Waw", sound: "Wa", pictograph: "Nail" },
    ]},
  ezekiel: { hebrew: "יְחֶזְקֵאל", strongs: "H3168", meaning: "God will strengthen", lashawan: "YaChaZaQaAhLa",
    letterBreakdown: [
      { letter: "י", ancient: "\u{10909}", modern: "י", name: "Yad", sound: "Ya", pictograph: "Arm & Hand" },
      { letter: "ח", ancient: "\u{10907}", modern: "ח", name: "Chat", sound: "Cha", pictograph: "Wall" },
      { letter: "ז", ancient: "\u{10906}", modern: "ז", name: "Zan", sound: "Za", pictograph: "Weapon" },
      { letter: "ק", ancient: "\u{10912}", modern: "ק", name: "Qwah", sound: "Qa", pictograph: "Sun On Horizon" },
      { letter: "א", ancient: "\u{10900}", modern: "א", name: "AL", sound: "Ah", pictograph: "Ox Head" },
      { letter: "ל", ancient: "\u{1090B}", modern: "ל", name: "Lam", sound: "La", pictograph: "Shepherd's Staff" },
    ]},
  noah: { hebrew: "נֹחַ", strongs: "H5146", meaning: "Rest, Comfort", lashawan: "NaCha",
    letterBreakdown: [
      { letter: "נ", ancient: "\u{1090D}", modern: "נ", name: "Nan", sound: "Na", pictograph: "Seed" },
      { letter: "ח", ancient: "\u{10907}", modern: "ח", name: "Chat", sound: "Cha", pictograph: "Wall" },
    ]},
  eve: { hebrew: "חַוָּה", strongs: "H2332", meaning: "Life-giver, Living", lashawan: "ChaWaHa",
    letterBreakdown: [
      { letter: "ח", ancient: "\u{10907}", modern: "ח", name: "Chat", sound: "Cha", pictograph: "Wall" },
      { letter: "ו", ancient: "\u{10905}", modern: "ו", name: "Waw", sound: "Wa", pictograph: "Nail" },
      { letter: "ה", ancient: "\u{10904}", modern: "ה", name: "Hay", sound: "Ha", pictograph: "Man With Arms Up" },
    ]},
  isaac: { hebrew: "יִצְחָק", strongs: "H3327", meaning: "He will laugh", lashawan: "YaTazaChaQa",
    letterBreakdown: [
      { letter: "י", ancient: "\u{10909}", modern: "י", name: "Yad", sound: "Ya", pictograph: "Arm & Hand" },
      { letter: "צ", ancient: "\u{10911}", modern: "צ", name: "Taz", sound: "Taza", pictograph: "Man On Side" },
      { letter: "ח", ancient: "\u{10907}", modern: "ח", name: "Chat", sound: "Cha", pictograph: "Wall" },
      { letter: "ק", ancient: "\u{10912}", modern: "ק", name: "Qwah", sound: "Qa", pictograph: "Sun On Horizon" },
    ]},
  nehemiah: { hebrew: "נְחֶמְיָה", strongs: "H5166", meaning: "Comfort of Yah", lashawan: "NaChaMyaHa",
    letterBreakdown: [
      { letter: "נ", ancient: "\u{1090D}", modern: "נ", name: "Nan", sound: "Na", pictograph: "Seed" },
      { letter: "ח", ancient: "\u{10907}", modern: "ח", name: "Chat", sound: "Cha", pictograph: "Wall" },
      { letter: "מ", ancient: "\u{1090C}", modern: "מ", name: "Mam", sound: "Ma", pictograph: "Water" },
      { letter: "י", ancient: "\u{10909}", modern: "י", name: "Yad", sound: "Ya", pictograph: "Arm & Hand" },
      { letter: "ה", ancient: "\u{10904}", modern: "ה", name: "Hay", sound: "Ha", pictograph: "Man With Arms Up" },
    ]},
  job: { hebrew: "אִיּוֹב", strongs: "H347", meaning: "Persecuted, Hated", lashawan: "AhYaWaBa",
    letterBreakdown: [
      { letter: "א", ancient: "\u{10900}", modern: "א", name: "AL", sound: "Ah", pictograph: "Ox Head" },
      { letter: "י", ancient: "\u{10909}", modern: "י", name: "Yad", sound: "Ya", pictograph: "Arm & Hand" },
      { letter: "ו", ancient: "\u{10905}", modern: "ו", name: "Waw", sound: "Wa", pictograph: "Nail" },
      { letter: "ב", ancient: "\u{10901}", modern: "ב", name: "Bat", sound: "Ba", pictograph: "Tent" },
    ]},
};

export interface LetterBreakdown {
  original: string;
  lashawan: string;
  ancient: string;
  modern: string;
  name: string;
  sound: string;
  pictograph: string;
  isSpace: boolean;
}

export function transliterateName(name: string): LetterBreakdown[] {
  const result: LetterBreakdown[] = [];
  const lower = name.toLowerCase();
  let i = 0;
  while (i < lower.length) {
    if (lower[i] === " ") {
      result.push({ original: " ", lashawan: " ", ancient: " ", modern: " ", name: "", sound: "", pictograph: "", isSpace: true });
      i++;
      continue;
    }
    if (i + 1 < lower.length) {
      const digraph = lower.slice(i, i + 2);
      if (DIGRAPH_MAP[digraph]) {
        const entry = DIGRAPH_MAP[digraph];
        result.push({ original: name.slice(i, i + 2), lashawan: entry.lashawan, ancient: entry.ancient, modern: entry.modern, name: entry.name, sound: entry.sound, pictograph: entry.pictograph, isSpace: false });
        i += 2;
        continue;
      }
    }
    const ch = lower[i];
    const entry = LETTER_MAP[ch];
    if (entry) {
      result.push({ original: name[i], lashawan: entry.lashawan, ancient: entry.ancient, modern: entry.modern, name: entry.name, sound: entry.sound, pictograph: entry.pictograph, isSpace: false });
    }
    i++;
  }
  return result;
}

export const EXAMPLE_NAMES = [
  "Adam", "Eve", "Noah", "Abraham", "Isaac", "Jacob (Yaiqab)",
  "Moses", "Joshua", "David", "Solomon", "Samuel",
  "Elijah", "Isaiah", "Jeremiah", "Ezekiel", "Daniel",
  "Ruth", "Esther", "Ezra", "Nehemiah", "Sarah", "Joseph", "Job",
];

export interface PaleoLetter {
  paleo: string;
  modern: string;
  sound: string;
}

export const PALEO_LETTER_INFO: Record<string, PaleoLetter> = {
  AL:   { paleo: "\u{10900}", modern: "\u05D0", sound: "Ah" },
  Bat:  { paleo: "\u{10901}", modern: "\u05D1", sound: "Ba" },
  Gam:  { paleo: "\u{10902}", modern: "\u05D2", sound: "Ga" },
  Dal:  { paleo: "\u{10903}", modern: "\u05D3", sound: "Da" },
  Hay:  { paleo: "\u{10904}", modern: "\u05D4", sound: "Ha" },
  Waw:  { paleo: "\u{10905}", modern: "\u05D5", sound: "Wa" },
  Zan:  { paleo: "\u{10906}", modern: "\u05D6", sound: "Za" },
  Chat: { paleo: "\u{10907}", modern: "\u05D7", sound: "Cha" },
  Tat:  { paleo: "\u{10908}", modern: "\u05D8", sound: "Ta" },
  Yad:  { paleo: "\u{10909}", modern: "\u05D9", sound: "Ya" },
  Kap:  { paleo: "\u{1090A}", modern: "\u05DB", sound: "Ka" },
  Lam:  { paleo: "\u{1090B}", modern: "\u05DC", sound: "La" },
  Mam:  { paleo: "\u{1090C}", modern: "\u05DE", sound: "Ma" },
  Nan:  { paleo: "\u{1090D}", modern: "\u05E0", sound: "Na" },
  Sam:  { paleo: "\u{1090E}", modern: "\u05E1", sound: "Sa" },
  Ayin: { paleo: "\u{1090F}", modern: "\u05E2", sound: "I" },
  Pay:  { paleo: "\u{10910}", modern: "\u05E4", sound: "Pa" },
  Taz:  { paleo: "\u{10911}", modern: "\u05E6", sound: "Taza" },
  Qwah: { paleo: "\u{10912}", modern: "\u05E7", sound: "Qa" },
  Rash: { paleo: "\u{10913}", modern: "\u05E8", sound: "Ra" },
  Shan: { paleo: "\u{10914}", modern: "\u05E9", sound: "Sha" },
  Taw:  { paleo: "\u{10915}", modern: "\u05EA", sound: "Tha" },
};

export interface CommonName {
  english: string;
  letters: (keyof typeof PALEO_LETTER_INFO)[];
  meaning: string;
  meaningEs: string;
  note?: string;
}

export const COMMON_ISRAELITE_NAMES: CommonName[] = [
  { english: "Yahawah",     letters: ["Yad","Hay","Waw","Hay"],                  meaning: "The Most High, the Self-Existent One",        meaningEs: "El Altísimo, el Existente por Sí Mismo" },
  { english: "Yahawashi",   letters: ["Yad","Hay","Waw","Shan","Ayin"],          meaning: "Yah is salvation (Joshua / Yeshua)",          meaningEs: "Yah es salvación (Josué / Yeshua)" },
  { english: "Yasharahla",  letters: ["Yad","Shan","Rash","AL","Lam"],           meaning: "He will rule as AL (Israel)",                 meaningEs: "Él gobernará como AL (Israel)" },
  { english: "Yahawadah",   letters: ["Yad","Hay","Waw","Dal","Hay"],            meaning: "Praised (Judah)",                              meaningEs: "Alabado (Judá)" },
  { english: "Yashar",      letters: ["Yad","Shan","Rash"],                      meaning: "Upright, straight, just",                     meaningEs: "Recto, justo, íntegro" },
  { english: "Yahbal",      letters: ["Yad","Bat","Lam"],                        meaning: "Stream, to bring forth (Jubal)",              meaningEs: "Corriente, traer (Jubal)" },
  { english: "Zabach",      letters: ["Zan","Bat","Chat"],                       meaning: "To sacrifice, to slaughter an offering",      meaningEs: "Sacrificar, ofrendar" },
  { english: "Shalawam",    letters: ["Shan","Lam","Waw","Mam"],                 meaning: "Peace, completeness, wholeness",              meaningEs: "Paz, plenitud, integridad" },
  { english: "Banayah",     letters: ["Bat","Nan","Yad","Hay"],                  meaning: "Yah has built (Benaiah)",                     meaningEs: "Yah ha edificado (Benaías)" },
  { english: "Marayam",     letters: ["Mam","Rash","Yad","Mam"],                 meaning: "Exalted, beloved (Miriam / Mary)",            meaningEs: "Exaltada, amada (Miriam / María)" },
  { english: "Yashayah",    letters: ["Yad","Shan","Ayin","Yad","Hay","Waw"],    meaning: "Salvation of Yah (Isaiah)",                   meaningEs: "Salvación de Yah (Isaías)" },
  { english: "Yawal",       letters: ["Yad","Waw","AL","Lam"],                   meaning: "Yah is AL (Joel)",                             meaningEs: "Yah es AL (Joel)" },
  { english: "Yawram",      letters: ["Yad","Waw","Rash","Mam"],                 meaning: "Yah is exalted (Joram)",                      meaningEs: "Yah es exaltado (Joram)" },
  { english: "Yaiqab",      letters: ["Yad","Ayin","Qwah","Bat"],                meaning: "Heel-catcher, supplanter (Jacob)",            meaningEs: "Talón, suplantador (Jacob)" },
  { english: "Yadiyah",     letters: ["Yad","Dal","Yad","Hay"],                  meaning: "Beloved of Yah (Jedidah)",                    meaningEs: "Amada de Yah (Jedidá)" },
  { english: "Chayam",      letters: ["Chat","Yad","Yad","Mam"],                 meaning: "Life, living",                                 meaningEs: "Vida, vivo" },
  { english: "Nasayah",     letters: ["Nan","Sam","Yad","Hay"],                  meaning: "Banner / miracle of Yah",                     meaningEs: "Estandarte / milagro de Yah" },
  { english: "Shamariyah",  letters: ["Shan","Mam","Rash","Yad","Hay"],          meaning: "Kept by Yah (Shemariah)",                     meaningEs: "Guardado por Yah (Semarías)" },
  { english: "Maqabayam",   letters: ["Mam","Kap","Bat","Yad","Mam"],            meaning: "Hammer (Maccabees)",                           meaningEs: "Martillo (Macabeos)" },
  { english: "Tawadah",     letters: ["Taw","Waw","Dal","Hay"],                  meaning: "Thanksgiving, praise",                         meaningEs: "Acción de gracias, alabanza" },
  { english: "Rawach",      letters: ["Rash","Waw","Chat"],                      meaning: "Spirit, breath, wind",                         meaningEs: "Espíritu, aliento, viento" },
  { english: "Ahbaraham",   letters: ["AL","Bat","Rash","Hay","Mam"],            meaning: "Father of a multitude (Abraham)",             meaningEs: "Padre de multitud (Abraham)" },
  { english: "Mashayach",   letters: ["Mam","Shan","Yad","Chat"],                meaning: "Anointed One (Messiah)",                       meaningEs: "Ungido (Mesías)" },
  { english: "Tawrah",      letters: ["Taw","Waw","Rash","Hay"],                 meaning: "Instruction, law (Torah)",                     meaningEs: "Instrucción, ley (Torá)" },
];

export function getCommonNameSacred(n: CommonName): string {
  return n.letters.map((l) => PALEO_LETTER_INFO[l].sound).join("");
}
export function getCommonNamePaleo(n: CommonName): string {
  return n.letters.map((l) => PALEO_LETTER_INFO[l].paleo).join("");
}
export function getCommonNameModern(n: CommonName): string {
  return n.letters.map((l) => PALEO_LETTER_INFO[l].modern).join("");
}

export interface HebrewNameData {
  english: string;
  meaning: string;
  meaningEs: string;
}

export const HEBREW_NAMES_DATA: HebrewNameData[] = [
  { english: "Aaron",     meaning: "Mountain of strength, enlightened",   meaningEs: "Montaña de fuerza, iluminado" },
  { english: "Abel",      meaning: "Breath, vapor",                       meaningEs: "Aliento, vapor" },
  { english: "Abigail",   meaning: "My father is joy",                    meaningEs: "Mi padre es alegría" },
  { english: "Abijah",    meaning: "My father is Yah",                    meaningEs: "Mi padre es Yah" },
  { english: "Abner",     meaning: "Father of light",                     meaningEs: "Padre de luz" },
  { english: "Abraham",   meaning: "Father of a multitude",              meaningEs: "Padre de multitud" },
  { english: "Absalom",   meaning: "Father of peace",                     meaningEs: "Padre de paz" },
  { english: "Adam",      meaning: "Man, mankind, ruddy",                 meaningEs: "Hombre, humanidad, rojizo" },
  { english: "Adina",     meaning: "Gentle, delicate",                    meaningEs: "Delicada, tierna" },
  { english: "Ahab",      meaning: "Father's brother",                    meaningEs: "Hermano del padre" },
  { english: "Ahaz",      meaning: "He holds, possessor",                 meaningEs: "Él sostiene, poseedor" },
  { english: "Ahijah",    meaning: "Brother of Yah",                      meaningEs: "Hermano de Yah" },
  { english: "Amos",      meaning: "Borne, carried by Yah",              meaningEs: "Llevado por Yah" },
  { english: "Amram",     meaning: "Exalted people",                      meaningEs: "Pueblo exaltado" },
  { english: "Ariel",     meaning: "Lion of AL",                          meaningEs: "León de AL" },
  { english: "Asa",       meaning: "Healer, physician",                   meaningEs: "Sanador, médico" },
  { english: "Asaph",     meaning: "Gatherer, collector",                 meaningEs: "Recolector" },
  { english: "Asher",     meaning: "Happy, blessed",                      meaningEs: "Feliz, bendecido" },
  { english: "Aviv",      meaning: "Spring, new growth",                  meaningEs: "Primavera, brote nuevo" },
  { english: "Ayala",     meaning: "Doe, gazelle",                        meaningEs: "Gacela, cierva" },
  { english: "Azariah",   meaning: "Yah has helped",                      meaningEs: "Yah ha ayudado" },
  { english: "Baruch",    meaning: "Blessed",                             meaningEs: "Bendecido" },
  { english: "Bathsheba", meaning: "Daughter of the oath",               meaningEs: "Hija del juramento" },
  { english: "Benjamin",  meaning: "Son of the right hand",              meaningEs: "Hijo de la mano derecha" },
  { english: "Bezalel",   meaning: "In the shadow of AL",                 meaningEs: "A la sombra de AL" },
  { english: "Boaz",      meaning: "Strength, swiftness",                 meaningEs: "Fuerza, rapidez" },
  { english: "Caleb",     meaning: "Whole-hearted, faithful",            meaningEs: "De todo corazón, fiel" },
  { english: "Carmel",    meaning: "Garden, orchard",                     meaningEs: "Jardín, huerto" },
  { english: "Chaim",     meaning: "Life",                                meaningEs: "Vida" },
  { english: "Chana",     meaning: "Grace, favor (Hannah)",              meaningEs: "Gracia, favor (Ana)" },
  { english: "Chava",     meaning: "Life-giver (Eve)",                    meaningEs: "Dadora de vida (Eva)" },
  { english: "Dan",       meaning: "Judge",                               meaningEs: "Juez" },
  { english: "Daniel",    meaning: "AL is my judge",                      meaningEs: "AL es mi juez" },
  { english: "David",     meaning: "Beloved",                             meaningEs: "Amado" },
  { english: "Deborah",   meaning: "Bee",                                 meaningEs: "Abeja" },
  { english: "Delilah",   meaning: "Delicate, languishing",              meaningEs: "Delicada, lánguida" },
  { english: "Dinah",     meaning: "Judged, vindicated",                  meaningEs: "Juzgada, vindicada" },
  { english: "Dov",       meaning: "Bear",                                meaningEs: "Oso" },
  { english: "Eden",      meaning: "Delight, paradise",                   meaningEs: "Deleite, paraíso" },
  { english: "Eleazar",   meaning: "AL has helped",                       meaningEs: "AL ha ayudado" },
  { english: "Eli",       meaning: "Ascended, my AL",                     meaningEs: "Ascendido, mi AL" },
  { english: "Eliezer",   meaning: "AL is my help",                       meaningEs: "AL es mi ayuda" },
  { english: "Elijah",    meaning: "My AL is Yah",                        meaningEs: "Mi AL es Yah" },
  { english: "Elisha",    meaning: "AL is salvation",                     meaningEs: "AL es salvación" },
  { english: "Elkanah",   meaning: "AL has possessed",                    meaningEs: "AL ha poseído" },
  { english: "Ephraim",   meaning: "Fruitful, doubly fruitful",          meaningEs: "Fructífero, doblemente fértil" },
  { english: "Esau",      meaning: "Hairy",                               meaningEs: "Velludo" },
  { english: "Esther",    meaning: "Star",                                meaningEs: "Estrella" },
  { english: "Eve",       meaning: "Life-giver, living",                  meaningEs: "Dadora de vida, viviente" },
  { english: "Ezekiel",   meaning: "AL will strengthen",                  meaningEs: "AL fortalecerá" },
  { english: "Ezra",      meaning: "Help",                                meaningEs: "Ayuda" },
  { english: "Gabriel",   meaning: "AL is my strength",                   meaningEs: "AL es mi fuerza" },
  { english: "Gad",       meaning: "Fortune, troop",                      meaningEs: "Fortuna, tropa" },
  { english: "Gamaliel",  meaning: "Reward of AL",                        meaningEs: "Recompensa de AL" },
  { english: "Gedaliah",  meaning: "Yah is great",                        meaningEs: "Yah es grande" },
  { english: "Gershom",   meaning: "A stranger there",                    meaningEs: "Extranjero allí" },
  { english: "Gideon",    meaning: "Mighty warrior, feller",             meaningEs: "Guerrero poderoso" },
  { english: "Gilad",     meaning: "Mound of testimony",                  meaningEs: "Monte del testimonio" },
  { english: "Hadassah",  meaning: "Myrtle tree",                         meaningEs: "Árbol de mirto" },
  { english: "Hagar",     meaning: "Flight, stranger",                    meaningEs: "Huida, extranjera" },
  { english: "Haggai",    meaning: "Festive, born on a feast",           meaningEs: "Festivo, nacido en fiesta" },
  { english: "Hannah",    meaning: "Grace, favor",                        meaningEs: "Gracia, favor" },
  { english: "Hezekiah",  meaning: "Yah strengthens",                     meaningEs: "Yah fortalece" },
  { english: "Hosea",     meaning: "Salvation",                           meaningEs: "Salvación" },
  { english: "Huldah",    meaning: "Weasel, swift",                       meaningEs: "Comadreja, veloz" },
  { english: "Immanuel",  meaning: "AL with us",                          meaningEs: "AL con nosotros" },
  { english: "Isaac",     meaning: "He will laugh",                       meaningEs: "Él reirá" },
  { english: "Isaiah",    meaning: "Salvation of Yah",                    meaningEs: "Salvación de Yah" },
  { english: "Ishmael",   meaning: "AL will hear",                        meaningEs: "AL oirá" },
  { english: "Israel",    meaning: "He will rule as AL",                  meaningEs: "Él gobernará como AL" },
  { english: "Issachar",  meaning: "Reward, recompense",                  meaningEs: "Recompensa" },
  { english: "Ithamar",   meaning: "Coast of palms",                      meaningEs: "Costa de palmeras" },
  { english: "Jabez",     meaning: "He makes sorrowful",                  meaningEs: "Él causa dolor" },
  { english: "Jacob",     meaning: "Supplanter, heel-catcher",           meaningEs: "Suplantador, talón" },
  { english: "Jael",      meaning: "Mountain goat",                       meaningEs: "Cabra montés" },
  { english: "Japheth",   meaning: "Enlarged, expansion",                meaningEs: "Ensanchado, expansión" },
  { english: "Jared",     meaning: "Descent",                             meaningEs: "Descenso" },
  { english: "Jedidah",   meaning: "Beloved of Yah",                      meaningEs: "Amada de Yah" },
  { english: "Jeremiah",  meaning: "Yah will exalt",                      meaningEs: "Yah exaltará" },
  { english: "Jesse",     meaning: "Yah exists, gift",                    meaningEs: "Yah existe, regalo" },
  { english: "Jethro",    meaning: "Abundance, excellence",              meaningEs: "Abundancia, excelencia" },
  { english: "Joab",      meaning: "Yah is father",                       meaningEs: "Yah es padre" },
  { english: "Job",       meaning: "Persecuted, hated",                   meaningEs: "Perseguido, odiado" },
  { english: "Joel",      meaning: "Yah is AL",                           meaningEs: "Yah es AL" },
  { english: "Jonah",     meaning: "Dove",                                meaningEs: "Paloma" },
  { english: "Jonathan",  meaning: "Yah has given",                       meaningEs: "Yah ha dado" },
  { english: "Joseph",    meaning: "He will add",                         meaningEs: "Él añadirá" },
  { english: "Joshua",    meaning: "Yah is salvation",                    meaningEs: "Yah es salvación" },
  { english: "Josiah",    meaning: "Yah supports, heals",                meaningEs: "Yah sostiene, sana" },
  { english: "Judah",     meaning: "Praised",                             meaningEs: "Alabado" },
  { english: "Judith",    meaning: "Woman of Judah",                      meaningEs: "Mujer de Judá" },
  { english: "Kenan",     meaning: "Possession, acquired",               meaningEs: "Posesión, adquirido" },
  { english: "Keturah",   meaning: "Incense, fragrance",                  meaningEs: "Incienso, fragancia" },
  { english: "Kohath",    meaning: "Assembly, congregation",             meaningEs: "Asamblea, congregación" },
  { english: "Laban",     meaning: "White",                               meaningEs: "Blanco" },
  { english: "Lemuel",    meaning: "Belonging to AL",                     meaningEs: "Perteneciente a AL" },
  { english: "Levi",      meaning: "Joined, attached",                    meaningEs: "Unido, ligado" },
  { english: "Lot",       meaning: "Veil, covering",                      meaningEs: "Velo, cubierta" },
  { english: "Malachi",   meaning: "My messenger",                        meaningEs: "Mi mensajero" },
  { english: "Manasseh",  meaning: "Causing to forget",                  meaningEs: "Que hace olvidar" },
  { english: "Mattithiah",meaning: "Gift of Yah",                         meaningEs: "Don de Yah" },
  { english: "Menachem",  meaning: "Comforter",                           meaningEs: "Consolador" },
  { english: "Methuselah",meaning: "Man of the dart",                     meaningEs: "Hombre del dardo" },
  { english: "Micah",     meaning: "Who is like Yah?",                    meaningEs: "¿Quién como Yah?" },
  { english: "Michael",   meaning: "Who is like AL?",                     meaningEs: "¿Quién como AL?" },
  { english: "Miriam",    meaning: "Beloved, exalted",                    meaningEs: "Amada, exaltada" },
  { english: "Mordecai",  meaning: "Warrior, servant",                    meaningEs: "Guerrero, siervo" },
  { english: "Moses",     meaning: "Drawing out",                         meaningEs: "Sacado de las aguas" },
  { english: "Naaman",    meaning: "Pleasant, agreeable",                meaningEs: "Agradable" },
  { english: "Nadab",     meaning: "Generous, willing",                   meaningEs: "Generoso, dispuesto" },
  { english: "Nahum",     meaning: "Comfort, consolation",               meaningEs: "Consuelo, consolación" },
  { english: "Naomi",     meaning: "Pleasant, sweet",                     meaningEs: "Agradable, dulce" },
  { english: "Naphtali",  meaning: "My wrestling, struggle",             meaningEs: "Mi lucha" },
  { english: "Nathan",    meaning: "He gave",                             meaningEs: "Él dio" },
  { english: "Nathanael", meaning: "Gift of AL",                          meaningEs: "Don de AL" },
  { english: "Nehemiah",  meaning: "Comfort of Yah",                      meaningEs: "Consuelo de Yah" },
  { english: "Nimrod",    meaning: "Rebel, we shall rebel",              meaningEs: "Rebelde" },
  { english: "Noah",      meaning: "Rest, comfort",                       meaningEs: "Descanso, consuelo" },
  { english: "Noam",      meaning: "Pleasantness",                        meaningEs: "Agrado" },
  { english: "Obadiah",   meaning: "Servant of Yah",                      meaningEs: "Siervo de Yah" },
  { english: "Obed",      meaning: "Servant, worshiper",                  meaningEs: "Siervo, adorador" },
  { english: "Oded",      meaning: "Restorer",                            meaningEs: "Restaurador" },
  { english: "Othniel",   meaning: "Force of AL",                         meaningEs: "Fuerza de AL" },
  { english: "Oz",        meaning: "Strength, courage",                   meaningEs: "Fuerza, valor" },
  { english: "Peleg",     meaning: "Division",                            meaningEs: "División" },
  { english: "Peninnah",  meaning: "Pearl, coral",                        meaningEs: "Perla, coral" },
  { english: "Phinehas",  meaning: "Oracle, mouth of brass",             meaningEs: "Oráculo" },
  { english: "Puah",      meaning: "Splendid, gleam",                     meaningEs: "Esplendor" },
  { english: "Rachel",    meaning: "Ewe, female sheep",                   meaningEs: "Oveja" },
  { english: "Raphael",   meaning: "AL has healed",                       meaningEs: "AL ha sanado" },
  { english: "Rebecca",   meaning: "Captivating, to bind",               meaningEs: "Cautivadora, atar" },
  { english: "Reuben",    meaning: "Behold, a son",                       meaningEs: "He aquí, un hijo" },
  { english: "Reuel",     meaning: "Friend of AL",                        meaningEs: "Amigo de AL" },
  { english: "Ruth",      meaning: "Friend, companion",                   meaningEs: "Amiga, compañera" },
  { english: "Samson",    meaning: "Sun, like the sun",                   meaningEs: "Sol, como el sol" },
  { english: "Samuel",    meaning: "Heard of AL",                         meaningEs: "Oído por AL" },
  { english: "Sarah",     meaning: "Princess, noblewoman",               meaningEs: "Princesa, noble" },
  { english: "Saul",      meaning: "Asked for, prayed for",              meaningEs: "Pedido, solicitado" },
  { english: "Seth",      meaning: "Appointed, placed",                   meaningEs: "Designado, puesto" },
  { english: "Shem",      meaning: "Name, renown",                        meaningEs: "Nombre, renombre" },
  { english: "Shemaiah",  meaning: "Yah has heard",                       meaningEs: "Yah ha oído" },
  { english: "Shiloh",    meaning: "Tranquil, peace-bringer",            meaningEs: "Tranquilo, pacificador" },
  { english: "Simeon",    meaning: "He has heard",                        meaningEs: "Él ha oído" },
  { english: "Solomon",   meaning: "Peaceable",                           meaningEs: "Pacífico" },
  { english: "Tamar",     meaning: "Palm tree, date palm",               meaningEs: "Palmera" },
  { english: "Terah",     meaning: "Wanderer, station",                   meaningEs: "Errante, estación" },
  { english: "Tikvah",    meaning: "Hope",                                meaningEs: "Esperanza" },
  { english: "Tobiah",    meaning: "Yah is good",                         meaningEs: "Yah es bueno" },
  { english: "Tola",      meaning: "Scarlet worm, crimson",              meaningEs: "Gusano escarlata" },
  { english: "Uriah",     meaning: "Yah is my light",                     meaningEs: "Yah es mi luz" },
  { english: "Uriel",     meaning: "AL is my light",                      meaningEs: "AL es mi luz" },
  { english: "Uzziah",    meaning: "Yah is my strength",                  meaningEs: "Yah es mi fuerza" },
  { english: "Uzziel",    meaning: "AL is my strength",                   meaningEs: "AL es mi fuerza" },
  { english: "Zachariah", meaning: "Yah remembers",                       meaningEs: "Yah recuerda" },
  { english: "Zadok",     meaning: "Righteous, just",                     meaningEs: "Justo, recto" },
  { english: "Zebulun",   meaning: "Dwelling, honor",                     meaningEs: "Morada, honor" },
  { english: "Zedekiah",  meaning: "Yah is righteousness",               meaningEs: "Yah es justicia" },
  { english: "Zephaniah", meaning: "Yah has hidden, treasured",          meaningEs: "Yah ha guardado" },
  { english: "Zerubbabel",meaning: "Born in Babylon",                     meaningEs: "Nacido en Babilonia" },
  { english: "Zilpah",    meaning: "Frailty, drooping",                   meaningEs: "Fragilidad" },
  { english: "Zipporah",  meaning: "Bird, sparrow",                       meaningEs: "Pájaro, gorrión" },
];

export function getNameForms(english: string): { sacred: string; paleo: string; modern: string } {
  const key = english.trim().toLowerCase();
  const s = STRONGS_NAMES[key];
  if (s) {
    return {
      sacred: s.lashawan,
      paleo: s.letterBreakdown.map((b) => b.ancient).join(""),
      modern: s.letterBreakdown.map((b) => b.modern).join(""),
    };
  }
  const b = transliterateName(english.trim());
  return {
    sacred: b.map((x) => (x.isSpace ? " " : x.sound)).join(""),
    paleo: b.filter((x) => !x.isSpace).map((x) => x.ancient).join(""),
    modern: b.filter((x) => !x.isSpace).map((x) => x.modern).join(""),
  };
}

export interface DirectoryEntry {
  english: string;
  sacred: string;
  paleo: string;
  modern: string;
  meaning: string;
  meaningEs: string;
  community: boolean;
}

export const HEBREW_NAME_DIRECTORY: DirectoryEntry[] = (() => {
  const entries: DirectoryEntry[] = [];
  for (const n of COMMON_ISRAELITE_NAMES) {
    entries.push({
      english: n.english,
      sacred: getCommonNameSacred(n),
      paleo: getCommonNamePaleo(n),
      modern: getCommonNameModern(n),
      meaning: n.meaning,
      meaningEs: n.meaningEs,
      community: true,
    });
  }
  for (const n of HEBREW_NAMES_DATA) {
    const f = getNameForms(n.english);
    entries.push({
      english: n.english,
      sacred: f.sacred,
      paleo: f.paleo,
      modern: f.modern,
      meaning: n.meaning,
      meaningEs: n.meaningEs,
      community: false,
    });
  }
  const seen = new Set<string>();
  const deduped = entries.filter((e) => {
    const k = e.english.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  deduped.sort((a, b) => a.english.localeCompare(b.english));
  return deduped;
})();

export const TRANSLATE_EXAMPLES = ["Peace", "In the beginning", "Love", "Jerusalem"];

export type TranslateDirection = "english" | "hebrew";

export interface TranslateResult {
  translation: string;
  transliteration?: string;
  lashawanTranslation?: string;
  lashawanTransliteration?: string;
  meaning?: string;
}
