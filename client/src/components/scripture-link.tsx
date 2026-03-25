import { useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";

const BOOK_NAME_TO_ID: Record<string, number> = {
  "Genesis": 1, "Exodus": 2, "Leviticus": 3, "Numbers": 4, "Deuteronomy": 5,
  "Joshua": 6, "Judges": 7, "Ruth": 8, "1 Samuel": 9, "2 Samuel": 10,
  "1 Kings": 11, "2 Kings": 12, "1 Chronicles": 13, "2 Chronicles": 14,
  "Ezra": 15, "Nehemiah": 16, "Esther": 17, "Job": 18, "Psalms": 19,
  "Psalm": 19, "Proverbs": 20, "Ecclesiastes": 21, "Isaiah": 22, "Jeremiah": 23,
  "Lamentations": 24, "Ezekiel": 25, "Daniel": 26, "Hosea": 27,
  "Joel": 28, "Amos": 29, "Obadiah": 30, "Jonah": 31, "Micah": 32,
  "Nahum": 33, "Habakkuk": 34, "Zephaniah": 35, "Haggai": 36,
  "Zechariah": 37, "Malachi": 38, "Matthew": 39, "Mark": 40,
  "Luke": 41, "John": 42, "Acts": 43, "Romans": 44,
  "1 Corinthians": 45, "2 Corinthians": 46, "Galatians": 47,
  "Ephesians": 48, "Philippians": 49, "Colossians": 50,
  "1 Thessalonians": 51, "2 Thessalonians": 52, "1 Timothy": 53,
  "2 Timothy": 54, "Titus": 55, "Philemon": 56, "Hebrews": 57,
  "James": 58, "1 Peter": 59, "2 Peter": 60, "1 John": 61,
  "2 John": 62, "3 John": 63, "Jude": 64, "Revelation": 65,
  "Solomon's Song": 66, "Song of Solomon": 66,
  "1 Esdras": 67, "2 Esdras": 68, "Tobit": 69,
  "Judith": 70, "Additions to Esther": 71, "Wisdom of Solomon": 72,
  "Sirach": 73, "Baruch": 74, "Prayer of Azariah": 75, "Susanna": 76,
  "Bel and the Dragon": 77, "Prayer of Manasseh": 78,
  "1 Maccabees": 79, "2 Maccabees": 80, "3 Maccabees": 81, "4 Maccabees": 82,
};

const ABBREV_TO_BOOK: Record<string, string> = {
  "gen": "Genesis", "ge": "Genesis", "gn": "Genesis",
  "exo": "Exodus", "exod": "Exodus", "ex": "Exodus",
  "lev": "Leviticus", "le": "Leviticus", "lv": "Leviticus",
  "num": "Numbers", "nu": "Numbers", "nm": "Numbers", "nb": "Numbers",
  "deut": "Deuteronomy", "de": "Deuteronomy", "dt": "Deuteronomy",
  "josh": "Joshua", "jos": "Joshua",
  "judg": "Judges", "jdg": "Judges", "jg": "Judges",
  "ru": "Ruth", "rth": "Ruth",
  "1 sam": "1 Samuel", "1sam": "1 Samuel", "1sa": "1 Samuel",
  "2 sam": "2 Samuel", "2sam": "2 Samuel", "2sa": "2 Samuel",
  "1 kgs": "1 Kings", "1kgs": "1 Kings", "1ki": "1 Kings", "1 ki": "1 Kings",
  "2 kgs": "2 Kings", "2kgs": "2 Kings", "2ki": "2 Kings", "2 ki": "2 Kings",
  "1 chr": "1 Chronicles", "1chr": "1 Chronicles", "1ch": "1 Chronicles", "1 ch": "1 Chronicles",
  "2 chr": "2 Chronicles", "2chr": "2 Chronicles", "2ch": "2 Chronicles", "2 ch": "2 Chronicles",
  "ezr": "Ezra",
  "neh": "Nehemiah", "ne": "Nehemiah",
  "est": "Esther", "esth": "Esther",
  "jb": "Job",
  "ps": "Psalms", "psa": "Psalms", "psalm": "Psalms", "pss": "Psalms",
  "prov": "Proverbs", "pro": "Proverbs", "pr": "Proverbs",
  "ecc": "Ecclesiastes", "eccl": "Ecclesiastes", "eccles": "Ecclesiastes",
  "song": "Solomon's Song", "sos": "Solomon's Song", "sol": "Solomon's Song", "ss": "Solomon's Song",
  "isa": "Isaiah", "is": "Isaiah",
  "jer": "Jeremiah", "je": "Jeremiah",
  "lam": "Lamentations", "la": "Lamentations",
  "eze": "Ezekiel", "ezek": "Ezekiel", "ezk": "Ezekiel",
  "dan": "Daniel", "da": "Daniel", "dn": "Daniel",
  "hos": "Hosea", "ho": "Hosea",
  "joe": "Joel", "jl": "Joel",
  "am": "Amos",
  "oba": "Obadiah", "ob": "Obadiah", "obad": "Obadiah",
  "jon": "Jonah", "jnh": "Jonah",
  "mic": "Micah", "mi": "Micah",
  "nah": "Nahum", "na": "Nahum",
  "hab": "Habakkuk",
  "zeph": "Zephaniah", "zep": "Zephaniah",
  "hag": "Haggai", "hg": "Haggai",
  "zech": "Zechariah", "zec": "Zechariah",
  "mal": "Malachi", "ml": "Malachi",
  "matt": "Matthew", "mat": "Matthew", "mt": "Matthew",
  "mrk": "Mark", "mk": "Mark", "mar": "Mark",
  "luk": "Luke", "lk": "Luke",
  "joh": "John", "jn": "John",
  "act": "Acts", "ac": "Acts",
  "rom": "Romans", "ro": "Romans", "rm": "Romans",
  "1 cor": "1 Corinthians", "1cor": "1 Corinthians", "1co": "1 Corinthians",
  "2 cor": "2 Corinthians", "2cor": "2 Corinthians", "2co": "2 Corinthians",
  "gal": "Galatians", "ga": "Galatians",
  "eph": "Ephesians", "ep": "Ephesians",
  "phil": "Philippians", "php": "Philippians", "pp": "Philippians",
  "col": "Colossians", "co": "Colossians",
  "1 thess": "1 Thessalonians", "1thess": "1 Thessalonians", "1th": "1 Thessalonians", "1 th": "1 Thessalonians",
  "2 thess": "2 Thessalonians", "2thess": "2 Thessalonians", "2th": "2 Thessalonians", "2 th": "2 Thessalonians",
  "1 tim": "1 Timothy", "1tim": "1 Timothy", "1ti": "1 Timothy", "1 ti": "1 Timothy",
  "2 tim": "2 Timothy", "2tim": "2 Timothy", "2ti": "2 Timothy", "2 ti": "2 Timothy",
  "tit": "Titus", "ti": "Titus",
  "phm": "Philemon", "phlm": "Philemon",
  "heb": "Hebrews",
  "jas": "James", "jm": "James",
  "1 pet": "1 Peter", "1pet": "1 Peter", "1pe": "1 Peter", "1pt": "1 Peter", "1 pe": "1 Peter",
  "2 pet": "2 Peter", "2pet": "2 Peter", "2pe": "2 Peter", "2pt": "2 Peter", "2 pe": "2 Peter",
  "1 jn": "1 John", "1jn": "1 John", "1jo": "1 John", "1 jo": "1 John",
  "2 jn": "2 John", "2jn": "2 John", "2jo": "2 John", "2 jo": "2 John",
  "3 jn": "3 John", "3jn": "3 John", "3jo": "3 John", "3 jo": "3 John",
  "jud": "Jude", "jde": "Jude",
  "rev": "Revelation", "re": "Revelation",
  "1 esd": "1 Esdras", "1esd": "1 Esdras",
  "2 esd": "2 Esdras", "2esd": "2 Esdras",
  "tob": "Tobit",
  "jdt": "Judith", "jdth": "Judith",
  "wis": "Wisdom of Solomon", "wisd": "Wisdom of Solomon", "wisdom": "Wisdom of Solomon",
  "sir": "Sirach", "ecclus": "Sirach",
  "bar": "Baruch",
  "1 macc": "1 Maccabees", "1macc": "1 Maccabees", "1mac": "1 Maccabees", "1 mac": "1 Maccabees",
  "2 macc": "2 Maccabees", "2macc": "2 Maccabees", "2mac": "2 Maccabees", "2 mac": "2 Maccabees",
  "3 macc": "3 Maccabees", "3macc": "3 Maccabees", "3mac": "3 Maccabees", "3 mac": "3 Maccabees",
  "4 macc": "4 Maccabees", "4macc": "4 Maccabees", "4mac": "4 Maccabees", "4 mac": "4 Maccabees",
};

const ENGLISH_TO_SPANISH_BOOKS: Record<string, string> = {
  "Genesis": "Génesis", "Exodus": "Éxodo", "Leviticus": "Levítico", "Numbers": "Números", "Deuteronomy": "Deuteronomio",
  "Joshua": "Josué", "Judges": "Jueces", "Ruth": "Rut", "1 Samuel": "1 Samuel", "2 Samuel": "2 Samuel",
  "1 Kings": "1 Reyes", "2 Kings": "2 Reyes", "1 Chronicles": "1 Crónicas", "2 Chronicles": "2 Crónicas",
  "Ezra": "Esdras", "Nehemiah": "Nehemías", "Esther": "Ester", "Job": "Job", "Psalms": "Salmos",
  "Psalm": "Salmo", "Proverbs": "Proverbios", "Ecclesiastes": "Eclesiastés", "Isaiah": "Isaías", "Jeremiah": "Jeremías",
  "Lamentations": "Lamentaciones", "Ezekiel": "Ezequiel", "Daniel": "Daniel", "Hosea": "Oseas",
  "Joel": "Joel", "Amos": "Amós", "Obadiah": "Abdías", "Jonah": "Jonás", "Micah": "Miqueas",
  "Nahum": "Nahúm", "Habakkuk": "Habacuc", "Zephaniah": "Sofonías", "Haggai": "Hageo",
  "Zechariah": "Zacarías", "Malachi": "Malaquías", "Matthew": "Mateo", "Mark": "Marcos",
  "Luke": "Lucas", "John": "Juan", "Acts": "Hechos", "Romans": "Romanos",
  "1 Corinthians": "1 Corintios", "2 Corinthians": "2 Corintios", "Galatians": "Gálatas",
  "Ephesians": "Efesios", "Philippians": "Filipenses", "Colossians": "Colosenses",
  "1 Thessalonians": "1 Tesalonicenses", "2 Thessalonians": "2 Tesalonicenses", "1 Timothy": "1 Timoteo",
  "2 Timothy": "2 Timoteo", "Titus": "Tito", "Philemon": "Filemón", "Hebrews": "Hebreos",
  "James": "Santiago", "1 Peter": "1 Pedro", "2 Peter": "2 Pedro", "1 John": "1 Juan",
  "2 John": "2 Juan", "3 John": "3 Juan", "Jude": "Judas", "Revelation": "Apocalipsis",
  "Solomon's Song": "Cantar de Salomón", "Song of Solomon": "Cantar de Salomón",
  "1 Esdras": "1 Esdras", "2 Esdras": "2 Esdras", "Tobit": "Tobías",
  "Judith": "Judit", "Additions to Esther": "Adiciones a Ester", "Wisdom of Solomon": "Sabiduría de Salomón",
  "Sirach": "Eclesiástico", "Baruch": "Baruc", "Prayer of Azariah": "Oración de Azarías", "Susanna": "Susana",
  "Bel and the Dragon": "Bel y el Dragón", "Prayer of Manasseh": "Oración de Manasés",
  "1 Maccabees": "1 Macabeos", "2 Maccabees": "2 Macabeos", "3 Maccabees": "3 Macabeos", "4 Maccabees": "4 Macabeos",
};

function translateReference(reference: string, language: string): string {
  if (language !== "es") return reference;
  return reference.replace(
    /(\d?\s?[A-Za-z]+(?:'s)?(?:\s(?:of\s)?[A-Za-z]+)*?)(\s+\d)/g,
    (_, bookName, rest) => {
      const trimmed = bookName.trim();
      return (ENGLISH_TO_SPANISH_BOOKS[trimmed] ?? trimmed) + rest;
    }
  );
}

function resolveBookName(raw: string): string | null {
  const trimmed = raw.trim().replace(/\.+$/, "");
  if (BOOK_NAME_TO_ID[trimmed]) return trimmed;
  const lower = trimmed.toLowerCase();
  for (const [name] of Object.entries(BOOK_NAME_TO_ID)) {
    if (name.toLowerCase() === lower) return name;
  }
  const resolved = ABBREV_TO_BOOK[lower];
  if (resolved) return resolved;
  for (const [name] of Object.entries(BOOK_NAME_TO_ID)) {
    if (name.toLowerCase().startsWith(lower) && lower.length >= 2) return name;
  }
  return null;
}

export function parseScriptureRef(ref: string): { bookId: number; chapter: number; verse?: number } | null {
  const firstPart = ref.split(";")[0].trim();
  const match = firstPart.match(/^(\d?\s?[A-Za-z]+\.?(?:\s[A-Za-z]+\.?)?(?:\s(?:of\s)?[A-Za-z]+\.?)?)\s+(\d+)(?:\s*[:\.]\s*(\d+))?/);
  if (!match) return null;
  const bookRaw = match[1].trim();
  const chapter = parseInt(match[2], 10);
  const verse = match[3] ? parseInt(match[3], 10) : undefined;
  const bookName = resolveBookName(bookRaw);
  if (!bookName) return null;
  const bookId = BOOK_NAME_TO_ID[bookName];
  if (!bookId) return null;
  return { bookId, chapter, verse };
}

export function ScriptureLink({ reference, className }: { reference: string; className?: string }) {
  const [, navigate] = useLocation();
  const { language } = useLanguage();
  const parsed = parseScriptureRef(reference);

  const handleClick = () => {
    if (parsed) {
      const params = new URLSearchParams();
      params.set("book", String(parsed.bookId));
      params.set("chapter", String(parsed.chapter));
      if (parsed.verse) params.set("verse", String(parsed.verse));
      navigate(`/?${params.toString()}`);
    }
  };

  const displayRef = translateReference(reference, language);

  return (
    <button
      data-testid={`scripture-ref-${reference.replace(/\s+/g, "-")}`}
      onClick={parsed ? handleClick : undefined}
      className={cn(
        "inline-block text-xs font-sans bg-primary/5 border border-primary/15 rounded-md px-2 py-0.5 transition-colors",
        parsed
          ? "text-primary hover:underline hover:bg-primary/10 cursor-pointer"
          : "text-muted-foreground cursor-default",
        className
      )}
    >
      {displayRef}
    </button>
  );
}

const SCRIPTURE_REF_REGEX = /(\d?\s?[A-Za-z]+\.?(?:\s[A-Za-z]+\.?)?(?:\s(?:of\s)?[A-Za-z]+\.?)?)\s+(\d+(?:\s*[:]\s*\d+(?:\s*[-–]\s*\d+)?(?:\s*,\s*\d+(?:\s*[-–]\s*\d+)?)*)?)/g;

type Segment = { type: "text"; value: string } | { type: "ref"; value: string; parsed: { bookId: number; chapter: number; verse?: number } };

export function splitScriptureReferences(text: string): Segment[] {
  const segments: Segment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  const regex = new RegExp(SCRIPTURE_REF_REGEX.source, "g");

  while ((match = regex.exec(text)) !== null) {
    const bookRaw = match[1].trim();
    const parsed = resolveBookName(bookRaw);
    if (!parsed) continue;

    const bookId = BOOK_NAME_TO_ID[parsed];
    if (!bookId) continue;

    const fullRef = match[0];
    const chapterVerseStr = match[2];
    const cvMatch = chapterVerseStr.match(/^(\d+)(?:\s*[:]\s*(\d+))?/);
    if (!cvMatch) continue;

    const chapter = parseInt(cvMatch[1], 10);
    const verse = cvMatch[2] ? parseInt(cvMatch[2], 10) : undefined;

    if (match.index > lastIndex) {
      segments.push({ type: "text", value: text.slice(lastIndex, match.index) });
    }
    segments.push({ type: "ref", value: fullRef, parsed: { bookId, chapter, verse } });
    lastIndex = match.index + fullRef.length;
  }

  if (lastIndex < text.length) {
    segments.push({ type: "text", value: text.slice(lastIndex) });
  }

  return segments;
}

export function ScriptureText({ text, className }: { text: string; className?: string }) {
  const [, navigate] = useLocation();
  const segments = splitScriptureReferences(text);

  if (segments.length === 1 && segments[0].type === "text") {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={className}>
      {segments.map((seg, i) => {
        if (seg.type === "text") {
          return <span key={i}>{seg.value}</span>;
        }
        return (
          <button
            key={i}
            data-testid={`scripture-inline-${seg.value.replace(/\s+/g, "-")}`}
            onClick={() => {
              const params = new URLSearchParams();
              params.set("book", String(seg.parsed.bookId));
              params.set("chapter", String(seg.parsed.chapter));
              if (seg.parsed.verse) params.set("verse", String(seg.parsed.verse));
              navigate(`/?${params.toString()}`);
            }}
            className="text-primary hover:underline underline-offset-2 cursor-pointer transition-colors font-inherit"
          >
            {seg.value}
          </button>
        );
      })}
    </span>
  );
}
