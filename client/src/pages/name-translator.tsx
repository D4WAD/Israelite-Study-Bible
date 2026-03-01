import { useState, useMemo } from "react";
import { Languages, ArrowRight, Sparkles, Copy, Check, BookOpen } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

interface LetterEntry {
  lashawan: string;
  ancient: string;
  modern: string;
  name: string;
  sound: string;
  pictograph: string;
}

const LETTER_MAP: Record<string, LetterEntry> = {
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

const DIGRAPH_MAP: Record<string, LetterEntry> = {
  sh: { lashawan: "Shan", ancient: "\u{10914}", modern: "שׁ", name: "Shan", sound: "Sha", pictograph: "Teeth" },
  th: { lashawan: "Taw", ancient: "\u{10915}", modern: "ת", name: "Taw", sound: "Tha", pictograph: "Cross" },
  ch: { lashawan: "Chat", ancient: "\u{10907}", modern: "ח", name: "Chat", sound: "Cha", pictograph: "Wall" },
  tz: { lashawan: "Taz", ancient: "\u{10911}", modern: "צ", name: "Taz", sound: "Taza", pictograph: "Man On Side" },
  ts: { lashawan: "Taz", ancient: "\u{10911}", modern: "צ", name: "Taz", sound: "Taza", pictograph: "Man On Side" },
  ph: { lashawan: "Pay", ancient: "\u{10910}", modern: "פ", name: "Pay", sound: "Pa", pictograph: "Mouth" },
};

interface StrongsName {
  hebrew: string;
  strongs: string;
  meaning: string;
  lashawan: string;
  letterBreakdown: { letter: string; ancient: string; modern: string; name: string; sound: string; pictograph: string }[];
}

const STRONGS_NAMES: Record<string, StrongsName> = {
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
  joshua: { hebrew: "יְהוֹשֻׁעַ", strongs: "H3091", meaning: "Yahawah is salvation", lashawan: "YaHaWaShI",
    letterBreakdown: [
      { letter: "י", ancient: "\u{10909}", modern: "י", name: "Yad", sound: "Ya", pictograph: "Arm & Hand" },
      { letter: "ה", ancient: "\u{10904}", modern: "ה", name: "Hay", sound: "Ha", pictograph: "Man With Arms Up" },
      { letter: "ו", ancient: "\u{10905}", modern: "ו", name: "Waw", sound: "Wa", pictograph: "Nail" },
      { letter: "שׁ", ancient: "\u{10914}", modern: "שׁ", name: "Shan", sound: "Sha", pictograph: "Teeth" },
      { letter: "ע", ancient: "\u{1090F}", modern: "ע", name: "Ayin", sound: "I", pictograph: "Eye" },
    ]},
  elijah: { hebrew: "אֵלִיָּהוּ", strongs: "H452", meaning: "My God is Yahawah", lashawan: "AhLaYaHaWa",
    letterBreakdown: [
      { letter: "א", ancient: "\u{10900}", modern: "א", name: "AL", sound: "Ah", pictograph: "Ox Head" },
      { letter: "ל", ancient: "\u{1090B}", modern: "ל", name: "Lam", sound: "La", pictograph: "Shepherd's Staff" },
      { letter: "י", ancient: "\u{10909}", modern: "י", name: "Yad", sound: "Ya", pictograph: "Arm & Hand" },
      { letter: "ה", ancient: "\u{10904}", modern: "ה", name: "Hay", sound: "Ha", pictograph: "Man With Arms Up" },
      { letter: "ו", ancient: "\u{10905}", modern: "ו", name: "Waw", sound: "Wa", pictograph: "Nail" },
    ]},
  isaiah: { hebrew: "יְשַׁעְיָהוּ", strongs: "H3470", meaning: "Salvation of Yahawah", lashawan: "YaShIYaHaWa",
    letterBreakdown: [
      { letter: "י", ancient: "\u{10909}", modern: "י", name: "Yad", sound: "Ya", pictograph: "Arm & Hand" },
      { letter: "שׁ", ancient: "\u{10914}", modern: "שׁ", name: "Shan", sound: "Sha", pictograph: "Teeth" },
      { letter: "ע", ancient: "\u{1090F}", modern: "ע", name: "Ayin", sound: "I", pictograph: "Eye" },
      { letter: "י", ancient: "\u{10909}", modern: "י", name: "Yad", sound: "Ya", pictograph: "Arm & Hand" },
      { letter: "ה", ancient: "\u{10904}", modern: "ה", name: "Hay", sound: "Ha", pictograph: "Man With Arms Up" },
      { letter: "ו", ancient: "\u{10905}", modern: "ו", name: "Waw", sound: "Wa", pictograph: "Nail" },
    ]},
  jeremiah: { hebrew: "יִרְמְיָהוּ", strongs: "H3414", meaning: "Yahawah will exalt", lashawan: "YaRaMaYaHaWa",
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
  nehemiah: { hebrew: "נְחֶמְיָה", strongs: "H5166", meaning: "Comfort of Yahawah", lashawan: "NaChaMyaHa",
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

interface LetterBreakdown {
  original: string;
  lashawan: string;
  ancient: string;
  modern: string;
  name: string;
  sound: string;
  pictograph: string;
  isSpace: boolean;
}

function transliterateName(name: string): LetterBreakdown[] {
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
        result.push({
          original: name.slice(i, i + 2),
          lashawan: entry.lashawan,
          ancient: entry.ancient,
          modern: entry.modern,
          name: entry.name,
          sound: entry.sound,
          pictograph: entry.pictograph,
          isSpace: false,
        });
        i += 2;
        continue;
      }
    }

    const ch = lower[i];
    const entry = LETTER_MAP[ch];
    if (entry) {
      result.push({
        original: name[i],
        lashawan: entry.lashawan,
        ancient: entry.ancient,
        modern: entry.modern,
        name: entry.name,
        sound: entry.sound,
        pictograph: entry.pictograph,
        isSpace: false,
      });
    }
    i++;
  }

  return result;
}

const EXAMPLE_NAMES = [
  "Adam", "Eve", "Noah", "Abraham", "Isaac", "Jacob (Yaiqab)",
  "Moses", "Joshua", "David", "Solomon", "Samuel",
  "Elijah", "Isaiah", "Jeremiah", "Ezekiel", "Daniel",
  "Ruth", "Esther", "Ezra", "Nehemiah", "Sarah", "Joseph", "Job",
];

export default function NameTranslatorPage() {
  const { t } = useLanguage();
  const [inputName, setInputName] = useState("");
  const [copied, setCopied] = useState(false);

  const strongsMatch = useMemo(() => {
    const key = inputName.trim().toLowerCase();
    return STRONGS_NAMES[key] || null;
  }, [inputName]);

  const breakdown = useMemo(() => {
    if (strongsMatch) {
      return strongsMatch.letterBreakdown.map((b) => ({
        original: b.letter,
        lashawan: b.name,
        ancient: b.ancient,
        modern: b.modern,
        name: b.name,
        sound: b.sound,
        pictograph: b.pictograph,
        isSpace: false,
      }));
    }
    return inputName.trim() ? transliterateName(inputName.trim()) : [];
  }, [inputName, strongsMatch]);

  const lashawanName = useMemo(() => {
    if (strongsMatch) return strongsMatch.lashawan;
    return breakdown.map((b) => (b.isSpace ? " " : b.sound)).join("");
  }, [breakdown, strongsMatch]);

  const ancientName = useMemo(() => {
    return breakdown.map((b) => (b.isSpace ? " " : b.ancient)).join("");
  }, [breakdown]);

  const modernName = useMemo(() => {
    return breakdown.map((b) => (b.isSpace ? " " : b.modern)).join("");
  }, [breakdown]);

  const handleCopy = () => {
    const text = `${inputName} → ${lashawanName} | ${t.translator.ancient}: ${ancientName} | ${t.translator.modern}: ${modernName}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 sm:py-12">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 mb-4">
            <Languages className="h-8 w-8 text-primary" />
            <h1 data-testid="text-page-title" className="font-serif text-3xl sm:text-4xl font-bold text-primary tracking-tight">
              {t.translator.title}
            </h1>
          </div>
          <p className="text-muted-foreground font-sans max-w-2xl mx-auto">
            {t.translator.subtitle}
          </p>
        </div>

        <div className="space-y-8">
          <section className="bg-card rounded-xl border border-border p-6 shadow-md">
            <label htmlFor="name-input" className="block text-sm font-sans font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              {t.translator.enterName}
            </label>
            <input
              id="name-input"
              data-testid="input-name"
              type="text"
              value={inputName}
              onChange={(e) => setInputName(e.target.value)}
              placeholder={t.translator.placeholder}
              className="w-full px-4 py-3 text-lg font-serif rounded-lg border border-border bg-background text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-colors"
            />

            <div className="flex flex-wrap gap-2 mt-4">
              <span className="text-xs font-sans text-muted-foreground mr-1 self-center">{t.translator.try}</span>
              {EXAMPLE_NAMES.map((name) => (
                <button
                  key={name}
                  data-testid={`button-example-${name.toLowerCase()}`}
                  onClick={() => setInputName(name)}
                  className={`px-2.5 py-1 text-xs font-sans rounded-full border transition-colors ${
                    inputName.toLowerCase() === name.toLowerCase()
                      ? "border-primary bg-primary/10 text-primary font-medium"
                      : "border-border bg-background hover:bg-primary/10 hover:border-primary/40 text-foreground"
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          </section>

          {breakdown.length > 0 && (
            <>
              {strongsMatch && (
                <div data-testid="badge-strongs" className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary/10 border border-primary/20">
                  <BookOpen className="h-4 w-4 text-primary" />
                  <span className="text-sm font-sans">
                    <span className="font-semibold text-primary">Strong's {strongsMatch.strongs}</span>
                    <span className="text-muted-foreground"> — </span>
                    <span className="text-foreground font-medium">{strongsMatch.hebrew}</span>
                    <span className="text-muted-foreground"> — </span>
                    <span className="text-muted-foreground italic">"{strongsMatch.meaning}"</span>
                  </span>
                </div>
              )}

              <section className="bg-card rounded-xl border border-border p-6 shadow-md">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-primary" />
                    <h2 className="font-serif text-xl font-bold text-foreground">{t.translator.translationResult}</h2>
                  </div>
                  <button
                    data-testid="button-copy"
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-sans rounded-lg border border-border hover:bg-primary/10 hover:border-primary/40 text-muted-foreground transition-colors"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? t.translator.copied : t.translator.copy}
                  </button>
                </div>

                {strongsMatch && (
                  <div data-testid="text-name-meaning" className="mb-6 p-4 rounded-lg bg-primary/5 border border-primary/20 text-center">
                    <span className="block text-xs font-sans font-semibold text-primary uppercase tracking-wider mb-1">{t.translator.meaningOf} {inputName}</span>
                    <span className="text-xl font-serif font-bold text-foreground italic">"{strongsMatch.meaning}"</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-center">
                  <div className="p-4 rounded-lg bg-background border border-border">
                    <span className="block text-xs font-sans font-semibold text-muted-foreground uppercase tracking-wider mb-2">{t.translator.english}</span>
                    <span data-testid="text-english-name" className="text-2xl font-serif font-bold text-foreground">{inputName}</span>
                  </div>
                  <div className="p-4 rounded-lg bg-primary/5 border border-primary/20 relative">
                    <ArrowRight className="hidden lg:block absolute -left-6 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
                    <span className="block text-xs font-sans font-semibold text-primary uppercase tracking-wider mb-2">{t.translator.lashawanQadash}</span>
                    <span data-testid="text-lashawan-name" className="text-2xl font-serif font-bold text-primary">{lashawanName}</span>
                  </div>
                  <div className="p-4 rounded-lg bg-background border border-border relative">
                    <ArrowRight className="hidden lg:block absolute -left-6 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
                    <span className="block text-xs font-sans font-semibold text-muted-foreground uppercase tracking-wider mb-2">{t.translator.ancientHebrew}</span>
                    <span data-testid="text-ancient-name" className="text-3xl font-bold text-foreground" dir="rtl">{ancientName}</span>
                  </div>
                  <div className="p-4 rounded-lg bg-background border border-border relative">
                    <ArrowRight className="hidden lg:block absolute -left-6 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
                    <span className="block text-xs font-sans font-semibold text-muted-foreground uppercase tracking-wider mb-2">{t.translator.modernHebrew}</span>
                    <span data-testid="text-modern-name" className="text-3xl font-bold text-foreground" dir="rtl">{modernName}</span>
                  </div>
                </div>
              </section>

              <section className="bg-card rounded-xl border border-border p-6 shadow-md">
                <h2 className="font-serif text-xl font-bold text-foreground mb-1">{t.translator.letterBreakdown}</h2>
                {strongsMatch && (
                  <p className="text-xs text-muted-foreground font-sans mb-4">{t.translator.strongsBased.replace("{number}", strongsMatch.strongs)}</p>
                )}
                {!strongsMatch && (
                  <p className="text-xs text-muted-foreground font-sans mb-4">{t.translator.generalTranslit}</p>
                )}
                <div className="overflow-x-auto">
                  <table data-testid="table-breakdown" className="w-full text-sm font-sans">
                    <thead>
                      <tr className="bg-primary/10 border-b border-border">
                        <th className="px-3 py-3 text-left font-semibold text-primary">{strongsMatch ? t.translator.hebrew : t.translator.english}</th>
                        <th className="px-3 py-3 text-left font-semibold text-primary">{t.translator.letterName}</th>
                        <th className="px-3 py-3 text-left font-semibold text-primary">{t.translator.sound}</th>
                        <th className="px-3 py-3 text-left font-semibold text-primary">{t.translator.pictograph}</th>
                        <th className="px-3 py-3 text-center font-semibold text-primary">{t.translator.ancient}</th>
                        <th className="px-3 py-3 text-center font-semibold text-primary">{t.translator.modern}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {breakdown.filter((b) => !b.isSpace).map((b, idx) => (
                        <tr key={idx} className="border-b border-border/50 hover:bg-primary/5 transition-colors">
                          <td className="px-3 py-2.5 text-foreground font-bold text-lg">{b.original}</td>
                          <td className="px-3 py-2.5 text-primary font-medium">{b.name}</td>
                          <td className="px-3 py-2.5 text-foreground">{b.sound}</td>
                          <td className="px-3 py-2.5 text-muted-foreground text-xs">{b.pictograph}</td>
                          <td className="px-3 py-2.5 text-center text-3xl">{b.ancient}</td>
                          <td className="px-3 py-2.5 text-center text-2xl">{b.modern}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
