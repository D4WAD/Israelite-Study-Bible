// Transliteration utilities for Biblical Hebrew and Greek
// Produces academic-style romanized pronunciation guides

// ── GREEK ─────────────────────────────────────────────────────────────────────
// Maps NFD-decomposed base codepoints to SBL/standard academic transliteration

const GREEK_MAP: Record<string, string> = {
  α: "a",  ά: "a",
  β: "b",
  γ: "g",
  δ: "d",
  ε: "e",  έ: "e",
  ζ: "z",
  η: "ē",  ή: "ē",
  θ: "th",
  ι: "i",  ί: "i",  ϊ: "i",  ΐ: "i",
  κ: "k",
  λ: "l",
  μ: "m",
  ν: "n",
  ξ: "x",
  ο: "o",  ό: "o",
  π: "p",
  ρ: "r",  ῥ: "rh",
  σ: "s",  ς: "s",
  τ: "t",
  υ: "y",  ύ: "y",  ϋ: "y",  ΰ: "y",
  φ: "ph",
  χ: "ch",
  ψ: "ps",
  ω: "ō",  ώ: "ō",
  // Uppercase
  Α: "A",  Ά: "A",
  Β: "B",
  Γ: "G",
  Δ: "D",
  Ε: "E",  Έ: "E",
  Ζ: "Z",
  Η: "Ē",  Ή: "Ē",
  Θ: "Th",
  Ι: "I",  Ί: "I",  Ϊ: "I",
  Κ: "K",
  Λ: "L",
  Μ: "M",
  Ν: "N",
  Ξ: "X",
  Ο: "O",  Ό: "O",
  Π: "P",
  Ρ: "R",
  Σ: "S",
  Τ: "T",
  Υ: "Y",  Ύ: "Y",  Ϋ: "Y",
  Φ: "Ph",
  Χ: "Ch",
  Ψ: "Ps",
  Ω: "Ō",  Ώ: "Ō",
};

// Polytonic Greek precomposed → decomposed base map
// Normalize NFD then strip combining diacritics (0x0300–0x036F, 0x1DC0–0x1DFF, 0x20D0–0x20FF, 0xFE20–0xFE2F)
// also strip breathings and iota subscript from the 1F00–1FFF range

function normalizeGreek(ch: string): string {
  // Decompose to NFD so combining diacritics separate out
  const nfd = ch.normalize("NFD");
  // Keep only the base letter (first char after decomposition)
  const base = nfd[0];
  return GREEK_MAP[base] ?? "";
}

function isGreekLetter(cp: number): boolean {
  return (
    (cp >= 0x0370 && cp <= 0x03FF) || // Basic Greek block
    (cp >= 0x1F00 && cp <= 0x1FFF)    // Greek Extended (polytonic)
  );
}

export function transliterateGreek(word: string): string {
  let result = "";
  const chars = [...word]; // Proper Unicode splitting
  let i = 0;
  while (i < chars.length) {
    const ch = chars[i];
    const cp = ch.codePointAt(0) ?? 0;
    if (isGreekLetter(cp)) {
      // Normalise polytonic → base → Latin
      const nfd = ch.normalize("NFD");
      const base = nfd[0];
      // Check for gamma-gamma nasal (γγ → ng)
      if ((base === "γ" || base === "Γ") && i + 1 < chars.length) {
        const next = chars[i + 1].normalize("NFD")[0];
        if (next === "γ" || next === "κ" || next === "ξ" || next === "χ") {
          result += "n";
        }
      }
      result += GREEK_MAP[base] ?? "";
    } else if (cp === 0x0027 || cp === 0x02BC) {
      // Apostrophe / elision mark — skip
    }
    // Skip combining diacritics that may appear standalone
    else if (cp >= 0x0300 && cp <= 0x036F) {
      // combining diacritic — skip
    } else if (cp === 0x002D) {
      result += "-";
    }
    i++;
  }
  return result;
}

// ── HEBREW ────────────────────────────────────────────────────────────────────
// Unicode ranges:
//   Consonants: 05D0–05EA (plus final forms)
//   Vowel points (nikud): 05B0–05BB
//   Dagesh: 05BC
//   Shin dot: 05C1 (shin), 05C2 (sin)
//   Meteg / other: 05BD, 05BF etc.

const HEBREW_CONSONANT: Record<number, string> = {
  0x05D0: "ʾ",  // Aleph
  0x05D1: "b",  // Bet (with dagesh=b, without=v — simplified)
  0x05D2: "g",  // Gimel
  0x05D3: "d",  // Dalet
  0x05D4: "h",  // He
  0x05D5: "w",  // Vav
  0x05D6: "z",  // Zayin
  0x05D7: "ḥ",  // Chet
  0x05D8: "ṭ",  // Tet
  0x05D9: "y",  // Yod
  0x05DA: "k",  // Final Kaph
  0x05DB: "k",  // Kaph
  0x05DC: "l",  // Lamed
  0x05DD: "m",  // Final Mem
  0x05DE: "m",  // Mem
  0x05DF: "n",  // Final Nun
  0x05E0: "n",  // Nun
  0x05E1: "s",  // Samekh
  0x05E2: "ʿ",  // Ayin
  0x05E3: "p",  // Final Pe
  0x05E4: "p",  // Pe
  0x05E5: "ṣ",  // Final Tsadi
  0x05E6: "ṣ",  // Tsadi
  0x05E7: "q",  // Qoph
  0x05E8: "r",  // Resh
  0x05E9: "š",  // Shin (default; overridden by shin/sin dot below)
  0x05EA: "t",  // Tav
};

// Shin dot (05C1) marks shin (š), Sin dot (05C2) marks sin (ś)
const SHIN = 0x05E9;
const SHIN_DOT = 0x05C1;
const SIN_DOT = 0x05C2;

// Vowel points → transliteration value
const HEBREW_VOWEL: Record<number, string> = {
  0x05B0: "ě",  // Sheva (mobile) — often silent in final position
  0x05B1: "ĕ",  // Hataf Segol
  0x05B2: "ă",  // Hataf Patah
  0x05B3: "ŏ",  // Hataf Qamats
  0x05B4: "i",  // Hiriq
  0x05B5: "ē",  // Tsere
  0x05B6: "e",  // Segol
  0x05B7: "a",  // Patah
  0x05B8: "ā",  // Qamats (Gadol = ā; Qatan = o — simplified)
  0x05B9: "ō",  // Holam
  0x05BA: "ō",  // Holam Haser for Vav
  0x05BB: "u",  // Qibbuts
  // Dagesh (05BC) — handled separately for begadkefat
  // Meteg (05BD), Rafe (05BF), etc. — ignored
};

// Letters that change value based on dagesh (begadkefat simplified)
const DAGESH_CHANGES: Record<number, string> = {
  0x05D1: "b",  // Bet with dagesh = b (without = v)
  0x05DB: "k",  // Kaph with dagesh = k (without = kh)
  0x05E4: "p",  // Pe with dagesh = p (without = f)
};
const NO_DAGESH_CHANGES: Record<number, string> = {
  0x05D1: "v",  // Bet without dagesh = v
  0x05DB: "kh", // Kaph without dagesh = kh
  0x05E4: "f",  // Pe without dagesh = f
};

// Vav (ו) special cases:
//  ו + dagesh (05BC) only → shuruk = "û"
//  ו + holam (05B9) → holam male = "ô" (vav is mater lectionis, silent)
const VAV = 0x05D5;
const HOLAM = 0x05B9;

function isHebrewConsonant(cp: number): boolean {
  return cp >= 0x05D0 && cp <= 0x05EA;
}

function isHebrewVowelPoint(cp: number): boolean {
  return cp >= 0x05B0 && cp <= 0x05BB;
}

function isDagesh(cp: number): boolean {
  return cp === 0x05BC;
}

function isShindot(cp: number): boolean {
  return cp === SHIN_DOT || cp === SIN_DOT;
}

function isMaqqef(cp: number): boolean {
  return cp === 0x05BE; // Maqqef (word connector) → hyphen
}

export function transliterateHebrew(word: string): string {
  // We process the Hebrew string as a sequence of codepoints.
  // Hebrew is stored with consonants followed by their nikud (combining chars).
  // Strategy: iterate codepoints, collect (consonant + its diacritics) clusters.
  
  const cps: number[] = [];
  for (const ch of word) {
    cps.push(ch.codePointAt(0) ?? 0);
  }

  let result = "";
  let i = 0;

  while (i < cps.length) {
    const cp = cps[i];

    // Maqqef → hyphen
    if (isMaqqef(cp)) {
      result += "-";
      i++;
      continue;
    }

    if (isHebrewConsonant(cp)) {
      // Gather all diacritics that follow this consonant
      const vowels: number[] = [];
      let hasDagesh = false;
      let shinType: "shin" | "sin" | null = null;

      let j = i + 1;
      while (j < cps.length && !isHebrewConsonant(cps[j]) && !isMaqqef(cps[j])) {
        const dcp = cps[j];
        if (isDagesh(dcp)) {
          hasDagesh = true;
        } else if (dcp === SHIN_DOT) {
          shinType = "shin";
        } else if (dcp === SIN_DOT) {
          shinType = "sin";
        } else if (isHebrewVowelPoint(dcp)) {
          vowels.push(dcp);
        }
        j++;
      }

      // Special vav handling: shuruk and holam-male
      if (cp === VAV) {
        if (hasDagesh && vowels.length === 0) {
          // Shuruk: ו + dagesh, no other vowel → "û"
          result += "û";
        } else if (vowels.includes(HOLAM) && vowels.length === 1) {
          // Holam-male: ו + holam only → "ô" (vav is mater lectionis, silent)
          result += "ô";
        } else {
          // Consonantal vav (or vav with other vowels)
          result += "w";
          for (const vcp of vowels) {
            const v = HEBREW_VOWEL[vcp];
            if (v) result += v;
          }
        }
        i = j;
        continue;
      }

      // Emit the consonant
      if (cp === SHIN) {
        if (shinType === "sin") {
          result += "ś";
        } else {
          result += "š"; // default shin or shin dot
        }
      } else if (hasDagesh && DAGESH_CHANGES[cp]) {
        result += DAGESH_CHANGES[cp];
      } else if (!hasDagesh && NO_DAGESH_CHANGES[cp]) {
        result += NO_DAGESH_CHANGES[cp];
      } else {
        result += HEBREW_CONSONANT[cp] ?? "";
      }

      // Emit vowels (in order they appear)
      for (const vcp of vowels) {
        const v = HEBREW_VOWEL[vcp];
        if (v) result += v;
      }

      i = j;
    } else {
      // Skip non-consonant, non-vowel characters (punctuation marks, etc.)
      i++;
    }
  }

  return result;
}

// ── OVERRIDES ─────────────────────────────────────────────────────────────────
const TRANSLITERATION_OVERRIDES: Record<string, string> = {
  H113: "ahdan",
  H136: "ahdawan",
  H3290: "yaiqab",
  H430: "ahlahayam",
  H433: "ahlawah",
  H3050: "Yah",
  H3068: "Yahawah",
  H3069: "Yahawah",
  H3091: "Yahawashi",
  G2424: "Yahawashi",
};

export const PRONUNCIATION_GUIDES: Record<string, string> = {
  H113: "ah-dan",
  H136: "ah-daw-an",
  H3290: "Yi-qab",
  H430: "ah-lah-hay-am",
  H433: "ah-law-ah",
  H3050: "Yah",
  H3068: "Yah-haw-ah",
  H3069: "Yah-haw-ah",
  H3091: "Yah-How-ah-shy",
  G2424: "Yah-How-ah-shy",
};

export const SACRED_NAME_TO_STRONGS: Record<string, string[]> = {
  yah: ["H3050"],
  yahawah: ["H3068", "H3069"],
  ahlahayam: ["H430"],
  ahlawah: ["H433"],
  ahla: ["H410"],
  ahdan: ["H113"],
  ahdawan: ["H113", "H136"],
  yaiqab: ["H3290"],
  yahawashi: ["H3091", "G2424"],
  hamashiach: ["G5547"],
};

export function getSacredNameStrongsNumbers(word: string): string[] | null {
  const clean = word.replace(/[^a-zA-Z]/g, "").toLowerCase();
  return SACRED_NAME_TO_STRONGS[clean] || null;
}

// ── PUBLIC API ────────────────────────────────────────────────────────────────

export function transliterate(word: string, strongsNumber: string): string {
  if (!word) return "";
  if (TRANSLITERATION_OVERRIDES[strongsNumber]) {
    return TRANSLITERATION_OVERRIDES[strongsNumber];
  }
  const isHebrew = strongsNumber.startsWith("H");
  try {
    const result = isHebrew
      ? transliterateHebrew(word)
      : transliterateGreek(word);
    return result;
  } catch {
    return "";
  }
}
