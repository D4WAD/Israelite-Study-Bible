import { useLocation } from "wouter";
import { cn } from "@/lib/utils";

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

export function parseScriptureRef(ref: string): { bookId: number; chapter: number; verse?: number } | null {
  const firstPart = ref.split(";")[0].trim();
  const match = firstPart.match(/^(\d?\s?[A-Za-z]+(?:\s[A-Za-z]+)?(?:\s[A-Za-z]+)?)\s+(\d+)(?::(\d+))?/);
  if (!match) return null;
  const bookName = match[1].trim();
  const chapter = parseInt(match[2], 10);
  const verse = match[3] ? parseInt(match[3], 10) : undefined;
  const bookId = BOOK_NAME_TO_ID[bookName];
  if (!bookId) return null;
  return { bookId, chapter, verse };
}

export function ScriptureLink({ reference, className }: { reference: string; className?: string }) {
  const [, navigate] = useLocation();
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
      {reference}
    </button>
  );
}
