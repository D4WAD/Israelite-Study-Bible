import { useState } from "react";
import { ChevronDown, ChevronUp, BookOpen, Scale, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useLocation } from "wouter";
import { LAWS, type Law, type LawCategory } from "@/lib/laws-data";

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
  "Solomon's Song": 66,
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

const CATEGORY_STYLES: Record<LawCategory, { label: string; class: string }> = {
  moral: { label: "Moral", class: "bg-violet-500/15 text-violet-700 dark:text-violet-400 border-violet-500/30" },
  ceremonial: { label: "Ceremonial", class: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30" },
  civil: { label: "Civil", class: "bg-sky-500/15 text-sky-700 dark:text-sky-400 border-sky-500/30" },
  dietary: { label: "Dietary", class: "bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30" },
  purity: { label: "Purity", class: "bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30" },
  agricultural: { label: "Agricultural", class: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30" },
  social: { label: "Social", class: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 border-indigo-500/30" },
  judicial: { label: "Judicial", class: "bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-500/30" },
};

function CategoryBadge({ category }: { category: LawCategory }) {
  const style = CATEGORY_STYLES[category];
  return (
    <Badge variant="outline" className={cn("text-[10px] font-sans font-semibold uppercase tracking-wider border px-1.5 py-0", style.class)} data-testid={`badge-category-${category}`}>
      {style.label}
    </Badge>
  );
}

function LawCard({ law, isExpanded, onToggle }: { law: Law; isExpanded: boolean; onToggle: () => void }) {
  return (
    <div
      className={cn(
        "rounded-xl border transition-all duration-200",
        isExpanded
          ? "border-primary/30 bg-card shadow-md"
          : "border-border/50 bg-card/60 hover:border-primary/20 hover:bg-card/80"
      )}
      data-testid={`law-card-${law.id}`}
    >
      <button
        onClick={onToggle}
        className="w-full text-left px-4 py-3 flex items-start gap-3"
        data-testid={`button-toggle-law-${law.id}`}
      >
        <Scale className={cn("w-4 h-4 mt-0.5 shrink-0 transition-colors", isExpanded ? "text-primary" : "text-muted-foreground")} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className={cn("font-serif text-base font-semibold", isExpanded ? "text-primary" : "text-foreground")}>
              {law.title}
            </h3>
            <CategoryBadge category={law.category} />
          </div>
        </div>
        {isExpanded ? (
          <ChevronUp className="w-4 h-4 text-primary mt-1 shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-muted-foreground mt-1 shrink-0" />
        )}
      </button>

      {isExpanded && (
        <div className="px-4 pb-4 space-y-3 border-t border-border/30 pt-3 ml-7">
          <p className="font-serif text-sm text-foreground/85 leading-relaxed italic">
            {law.summary}
          </p>

          <div>
            <div className="flex items-center gap-1.5 mb-1.5">
              <BookOpen className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-[10px] font-sans font-semibold uppercase tracking-widest text-muted-foreground">
                Scripture References
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {law.scriptures.map((ref) => (
                <ScriptureLink key={ref} reference={ref} />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const ALL_CATEGORIES: LawCategory[] = ["moral", "ceremonial", "civil", "dietary", "purity", "agricultural", "social", "judicial"];

export default function LawsPage() {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<LawCategory | "all">("all");

  const filtered = LAWS.filter((law) => {
    const matchesCategory = selectedCategory === "all" || law.category === selectedCategory;
    const q = searchQuery.toLowerCase();
    const matchesSearch = !q ||
      law.title.toLowerCase().includes(q) ||
      law.summary.toLowerCase().includes(q) ||
      law.scriptures.some(s => s.toLowerCase().includes(q));
    return matchesCategory && matchesSearch;
  });

  const categoryCounts = ALL_CATEGORIES.map(cat => ({
    category: cat,
    count: LAWS.filter(l => l.category === cat).length,
  }));

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 sm:py-8 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-foreground" data-testid="text-page-title">
          Laws of Moses
        </h1>
        <p className="font-serif text-base text-muted-foreground italic max-w-lg mx-auto">
          "Think not that I am come to destroy the law, or the prophets: I am not come to destroy, but to fulfil."
        </p>
        <p className="text-xs font-sans text-primary font-medium">— Matthew 5:17</p>
        <div className="flex items-center justify-center gap-2 pt-1">
          <Badge variant="outline" className="text-xs font-sans">
            {LAWS.length} Laws
          </Badge>
          <Badge variant="outline" className="text-xs font-sans">
            {ALL_CATEGORIES.length} Categories
          </Badge>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search laws, scriptures..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 font-sans bg-card/60 border-border/50"
          data-testid="input-search-laws"
        />
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button
          onClick={() => setSelectedCategory("all")}
          data-testid="filter-all"
          className={cn(
            "text-xs font-sans font-medium px-3 py-1.5 rounded-full border transition-colors",
            selectedCategory === "all"
              ? "bg-primary text-primary-foreground border-primary"
              : "bg-card/60 text-muted-foreground border-border/50 hover:border-primary/30"
          )}
        >
          All ({LAWS.length})
        </button>
        {categoryCounts.map(({ category, count }) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            data-testid={`filter-${category}`}
            className={cn(
              "text-xs font-sans font-medium px-3 py-1.5 rounded-full border transition-colors",
              selectedCategory === category
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card/60 text-muted-foreground border-border/50 hover:border-primary/30"
            )}
          >
            {CATEGORY_STYLES[category].label} ({count})
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="text-center py-12">
            <Scale className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground font-sans text-sm">No laws found matching your search</p>
          </div>
        ) : (
          filtered.map((law) => (
            <LawCard
              key={law.id}
              law={law}
              isExpanded={expandedId === law.id}
              onToggle={() => setExpandedId(expandedId === law.id ? null : law.id)}
            />
          ))
        )}
      </div>

      <div className="h-8" />
    </div>
  );
}
