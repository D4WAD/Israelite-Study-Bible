import { useState } from "react";
import { ChevronDown, ChevronUp, BookOpen, Crown, Scroll, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useLocation } from "wouter";
import { PROPHETS, type Prophet } from "@/lib/prophets-data";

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

function CategoryBadge({ category }: { category: Prophet["category"] }) {
  const styles: Record<Prophet["category"], string> = {
    "Major": "bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 border-indigo-500/30",
    "Minor": "bg-teal-500/15 text-teal-700 dark:text-teal-400 border-teal-500/30",
    "Pre-Exilic": "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
    "Non-Writing": "bg-slate-500/15 text-slate-700 dark:text-slate-400 border-slate-500/30",
  };

  return (
    <Badge variant="outline" className={cn("text-[10px] font-sans font-bold uppercase tracking-wider", styles[category])}>
      {category}
    </Badge>
  );
}

function ProphetCard({ prophet, index }: { prophet: Prophet; index: number }) {
  const [expanded, setExpanded] = useState(false);

  const categoryColors: Record<Prophet["category"], string> = {
    "Major": "border-l-indigo-500",
    "Minor": "border-l-teal-500",
    "Pre-Exilic": "border-l-amber-500",
    "Non-Writing": "border-l-slate-500",
  };

  return (
    <div
      data-testid={`prophet-card-${index}`}
      className={cn(
        "bg-card border border-border/50 rounded-xl overflow-hidden border-l-4 transition-all hover:shadow-md",
        categoryColors[prophet.category]
      )}
    >
      <button
        data-testid={`prophet-toggle-${index}`}
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left p-4 sm:p-5 flex items-start gap-3 sm:gap-4"
      >
        <div className="flex-shrink-0 mt-0.5">
          <div className={cn(
            "w-9 h-9 rounded-full flex items-center justify-center",
            prophet.category === "Major" ? "bg-indigo-500/15" :
            prophet.category === "Minor" ? "bg-teal-500/15" :
            prophet.category === "Pre-Exilic" ? "bg-amber-500/15" : "bg-slate-500/15"
          )}>
            <Scroll className={cn(
              "w-4 h-4",
              prophet.category === "Major" ? "text-indigo-600 dark:text-indigo-400" :
              prophet.category === "Minor" ? "text-teal-600 dark:text-teal-400" :
              prophet.category === "Pre-Exilic" ? "text-amber-600 dark:text-amber-400" : "text-slate-600 dark:text-slate-400"
            )} />
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h3 className="font-serif text-lg font-bold text-foreground leading-tight">
              {prophet.name}
            </h3>
            <CategoryBadge category={prophet.category} />
          </div>
          <div className="flex items-center gap-3 text-xs font-sans text-muted-foreground flex-wrap">
            <span>{prophet.yearsActive}</span>
          </div>
        </div>

        <div className="flex-shrink-0 mt-1 text-muted-foreground">
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {expanded && (
        <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-0 space-y-4 animate-in fade-in slide-in-from-top-1 duration-200">
          {prophet.notes && (
            <p className="font-sans text-sm text-foreground/80 italic border-l-2 border-primary/30 pl-3">
              {prophet.notes}
            </p>
          )}

          {prophet.kings.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <Crown className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-xs font-sans font-semibold uppercase tracking-widest text-muted-foreground">
                  Kings During Lifetime
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {prophet.kings.map((king) => (
                  <Badge
                    key={king}
                    variant="outline"
                    className="text-xs font-sans text-amber-700 dark:text-amber-400 bg-amber-500/10 border-amber-500/25"
                  >
                    {king}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <BookOpen className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-xs font-sans font-semibold uppercase tracking-widest text-muted-foreground">
                Scriptures
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {prophet.scriptures.map((ref) => (
                <ScriptureLink key={ref} reference={ref} />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ProphetsPage() {
  const [filter, setFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const categories = ["all", "Major", "Minor", "Non-Writing"] as const;

  const filtered = PROPHETS.filter((p) => {
    const matchesSearch = !filter ||
      p.name.toLowerCase().includes(filter.toLowerCase()) ||
      p.kings.some((k) => k.toLowerCase().includes(filter.toLowerCase()));
    const matchesCategory = categoryFilter === "all" || p.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-4 py-6 sm:py-10 pb-24">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-indigo-500/10 mb-4">
            <Scroll className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-foreground mb-2">
            Prophets of Scripture
          </h1>
          <p className="text-sm font-sans text-muted-foreground max-w-md mx-auto">
            {PROPHETS.length} prophets — tap to expand and see kings, years of ministry, and scripture references
          </p>
        </div>

        <div className="space-y-3 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              data-testid="input-prophet-search"
              placeholder="Search prophets or kings..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="pl-9 font-sans"
            />
          </div>

          <div className="flex gap-2 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat}
                data-testid={`filter-category-${cat}`}
                onClick={() => setCategoryFilter(cat)}
                className={cn(
                  "text-xs font-sans font-medium px-3 py-1.5 rounded-full border transition-colors",
                  categoryFilter === cat
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card text-muted-foreground border-border hover:bg-accent"
                )}
              >
                {cat === "all" ? "All" : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filtered.map((prophet, i) => (
            <ProphetCard key={prophet.name} prophet={prophet} index={i} />
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-12 text-muted-foreground font-sans">
              <Scroll className="w-8 h-8 mx-auto mb-3 opacity-30" />
              <p>No prophets match your search.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
