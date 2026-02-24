import { useState } from "react";
import { useStrongs, useSearchStrongs, useVerseSearch } from "@/hooks/use-reference";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Hash, BookText, BookOpen, ChevronDown, ChevronUp } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { parseDefinition, getLanguage, LANG_STYLES } from "@/lib/strongs-utils";
import { transliterate } from "@/lib/transliterate";
import { useLocation } from "wouter";

function isStrongsNumber(val: string) {
  return /^[HhGg]\d+$/.test(val.trim());
}

function primaryKjvWord(kjv: string | null): string {
  if (!kjv) return "";
  const cleaned = kjv.replace(/\([^)]*\)/g, "").trim();
  const firstSeg = cleaned.split(/[,;.]/)[0].trim();
  const word = firstSeg.split(/\s+/).find((w) => w.length > 2 && /^[a-zA-Z]+$/.test(w));
  return word || "";
}

function highlightWord(text: string, word: string) {
  if (!word || word.length < 2) return <span>{text}</span>;
  const regex = new RegExp(`(${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
  const parts = text.split(regex);
  return (
    <>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <mark key={i} className="bg-primary/20 text-foreground rounded px-0.5 font-medium not-italic">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

function VerseList({ searchWord, limit = 8 }: { searchWord: string; limit?: number }) {
  const [expanded, setExpanded] = useState(false);
  const [, navigate] = useLocation();
  const { data: verses, isLoading } = useVerseSearch(searchWord, searchWord.length > 1);

  if (!searchWord || searchWord.length < 2) return null;
  if (isLoading) {
    return (
      <div className="space-y-2 animate-pulse pt-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="rounded-lg bg-card/60 border border-border/40 p-3 space-y-1">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-3 w-full" />
          </div>
        ))}
      </div>
    );
  }
  if (!verses || verses.length === 0) return null;

  const shown = expanded ? verses : verses.slice(0, limit);

  return (
    <div className="pt-2">
      <p className="text-xs font-sans font-semibold uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-1.5">
        <BookOpen className="w-3.5 h-3.5" />
        Bible Verses — &ldquo;{searchWord}&rdquo; ({verses.length})
      </p>
      <div className="space-y-2">
        {shown.map(({ verse, book }) => (
          <button
            key={verse.id}
            data-testid={`verse-result-${verse.id}`}
            onClick={() => navigate(`/read?book=${verse.bookId}&chapter=${verse.chapter}`)}
            className="w-full text-left rounded-lg bg-background border border-border/50 hover:border-primary/40 hover:bg-primary/5 transition-colors px-3 py-2.5 group"
          >
            <span className="block text-xs font-sans font-semibold text-primary mb-0.5 group-hover:underline">
              {book.name} {verse.chapter}:{verse.verse}
            </span>
            <span className="font-serif text-sm text-foreground/85 leading-snug italic">
              {highlightWord(
                verse.text.replace(/^#\s*/, "").replace(/\[([^\]]+)\]/g, "$1"),
                searchWord
              )}
            </span>
          </button>
        ))}
      </div>
      {verses.length > limit && (
        <button
          onClick={() => setExpanded((v) => !v)}
          className="mt-2 text-xs font-sans text-primary hover:underline flex items-center gap-1"
        >
          {expanded ? (
            <><ChevronUp className="w-3 h-3" /> Show fewer</>
          ) : (
            <><ChevronDown className="w-3 h-3" /> Show all {verses.length} verses</>
          )}
        </button>
      )}
    </div>
  );
}

function StrongsCard({ entry, searchWord }: {
  entry: {
    strongsNumber: string;
    originalWord: string;
    definition: string;
    gloss?: string | null;
    partOfSpeech?: string | null;
    pronunciation?: string | null;
    etymology?: string | null;
  };
  searchWord?: string;
}) {
  const lang = getLanguage(entry.strongsNumber, entry.definition);
  const style = LANG_STYLES[lang];
  const { kjv, derivation } = parseDefinition(entry.definition);
  const primaryGloss = entry.gloss || parseDefinition(entry.definition).gloss;
  const verseWord = searchWord || primaryKjvWord(kjv);
  const translit = transliterate(entry.originalWord, entry.strongsNumber);
  const isRTL = lang === "Hebrew" || lang === "Aramaic";
  const isHebrew = lang === "Hebrew" || lang === "Aramaic";
  const lexiconSource = isHebrew
    ? "Gesenius' Hebrew-Chaldee Lexicon"
    : "Strong's Greek Dictionary";

  return (
    <div className="bg-card border border-border/60 rounded-2xl shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-300 overflow-hidden">
      {/* Original-language word hero block */}
      <div className={cn("flex flex-col items-center justify-center py-8 px-6 border-b border-border/50", style.heroBg)}>
        <span
          className="font-serif text-foreground leading-none text-center"
          style={{ fontSize: "clamp(3rem, 8vw, 5rem)", lineHeight: 1.1 }}
          dir={isRTL ? "rtl" : "ltr"}
        >
          {entry.originalWord}
        </span>
        {translit && (
          <span className="font-sans text-lg text-primary italic mt-2">
            {translit}
          </span>
        )}
        {entry.pronunciation && (
          <span className="font-sans text-sm text-foreground/50 mt-0.5">
            /{entry.pronunciation}/
          </span>
        )}
        <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
          <span className="text-xl font-sans font-bold text-foreground/70 tracking-tight">
            {entry.strongsNumber}
          </span>
          <Badge variant="outline" className={cn("text-xs font-sans font-medium", style.badge)}>
            {style.label}
          </Badge>
          {entry.partOfSpeech && (
            <Badge variant="outline" className="text-xs font-sans text-muted-foreground border-border/60">
              {entry.partOfSpeech}
            </Badge>
          )}
        </div>
      </div>

      {/* Definition body */}
      <div className="p-6 md:p-8 space-y-4">
        {kjv && (
          <div className="rounded-lg bg-primary/10 border border-primary/20 px-4 py-3">
            <p className="text-xs font-sans font-semibold uppercase tracking-widest text-primary/70 mb-1">
              English (KJV)
            </p>
            <p className="font-sans text-base font-medium text-foreground">
              {kjv}
            </p>
          </div>
        )}
        {primaryGloss && (
          <div>
            <p className="text-xs font-sans font-semibold uppercase tracking-widest text-muted-foreground mb-1">
              Definition
            </p>
            <p className="font-sans text-sm text-foreground/90 leading-relaxed">
              {primaryGloss}
            </p>
          </div>
        )}
        {(entry.etymology || derivation) && (
          <div>
            <p className="text-xs font-sans font-semibold uppercase tracking-widest text-muted-foreground mb-1">
              Etymology
            </p>
            <p className="font-sans text-sm text-muted-foreground leading-relaxed">
              {entry.etymology || derivation}
            </p>
          </div>
        )}

        <div className="flex items-center gap-1.5 pt-1">
          <span className="text-[10px] font-sans text-muted-foreground/50 italic">
            Source: {lexiconSource}
          </span>
        </div>

        {verseWord && (
          <div className="border-t border-border/40 pt-4">
            <VerseList searchWord={verseWord} />
          </div>
        )}
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      {[1, 2, 3].map((i) => (
        <div key={i} className="bg-card border border-border/60 rounded-2xl p-6 space-y-4">
          <div className="flex items-end gap-4 border-b border-border/50 pb-4">
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-6 w-32" />
          </div>
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-[85%]" />
          <Skeleton className="h-4 w-[70%]" />
        </div>
      ))}
    </div>
  );
}

function NumberLookup({ query }: { query: string }) {
  const normalized = query.toUpperCase();
  const { data: entry, isLoading, isError } = useStrongs(normalized);

  if (isLoading) return <LoadingSkeleton />;
  if (isError || !entry) {
    return (
      <div className="bg-card/50 border border-border/50 rounded-2xl p-8 text-center">
        <p className="text-lg font-sans text-muted-foreground">
          No Strong's entry found for{" "}
          <strong className="text-foreground">{normalized}</strong>.
        </p>
      </div>
    );
  }
  return <StrongsCard entry={entry} />;
}

function WordSearch({ query }: { query: string }) {
  const { data: results, isLoading } = useSearchStrongs(query);

  if (isLoading) return <LoadingSkeleton />;
  if (!results || results.length === 0) {
    return (
      <div className="bg-card/50 border border-border/50 rounded-2xl p-8 text-center">
        <p className="text-lg font-sans text-muted-foreground">
          No Strong's entries found for{" "}
          <strong className="text-foreground">"{query}"</strong>.
        </p>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <p className="text-sm font-sans text-muted-foreground px-1">
        {results.length} {results.length === 1 ? "result" : "results"} for &ldquo;{query}&rdquo;
      </p>
      {results.map((entry) => (
        <StrongsCard key={entry.strongsNumber} entry={entry} searchWord={query} />
      ))}
    </div>
  );
}

export default function StrongsPage() {
  const searchParams = new URLSearchParams(window.location.search);
  const initialVal = searchParams.get("id") || searchParams.get("q") || "";

  const [inputVal, setInputVal] = useState(initialVal);
  const [committed, setCommitted] = useState(initialVal);

  const looksLikeNumber = isStrongsNumber(inputVal);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const val = inputVal.trim();
    if (!val) return;
    setCommitted(val);
    const param = isStrongsNumber(val)
      ? `id=${val.toUpperCase()}`
      : `q=${encodeURIComponent(val)}`;
    window.history.pushState({}, "", `/strongs?${param}`);
  };

  const hasQuery = committed.trim().length > 0;
  const searchIsNumber = hasQuery && isStrongsNumber(committed);

  return (
    <div className="flex flex-col min-h-full bg-background p-5 md:p-12 max-w-4xl mx-auto w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-foreground mb-2 flex items-center gap-3">
          <Hash className="w-8 h-8 text-primary" /> Strong&apos;s Concordance
        </h1>
        <p className="font-sans text-muted-foreground text-sm">
          Search by number (e.g.{" "}
          <span className="font-medium text-foreground">H7225</span>,{" "}
          <span className="font-medium text-foreground">G2316</span>) or by
          English word (e.g.{" "}
          <span className="font-medium text-foreground">love</span>,{" "}
          <span className="font-medium text-foreground">grace</span>).
        </p>
      </div>

      <form onSubmit={handleSearch} className="flex gap-3 mb-8">
        <div className="relative flex-1 max-w-md">
          <Input
            type="text"
            placeholder="H7225, G2316, love, grace…"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            data-testid="input-strongs-search"
            className="font-sans text-base py-5 pr-10 bg-card border-border/80 focus-visible:ring-primary shadow-sm"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">
            {looksLikeNumber ? (
              <Hash className="w-4 h-4" />
            ) : (
              <BookText className="w-4 h-4" />
            )}
          </div>
        </div>
        <Button
          type="submit"
          size="lg"
          className="py-5 px-6 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-md transition-all active:scale-95"
          data-testid="button-strongs-search"
        >
          <Search className="w-5 h-5 mr-2" /> Search
        </Button>
      </form>

      <div className="flex-1">
        {hasQuery ? (
          searchIsNumber ? (
            <NumberLookup query={committed} />
          ) : (
            <WordSearch query={committed} />
          )
        ) : (
          <div className="flex flex-col items-center justify-center gap-6 opacity-20 pointer-events-none py-24">
            <Hash className="w-28 h-28 text-muted" />
          </div>
        )}
      </div>
    </div>
  );
}
