import { useState } from "react";
import { useStrongs, useSearchStrongs } from "@/hooks/use-reference";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Hash, BookText } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { parseDefinition } from "@/lib/strongs-utils";

function isStrongsNumber(val: string) {
  return /^[HhGg]\d+$/.test(val.trim());
}

function StrongsCard({ entry }: { entry: { strongsNumber: string; originalWord: string; definition: string } }) {
  const isHebrew = entry.strongsNumber.startsWith("H");
  const { gloss, kjv, derivation } = parseDefinition(entry.definition);

  return (
    <div className="bg-card border border-border/60 rounded-2xl p-6 md:p-8 shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex flex-col sm:flex-row sm:items-end gap-3 sm:gap-5 border-b border-border/50 pb-5 mb-5">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-3xl font-sans font-bold text-primary tracking-tight">
            {entry.strongsNumber}
          </span>
          <Badge
            variant="outline"
            className={cn(
              "text-xs font-sans font-medium",
              isHebrew
                ? "border-amber-600/40 text-amber-700 dark:text-amber-400"
                : "border-blue-600/40 text-blue-700 dark:text-blue-400"
            )}
          >
            {isHebrew ? "Hebrew" : "Greek"}
          </Badge>
        </div>
        <span className="text-2xl font-serif text-foreground italic">
          {entry.originalWord}
        </span>
      </div>

      <div className="space-y-4">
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
        {gloss && (
          <div>
            <p className="text-xs font-sans font-semibold uppercase tracking-widest text-muted-foreground mb-1">
              Meaning
            </p>
            <p className="font-sans text-sm text-foreground/90 leading-relaxed">
              {gloss}
            </p>
          </div>
        )}
        {derivation && (
          <div>
            <p className="text-xs font-sans font-semibold uppercase tracking-widest text-muted-foreground mb-1">
              Derivation
            </p>
            <p className="font-sans text-sm text-muted-foreground leading-relaxed">
              {derivation}
            </p>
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
        <StrongsCard key={entry.strongsNumber} entry={entry} />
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
