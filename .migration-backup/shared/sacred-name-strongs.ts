// ─────────────────────────────────────────────────────────────────────────────
// Canonical map: ISB transliterations & sacred names → Strong's numbers.
//
// The KJV is the textual baseline for the ISB. Any word the ISB shows in a
// transliterated form (Yahawah, Ahlahayam, Mashah, Abaraham, Yasharahla,
// Yahawashi, etc.) must resolve to the same Strong's entry the corresponding
// KJV word resolves to. This file is the single source of truth used by:
//
//   • client/src/lib/transliterate.ts  — for the word-tap popup & Strong's panel
//   • server/storage.ts batchSearchStrongs — for the Lexicon (Interlinear) view
//
// Add new entries here whenever a new transliteration is introduced in the
// sacred-names migration. Keys are normalised to lowercase letters only
// (apostrophes / parens / digits stripped) — see `normalizeSacredName`.
// Values are Strong's numbers in priority order; the first one wins for
// single-result lookups (e.g. the popup hero entry).
// ─────────────────────────────────────────────────────────────────────────────

export const SACRED_NAME_TO_STRONGS: Record<string, string[]> = {
  // ── Divine Names — Hebrew (yahawah style) ────────────────────────────────
  yahawah: ["H3068", "H3069"],   // YHWH (the LORD / GOD)
  yah: ["H3050"],                 // Yah (poetic short form)
  ahlahayam: ["H430"],            // Elohim (God)
  ahlawah: ["H433"],              // Eloah (God — singular)
  ahla: ["H410"],                 // El (God / mighty one)
  ahdan: ["H113"],                // Adon (lord)
  ahdawan: ["H136", "H113"],      // Adonai (Lord) — H136 preferred for capitalised form
  hamashiach: ["G5547"],          // Christos (Christ / the Anointed)
  mashiach: ["H4899", "G5547"],   // Hebrew "anointed" / Greek Christos

  // ── Divine Names — Hebrew (yahuah style alias) ───────────────────────────
  yahuah: ["H3068", "H3069"],
  elohim: ["H430"],
  eloah: ["H433"],
  el: ["H410"],
  adonai: ["H136"],
  adon: ["H113"],

  // ── The Messiah ──────────────────────────────────────────────────────────
  yahawashi: ["G2424", "H3091"], // Iesous / Yehoshua — NT preferred since most uses are NT
  yahusha: ["G2424", "H3091"],

  // ── Patriarchs & Matriarchs ──────────────────────────────────────────────
  abaraham: ["H85"],              // Abraham
  abaram: ["H87"],                // Abram
  sharah: ["H8283"],              // Sarah
  sharay: ["H8297"],              // Sarai
  yatazachaq: ["H3327"],          // Isaac
  rabaqah: ["H7259"],             // Rebekah
  rabakah: ["H7259"],
  yaiqab: ["H3290", "G2384", "G2385"], // Jacob (OT patriarch / NT Jacob / James)
  yisrael: ["H3478"],             // Israel (yahuah style)
  yisraelite: ["H3478"],
  yisraelites: ["H3478"],
  yasharahla: ["H3478"],          // Israel
  yasharahlite: ["H3478"],
  yasharahlites: ["H3478"],
  rachal: ["H7354"],              // Rachel
  layah: ["H3812"],               // Leah
  chawah: ["H2332"],              // Eve

  // ── Twelve Tribes / Sons of Israel ───────────────────────────────────────
  rawaban: ["H7205"],             // Reuben
  shamayawan: ["H8095"],          // Simeon
  lawi: ["H3878"],                // Levi
  yahawadah: ["H3063", "G2448", "G2449", "G2455"], // Judah/Judea/Judas (OT/NT)
  dan: ["H1835"],                 // Dan (already a KJV word, but listed for completeness)
  napatali: ["H5321"],            // Naphtali
  gad: ["H1410"],                 // Gad
  ashar: ["H836"],                // Asher
  yashashakar: ["H3485"],         // Issachar
  zabalawan: ["H2074"],           // Zebulun
  yawasap: ["H3130"],             // Joseph
  banayamayan: ["H1144"],         // Benjamin
  ahparyam: ["H669"],             // Ephraim
  manashah: ["H4519"],            // Manasseh

  // ── Pre-Flood / Post-Flood Lineage ───────────────────────────────────────
  qayan: ["H7014"],               // Cain
  habal: ["H1893"],               // Abel
  shath: ["H8352"],               // Seth
  anawasha: ["H583"],             // Enos
  qaynan: ["H7018"],              // Cainan
  mahalalal: ["H4111"],           // Mahalaleel
  yarad: ["H3382"],               // Jared
  chanawak: ["H2585"],            // Enoch
  shalacha: ["H4968"],            // Methuselah
  lamak: ["H3929"],               // Lamech
  nach: ["H5146"],                // Noah
  sham: ["H8035"],                // Shem
  chaim: ["H2526"],               // Ham
  yapath: ["H3315"],              // Japheth
  ahrapakashara: ["H775"],        // Arphaxad
  ibar: ["H5677"],                // Eber
  palag: ["H6389"],               // Peleg
  iyarad: ["H5897"],              // Irad

  // ── Major OT Figures ─────────────────────────────────────────────────────
  mashah: ["H4872"],              // Moses
  aharawan: ["H175"],             // Aaron
  maryam: ["H4813"],              // Miriam
  yahawashua: ["H3091"],          // Joshua (alt spelling)
  kalab: ["H3612"],               // Caleb
  shamuwal: ["H8050"],            // Samuel
  shamawala: ["H8050"],
  dawad: ["H1732"],               // David
  shalamah: ["H8010"],            // Solomon
  shalawmawn: ["H8010"],          // Solomon (older transliteration)
  shaul: ["H7586"],               // Saul
  ayawab: ["H347"],               // Job
  izara: ["H5830"],               // Ezra
  nachamayah: ["H5166"],          // Nehemiah
  asathar: ["H635"],              // Esther
  zamayar: ["H4210"],             // Psalm/mizmor
  amawsa: ["H6005"],              // Amos
  hawasha: ["H1954"],             // Hosea
  hawashia: ["H1954"],            // Hoshea (apostrophe normalised away)

  // ── Kings of Israel/Judah ────────────────────────────────────────────────
  yarabaim: ["H3379"],            // Jeroboam
  rachabaim: ["H7346"],           // Rehoboam
  achab: ["H256"],                // Ahab
  alayasha: ["H477"],             // Elisha
  alayahu: ["H452"],              // Elijah
  yawtham: ["H3147"],             // Jotham
  abayah: ["H29"],                // Abijah
  shalawm: ["H7967"],             // Shallum
  achaz: ["H271"],                // Ahaz
  zamary: ["H2174"],              // Zimri
  amawn: ["H526"],                // Amon
  yawashayahu: ["H2977"],         // Josiah
  chazaqayahu: ["H2396"],         // Hezekiah
  manashayah: ["H4519"],          // Manasseh (king)

  // ── Places & Peoples ─────────────────────────────────────────────────────
  kanain: ["H3667"],              // Canaan
  ahdawam: ["H123"],              // Edom
  iyalam: ["H5867"],              // Elam
  kawash: ["H3568"],              // Cush / Kush
  ahshawar: ["H804"],             // Asshur / Assyria
  bamarawad: ["H5248"],           // Nimrod
  matazarayam: ["H4714"],         // Mizraim / Egypt
  payat: ["H6316"],               // Phut
  babal: ["H894"],                // Babel / Babylon
  yarushalayam: ["H3389"],        // Jerusalem
  tsion: ["H6726"],               // Zion
  tziyon: ["H6726"],

  // ── New Testament Figures ────────────────────────────────────────────────
  // Names with both OT and NT Strong's are listed with both numbers; the
  // testament-aware picker (pickStrongsForTestament) selects the right one
  // at lookup time. Keys must be the actual surface form found in verses.
  yawachanan: ["G2491"],          // John
  paulus: ["G3972"],              // Paul
  petros: ["G4074"],              // Peter
  miryam: ["H4813", "G3137"],     // Miriam (OT) / Mary (NT)
  matatayahu: ["G3156"],          // Matthew
  marqaws: ["G3138"],             // Mark
  laqas: ["G3065"],               // Luke
};

// Saul: H7586 (OT king) / G4569 (NT Saul of Tarsus → Paul). Already covered
// by `shaul` below if added — kept here so the picker disambiguates by book.
SACRED_NAME_TO_STRONGS.shaul = ["H7586", "G4569"];

// Strip parens, digits, apostrophes, etc. — case-insensitive lookup key.
export function normalizeSacredName(word: string): string {
  return (word ?? "").replace(/[^a-zA-Z]/g, "").toLowerCase();
}

export function getSacredNameStrongsNumbers(word: string): string[] | null {
  const clean = normalizeSacredName(word);
  if (!clean) return null;
  return SACRED_NAME_TO_STRONGS[clean] ?? null;
}

// Pick the best Strong's number for a given testament context.
// Used by contextual verse alignment so multi-language names resolve to the
// Hebrew entry in OT books and the Greek entry in NT/Apocrypha books.
export function pickStrongsForTestament(
  numbers: string[],
  testament: string | null | undefined,
): string {
  if (numbers.length === 0) return "";
  const wantGreek = testament === "NT" || testament === "Apocrypha";
  const preferred = numbers.find((n) =>
    wantGreek ? n.startsWith("G") : n.startsWith("H"),
  );
  return preferred ?? numbers[0];
}
