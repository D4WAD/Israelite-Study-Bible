import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react";
import { useLanguage } from "@/lib/i18n";

export type BibleVersion = "isb" | "kjv" | "lexicon" | "nlt" | "niv" | "esv" | "gnt" | "ts2009" | "isb-es" | "rv1960" | "nvi-es" | "lbla";
export type SacredNameStyle = "yahawah" | "yahuah" | "custom";

export interface CustomSacredNames {
  god: string;
  messiah: string;
  elohim: string;
  israel: string;
}

interface VersionContextType {
  version: BibleVersion;
  setVersion: (v: BibleVersion) => void;
  label: string;
  displayBookName: (name: string) => string;
  spokenBookName: (name: string) => string;
  isSpanish: boolean;
  sacredNameStyle: SacredNameStyle;
  setSacredNameStyle: (s: SacredNameStyle) => void;
  customSacredNames: CustomSacredNames;
  setCustomSacredNames: (names: CustomSacredNames) => void;
}

function stripTransliteration(name: string): string {
  return name.replace(/\s*\([^)]+\)\s*$/, "").trim();
}

const SPANISH_BOOK_NAMES: Record<string, string> = {
  "Genesis": "Génesis",
  "Exodus": "Éxodo",
  "Leviticus": "Levítico",
  "Numbers": "Números",
  "Deuteronomy": "Deuteronomio",
  "Joshua": "Josué",
  "Judges": "Jueces",
  "Ruth": "Rut",
  "1 Samuel": "1 Samuel",
  "2 Samuel": "2 Samuel",
  "1 Kings": "1 Reyes",
  "2 Kings": "2 Reyes",
  "1 Chronicles": "1 Crónicas",
  "2 Chronicles": "2 Crónicas",
  "Ezra": "Esdras",
  "Nehemiah": "Nehemías",
  "Esther": "Ester",
  "Job": "Job",
  "Psalms": "Salmos",
  "Proverbs": "Proverbios",
  "Ecclesiastes": "Eclesiastés",
  "Solomon's Song": "Cantar de los Cantares",
  "Isaiah": "Isaías",
  "Jeremiah": "Jeremías",
  "Lamentations": "Lamentaciones",
  "Ezekiel": "Ezequiel",
  "Daniel": "Daniel",
  "Hosea": "Oseas",
  "Joel": "Joel",
  "Amos": "Amós",
  "Obadiah": "Abdías",
  "Jonah": "Jonás",
  "Micah": "Miqueas",
  "Nahum": "Nahúm",
  "Habakkuk": "Habacuc",
  "Zephaniah": "Sofonías",
  "Haggai": "Hageo",
  "Zechariah": "Zacarías",
  "Malachi": "Malaquías",
  "Matthew": "Mateo",
  "Mark": "Marcos",
  "Luke": "Lucas",
  "John": "Juan",
  "Acts": "Hechos",
  "Romans": "Romanos",
  "1 Corinthians": "1 Corintios",
  "2 Corinthians": "2 Corintios",
  "Galatians": "Gálatas",
  "Ephesians": "Efesios",
  "Philippians": "Filipenses",
  "Colossians": "Colosenses",
  "1 Thessalonians": "1 Tesalonicenses",
  "2 Thessalonians": "2 Tesalonicenses",
  "1 Timothy": "1 Timoteo",
  "2 Timothy": "2 Timoteo",
  "Titus": "Tito",
  "Philemon": "Filemón",
  "Hebrews": "Hebreos",
  "James": "Santiago",
  "1 Peter": "1 Pedro",
  "2 Peter": "2 Pedro",
  "1 John": "1 Juan",
  "2 John": "2 Juan",
  "3 John": "3 Juan",
  "Jude": "Judas",
  "Revelation": "Apocalipsis",
  "1 Esdras": "1 Esdras",
  "2 Esdras": "2 Esdras",
  "Tobit": "Tobías",
  "Judith": "Judit",
  "Additions to Esther": "Adiciones a Ester",
  "Wisdom of Solomon": "Sabiduría de Salomón",
  "Sirach": "Eclesiástico (Sirácida)",
  "Baruch": "Baruc",
  "Prayer of Azariah": "Oración de Azarías",
  "Susanna": "Susana",
  "Bel and the Dragon": "Bel y el Dragón",
  "Prayer of Manasseh": "Oración de Manasés",
  "1 Maccabees": "1 Macabeos",
  "2 Maccabees": "2 Macabeos",
  "3 Maccabees": "3 Macabeos",
  "4 Maccabees": "4 Macabeos",
};

const VERSION_LABELS: Record<BibleVersion, string> = {
  isb: "ISB Edition",
  kjv: "KJV with Apocrypha",
  lexicon: "Lexicon (Interlinear)",
  nlt: "New Living Translation",
  niv: "New International Version",
  esv: "English Standard Version",
  gnt: "Good News Translation",
  ts2009: "The Scriptures 2009",
  "isb-es": "ISB Edición Española",
  rv1960: "Reina-Valera 1960",
  "nvi-es": "Nueva Versión Internacional",
  lbla: "La Biblia de las Américas",
};

const ENGLISH_VERSIONS: BibleVersion[] = ["isb", "kjv", "lexicon", "nlt", "niv", "esv", "gnt", "ts2009"];
const SPANISH_VERSIONS: BibleVersion[] = ["isb-es", "rv1960", "nvi-es", "lbla"];

const ALL_VALID_VERSIONS = new Set<string>([...ENGLISH_VERSIONS, ...SPANISH_VERSIONS]);

const VersionContext = createContext<VersionContextType>({
  version: "isb",
  setVersion: () => {},
  label: "ISB Edition",
  displayBookName: (n) => n,
  spokenBookName: (n) => n,
  isSpanish: false,
  sacredNameStyle: "yahawah",
  setSacredNameStyle: () => {},
  customSacredNames: { god: "", messiah: "", elohim: "", israel: "" },
  setCustomSacredNames: () => {},
});

export function VersionProvider({ children }: { children: ReactNode }) {
  const { language } = useLanguage();

  const [version, setVersionState] = useState<BibleVersion>(() => {
    const saved = localStorage.getItem("isb-bible-version");
    if (saved && ALL_VALID_VERSIONS.has(saved)) return saved as BibleVersion;
    return "isb";
  });

  const [sacredNameStyle, setSacredNameStyleState] = useState<SacredNameStyle>(() => {
    const saved = localStorage.getItem("isb-sacred-name-style");
    if (saved === "yahuah" || saved === "custom") return saved;
    return "yahawah";
  });

  const [customSacredNames, setCustomSacredNamesState] = useState<CustomSacredNames>(() => {
    try {
      const saved = localStorage.getItem("isb-custom-sacred-names");
      if (saved) return JSON.parse(saved);
    } catch {}
    return { god: "", messiah: "", elohim: "", israel: "" };
  });

  const setSacredNameStyle = useCallback((s: SacredNameStyle) => {
    setSacredNameStyleState(s);
    localStorage.setItem("isb-sacred-name-style", s);
  }, []);

  const setCustomSacredNames = useCallback((names: CustomSacredNames) => {
    setCustomSacredNamesState(names);
    localStorage.setItem("isb-custom-sacred-names", JSON.stringify(names));
  }, []);

  useEffect(() => {
    const isCurrentSpanish = SPANISH_VERSIONS.includes(version);
    const isCurrentEnglish = ENGLISH_VERSIONS.includes(version);
    if (language === "es" && isCurrentEnglish) {
      const mapped: Record<string, BibleVersion> = { isb: "isb-es", kjv: "rv1960", lexicon: "isb-es", nlt: "rv1960", niv: "nvi-es", esv: "lbla", gnt: "rv1960", ts2009: "rv1960" };
      const newVersion = mapped[version] || "isb-es";
      setVersionState(newVersion);
      localStorage.setItem("isb-bible-version", newVersion);
    } else if (language === "en" && isCurrentSpanish) {
      const mapped: Record<string, BibleVersion> = { "isb-es": "isb", rv1960: "kjv", "nvi-es": "niv", lbla: "esv" };
      const newVersion = mapped[version] || "isb";
      setVersionState(newVersion);
      localStorage.setItem("isb-bible-version", newVersion);
    }
  }, [language]);

  const setVersion = useCallback((v: BibleVersion) => {
    setVersionState(v);
    localStorage.setItem("isb-bible-version", v);
  }, []);

  const label = VERSION_LABELS[version];
  const isSpanish = SPANISH_VERSIONS.includes(version);

  const displayBookName = useCallback((name: string) => {
    const baseName = stripTransliteration(name);
    if (isSpanish) {
      const spanishName = SPANISH_BOOK_NAMES[baseName];
      if (!spanishName) return version === "isb-es" ? name : baseName;
      if (version === "isb-es") {
        const transliteration = name.match(/\(([^)]+)\)$/);
        return transliteration ? `${spanishName} (${transliteration[1]})` : spanishName;
      }
      return spanishName;
    }
    if (version !== "isb" && version !== "lexicon") return baseName;
    return name;
  }, [version, isSpanish]);

  const spokenBookName = useCallback((name: string) => {
    const baseName = stripTransliteration(name);
    const isbFamily = version === "isb" || version === "lexicon" || version === "isb-es";
    if (isbFamily) {
      const transMatch = name.match(/\(([^)]+)\)\s*$/);
      if (transMatch) {
        const ordinalMatch = baseName.match(/^(\d+)\s/);
        return `${ordinalMatch ? ordinalMatch[1] + " " : ""}${transMatch[1].trim()}`;
      }
      // No transliteration (e.g. NT/Apocrypha): Spanish ISB speaks the Spanish name.
      if (version === "isb-es") return SPANISH_BOOK_NAMES[baseName] || baseName;
      return baseName;
    }
    if (isSpanish) {
      return SPANISH_BOOK_NAMES[baseName] || baseName;
    }
    return baseName;
  }, [version, isSpanish]);

  return (
    <VersionContext.Provider value={{ version, setVersion, label, displayBookName, spokenBookName, isSpanish, sacredNameStyle, setSacredNameStyle, customSacredNames, setCustomSacredNames }}>
      {children}
    </VersionContext.Provider>
  );
}

export { ENGLISH_VERSIONS, SPANISH_VERSIONS };

export function useVersion() {
  return useContext(VersionContext);
}
