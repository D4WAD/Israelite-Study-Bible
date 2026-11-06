import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useSearchVerses } from "@/hooks/use-bible";
import { useVersion } from "@/lib/version-context";
import { useLanguage } from "@/lib/i18n";
import { useSearchStrongs, useSearchDictionary } from "@/hooks/use-reference";
import { Input } from "@/components/ui/input";
import { Search as SearchIcon, BookOpen, Hash, Library, Clock, X, Trash2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

const SEARCH_KEY = "lumina_search_query";
const TAB_KEY = "lumina_search_tab";
const HISTORY_KEY = "isb-search-history";
const MAX_HISTORY = 20;

function getHistory(): string[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveHistory(history: string[]) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}

export default function SearchPage() {
  const { displayBookName } = useVersion();
  const { t } = useLanguage();
  const [query, setQuery] = useState(() => sessionStorage.getItem(SEARCH_KEY) || "");
  const [debouncedQuery, setDebouncedQuery] = useState(() => sessionStorage.getItem(SEARCH_KEY) || "");
  const [activeTab, setActiveTab] = useState(() => sessionStorage.getItem(TAB_KEY) || "verses");
  const [history, setHistory] = useState<string[]>(getHistory);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(query);
      sessionStorage.setItem(SEARCH_KEY, query);
    }, 500);
    return () => clearTimeout(handler);
  }, [query]);

  useEffect(() => {
    sessionStorage.setItem(TAB_KEY, activeTab);
  }, [activeTab]);

  const addToHistory = useCallback((term: string) => {
    const trimmed = term.trim();
    if (trimmed.length < 3) return;
    setHistory(prev => {
      const filtered = prev.filter(h => h.toLowerCase() !== trimmed.toLowerCase());
      const updated = [trimmed, ...filtered].slice(0, MAX_HISTORY);
      saveHistory(updated);
      return updated;
    });
  }, []);

  useEffect(() => {
    if (debouncedQuery.trim().length >= 3) {
      addToHistory(debouncedQuery.trim());
    }
  }, [debouncedQuery, addToHistory]);

  const removeFromHistory = useCallback((term: string) => {
    setHistory(prev => {
      const updated = prev.filter(h => h !== term);
      saveHistory(updated);
      return updated;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    saveHistory([]);
  }, []);

  const {
    data: verseSearchData,
    isLoading: versesLoading,
    isFetchingNextPage: versesLoadingMore,
    hasNextPage: versesHaveMore,
    fetchNextPage: fetchMoreVerses,
  } = useSearchVerses(debouncedQuery);
  const {
    data: strongsResults,
    isLoading: strongsLoading,
    isError: strongsError,
  } = useSearchStrongs(debouncedQuery);
  const { data: dictionaryResults, isLoading: dictionaryLoading } = useSearchDictionary(debouncedQuery);
  const verseResults = useMemo(
    () => verseSearchData?.pages.flatMap((page) => page.results) ?? [],
    [verseSearchData],
  );
  const verseLoadMoreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const target = verseLoadMoreRef.current;
    if (
      !target ||
      activeTab !== "verses" ||
      !versesHaveMore ||
      versesLoadingMore
    ) {
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) fetchMoreVerses();
      },
      { rootMargin: "300px" },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [activeTab, versesHaveMore, versesLoadingMore, fetchMoreVerses, verseResults.length]);

  const showHistory = query.trim().length < 3 && history.length > 0;

  return (
    <div className="flex flex-col h-full bg-background p-6 md:p-10 max-w-5xl mx-auto w-full">
      <div className="mb-10 animate-in fade-in slide-in-from-top-4 duration-500">
        <h1 className="text-4xl font-serif font-bold text-foreground mb-4">{t.search.heading}</h1>
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <SearchIcon className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
          </div>
          <Input
            data-testid="input-search"
            type="text"
            className="pl-12 py-6 text-lg font-sans bg-card border-border/60 shadow-sm focus-visible:ring-primary/20 rounded-xl hover:border-border transition-colors"
            placeholder={t.search.fullPlaceholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button
              data-testid="button-clear-search"
              onClick={() => { setQuery(""); setDebouncedQuery(""); }}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {showHistory && (
        <div className="mb-8 animate-in fade-in duration-300" data-testid="search-history-section">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="w-4 h-4" />
              <h2 className="text-sm font-sans font-semibold uppercase tracking-wider">{t.search.recentSearches}</h2>
            </div>
            <Button
              data-testid="button-clear-history"
              variant="ghost"
              size="sm"
              onClick={clearHistory}
              className="text-xs text-muted-foreground hover:text-destructive gap-1.5 h-7"
            >
              <Trash2 className="w-3 h-3" />
              {t.search.clearHistory}
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {history.map((term) => (
              <div
                key={term}
                className="group/item flex items-center gap-1 pl-3 pr-1 py-1.5 rounded-full bg-card border border-border/50 hover:border-primary/30 hover:bg-primary/5 transition-colors cursor-pointer"
                data-testid={`history-item-${term.replace(/\s+/g, "-").toLowerCase()}`}
              >
                <button
                  data-testid={`button-history-${term.replace(/\s+/g, "-").toLowerCase()}`}
                  onClick={() => {
                    setQuery(term);
                    setDebouncedQuery(term);
                    sessionStorage.setItem(SEARCH_KEY, term);
                  }}
                  className="text-sm font-sans text-foreground"
                >
                  {term}
                </button>
                <button
                  data-testid={`button-remove-history-${term.replace(/\s+/g, "-").toLowerCase()}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFromHistory(term);
                  }}
                  className="p-0.5 rounded-full text-muted-foreground/50 hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover/item:opacity-100 transition-all"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {debouncedQuery.length > 2 && (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1">
          <TabsList className="grid w-full grid-cols-3 mb-8 bg-card border border-border/50 p-1 rounded-xl shadow-sm">
            <TabsTrigger value="verses" className="font-sans rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
              <BookOpen className="w-4 h-4 mr-2" /> {t.search.verses}
            </TabsTrigger>
            <TabsTrigger value="strongs" className="font-sans rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
              <Hash className="w-4 h-4 mr-2" /> {t.search.strongsTab}
            </TabsTrigger>
            <TabsTrigger value="dictionary" className="font-sans rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
              <Library className="w-4 h-4 mr-2" /> {t.search.dictionaryTab}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="verses" className="space-y-4 mt-0 outline-none">
            {versesLoading ? (
              <LoadingSkeletons />
            ) : verseResults.length === 0 ? (
              <EmptyState message={t.search.noVersesFound} />
            ) : (
              <div className="grid gap-4">
                {verseResults.map((result) => (
                  <Link key={result.verse.id} href={`/?book=${result.verse.bookId}&chapter=${result.verse.chapter}&verse=${result.verse.verse}`}>
                    <Card className="hover-elevate cursor-pointer bg-card border-border/50 transition-all">
                      <CardContent className="p-5">
                        <div className="text-sm font-sans font-semibold text-primary mb-2 tracking-wide">
                          {displayBookName(result.book.name)} {result.verse.chapter}:{result.verse.verse}
                        </div>
                        <p className="font-serif text-foreground leading-relaxed text-lg">
                          {result.verse.text}
                        </p>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
                <div
                  ref={verseLoadMoreRef}
                  data-testid="verse-search-load-more"
                  className="py-6 text-center text-sm font-sans text-muted-foreground"
                  aria-live="polite"
                >
                  {versesLoadingMore
                    ? "Loading more verses…"
                    : versesHaveMore
                      ? "Keep scrolling to load more matches…"
                      : "All matching verses are shown."}
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="strongs" className="space-y-4 mt-0 outline-none">
             {strongsLoading ? (
              <LoadingSkeletons />
            ) : strongsError ? (
              <EmptyState message={t.strongs.loadError} />
            ) : strongsResults?.length === 0 ? (
              <EmptyState message={t.search.noStrongsFound} />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {strongsResults?.map((result) => (
                  <Link href={`/strongs?id=${result.strongsNumber}`} key={result.id}>
                    <Card className="hover-elevate cursor-pointer h-full bg-card border-border/50 transition-all">
                      <CardContent className="p-5">
                        <div className="flex items-baseline gap-2 mb-3">
                          <span className="text-xl font-sans font-bold text-primary">{result.strongsNumber}</span>
                          <span className="font-serif text-lg text-foreground italic">{result.originalWord}</span>
                        </div>
                        <p className="font-sans text-muted-foreground line-clamp-3">
                          {result.definition}
                        </p>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="dictionary" className="space-y-4 mt-0 outline-none">
             {dictionaryLoading ? (
              <LoadingSkeletons />
            ) : dictionaryResults?.length === 0 ? (
              <EmptyState message={t.search.noDictionaryFound} />
            ) : (
              <div className="grid gap-4">
                {dictionaryResults?.map((result) => (
                  <Link href={`/dictionary?word=${encodeURIComponent(result.word)}`} key={result.id}>
                    <Card className="hover-elevate cursor-pointer bg-card border-border/50 transition-all">
                      <CardContent className="p-5 flex flex-col sm:flex-row gap-4 sm:items-center">
                        <div className="text-xl font-serif font-bold text-primary min-w-[150px]">
                          {result.word}
                        </div>
                        <p className="font-sans text-muted-foreground line-clamp-2 flex-1">
                          {result.definition}
                        </p>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}

function LoadingSkeletons() {
  return (
    <div className="space-y-4 animate-pulse">
      {[1, 2, 3].map((i) => (
        <Card key={i} className="border-border/50 shadow-none">
          <CardContent className="p-5 space-y-3">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-[80%]" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="py-20 text-center flex flex-col items-center">
      <SearchIcon className="w-12 h-12 text-muted mb-4" />
      <p className="font-sans text-lg text-muted-foreground">{message}</p>
    </div>
  );
}
