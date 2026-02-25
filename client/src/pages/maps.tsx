import { useState } from "react";
import { ChevronDown, ChevronUp, BookOpen, MapPin, Search, Globe } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useLocation } from "wouter";
import { BIBLE_MAPS, type BibleMap } from "@/lib/maps-data";

const BOOK_NAME_TO_ID: Record<string, number> = {
  "Genesis": 1, "Exodus": 2, "Leviticus": 3, "Numbers": 4, "Deuteronomy": 5,
  "Joshua": 6, "Judges": 7, "Ruth": 8, "1 Samuel": 9, "2 Samuel": 10,
  "1 Kings": 11, "2 Kings": 12, "1 Chronicles": 13, "2 Chronicles": 14,
  "Ezra": 15, "Nehemiah": 16, "Esther": 17, "Job": 18, "Psalms": 19,
  "Proverbs": 20, "Ecclesiastes": 21, "Isaiah": 22, "Jeremiah": 23,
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
  "Solomon's Song": 66, "1 Esdras": 67, "2 Esdras": 68, "Tobit": 69,
  "Judith": 70, "Additions to Esther": 71, "Wisdom of Solomon": 72,
  "Sirach": 73, "Baruch": 74, "Prayer of Azariah": 75, "Susanna": 76,
  "Bel and the Dragon": 77, "Prayer of Manasseh": 78,
  "1 Maccabees": 79, "2 Maccabees": 80, "3 Maccabees": 81, "4 Maccabees": 82,
};

function parseScriptureRef(ref: string): { bookId: number; chapter: number; verse?: number } | null {
  const firstPart = ref.split(";")[0].trim();
  const match = firstPart.match(/^(\d?\s?[A-Za-z]+(?:\s[A-Za-z]+)?)\s+(\d+)(?::(\d+))?/);
  if (!match) return null;
  const bookName = match[1].trim();
  const chapter = parseInt(match[2], 10);
  const verse = match[3] ? parseInt(match[3], 10) : undefined;
  const bookId = BOOK_NAME_TO_ID[bookName];
  if (!bookId) return null;
  return { bookId, chapter, verse };
}

function ScriptureLink({ reference }: { reference: string }) {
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
      data-testid={`scripture-ref-${reference}`}
      onClick={parsed ? handleClick : undefined}
      className={cn(
        "inline-block text-xs font-sans bg-primary/5 border border-primary/15 rounded-md px-2 py-0.5 transition-colors",
        parsed
          ? "text-primary hover:underline hover:bg-primary/10 cursor-pointer"
          : "text-muted-foreground cursor-default"
      )}
    >
      {reference}
    </button>
  );
}

function LocationBadge({ location }: { location: string }) {
  const [, navigate] = useLocation();

  const handleClick = () => {
    const searchTerm = location.replace(/\s*\(.*?\)\s*/g, "").trim();
    sessionStorage.setItem("lumina_search_query", searchTerm);
    sessionStorage.setItem("lumina_search_tab", "verses");
    navigate("/search");
  };

  return (
    <button
      data-testid={`location-${location}`}
      onClick={handleClick}
      className="inline-flex items-center text-xs font-sans text-sky-700 dark:text-sky-400 bg-sky-500/10 border border-sky-500/25 rounded-full px-2.5 py-0.5 hover:bg-sky-500/20 hover:border-sky-500/40 cursor-pointer transition-colors"
    >
      {location}
    </button>
  );
}

function MapCard({ map, index }: { map: BibleMap; index: number }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      data-testid={`map-card-${index}`}
      className="bg-card border border-border/50 rounded-xl overflow-hidden border-l-4 border-l-sky-500 transition-all hover:shadow-md"
    >
      <button
        data-testid={`map-toggle-${index}`}
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left p-4 sm:p-5 flex items-start gap-3 sm:gap-4"
      >
        <div className="flex-shrink-0 mt-0.5">
          <div className="w-9 h-9 rounded-full bg-sky-500/15 flex items-center justify-center">
            <Globe className="w-4 h-4 text-sky-600 dark:text-sky-400" />
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h3 className="font-serif text-lg font-bold text-foreground leading-tight">
              {map.title}
            </h3>
          </div>
          <div className="flex items-center gap-3 text-xs font-sans text-muted-foreground flex-wrap">
            <span>{map.period}</span>
            <span className="text-border">|</span>
            <span>{map.scriptures.join(", ")}</span>
          </div>
        </div>

        <div className="flex-shrink-0 mt-1 text-muted-foreground">
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {expanded && (
        <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-0 space-y-4 animate-in fade-in slide-in-from-top-1 duration-200">
          {map.images && map.images.length > 0 && map.images.map((src, i) => (
            <div key={i} className="rounded-lg overflow-hidden border border-border/50">
              <img
                src={src}
                alt={`${map.title}${map.images!.length > 1 ? ` (${i + 1})` : ""}`}
                data-testid={`map-image-${map.id}-${i}`}
                className="w-full h-auto object-contain"
                loading="lazy"
              />
            </div>
          ))}

          <p className="font-sans text-sm text-foreground/80 leading-relaxed">
            {map.description}
          </p>

          {map.notes && (
            <p className="font-sans text-sm text-foreground/70 italic border-l-2 border-primary/30 pl-3">
              {map.notes}
            </p>
          )}

          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-xs font-sans font-semibold uppercase tracking-widest text-muted-foreground">
                Key Locations
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {map.keyLocations.map((loc) => (
                <LocationBadge key={loc} location={loc} />
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <BookOpen className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-xs font-sans font-semibold uppercase tracking-widest text-muted-foreground">
                Scriptures
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {map.scriptures.map((ref) => (
                <ScriptureLink key={ref} reference={ref} />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TimelineBar() {
  const eras = [
    { label: "Patriarchs", color: "bg-amber-500" },
    { label: "Exodus", color: "bg-orange-500" },
    { label: "Conquest", color: "bg-red-500" },
    { label: "Judges", color: "bg-rose-500" },
    { label: "United Kingdom", color: "bg-purple-500" },
    { label: "Divided Kingdom", color: "bg-indigo-500" },
    { label: "Exile & Empires", color: "bg-blue-500" },
    { label: "Return & NT", color: "bg-teal-500" },
  ];

  return (
    <div className="mb-8">
      <div className="flex rounded-full overflow-hidden h-2">
        {eras.map((era) => (
          <div key={era.label} className={cn("flex-1", era.color)} title={era.label} />
        ))}
      </div>
      <div className="flex justify-between mt-1.5 px-1">
        <span className="text-[9px] font-sans text-muted-foreground">c. 2300 BC</span>
        <span className="text-[9px] font-sans text-muted-foreground">c. 62 AD</span>
      </div>
    </div>
  );
}

export default function MapsPage() {
  const [filter, setFilter] = useState("");

  const filtered = BIBLE_MAPS.filter((m) => {
    if (!filter) return true;
    const q = filter.toLowerCase();
    return (
      m.title.toLowerCase().includes(q) ||
      m.period.toLowerCase().includes(q) ||
      m.description.toLowerCase().includes(q) ||
      m.keyLocations.some((l) => l.toLowerCase().includes(q)) ||
      m.scriptures.some((s) => s.toLowerCase().includes(q))
    );
  });

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-4 py-6 sm:py-10 pb-24">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-sky-500/10 mb-4">
            <Globe className="w-7 h-7 text-sky-600 dark:text-sky-400" />
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-foreground mb-2">
            Biblical Maps
          </h1>
          <p className="text-sm font-sans text-muted-foreground max-w-md mx-auto">
            {BIBLE_MAPS.length} maps in chronological order — tap to expand and see key locations, descriptions, and scripture references
          </p>
        </div>

        <TimelineBar />

        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              data-testid="input-map-search"
              placeholder="Search maps, locations, or scriptures..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="pl-9 font-sans"
            />
          </div>
        </div>

        <div className="space-y-3">
          {filtered.map((map, i) => (
            <MapCard key={map.id} map={map} index={i} />
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-12 text-muted-foreground font-sans">
              <Globe className="w-8 h-8 mx-auto mb-3 opacity-30" />
              <p>No maps match your search.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
