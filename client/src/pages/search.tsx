import { useState, useEffect, useCallback } from "react";
import { useSearchVerses } from "@/hooks/use-bible";
import { useSearchStrongs, useSearchDictionary } from "@/hooks/use-reference";
import { Input } from "@/components/ui/input";
import { Search as SearchIcon, BookOpen, Hash, Library } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useSearch } from "wouter";

function getSearchParams() {
  const params = new URLSearchParams(window.location.search);
  return {
    q: params.get("q") || "",
    tab: params.get("tab") || "verses",
  };
}

export default function SearchPage() {
  const searchString = useSearch();
  const initial = getSearchParams();
  const [query, setQuery] = useState(initial.q);
  const [debouncedQuery, setDebouncedQuery] = useState(initial.q);
  const [activeTab, setActiveTab] = useState(initial.tab);

  const updateUrl = useCallback((q: string, tab: string) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (tab && tab !== "verses") params.set("tab", tab);
    const newSearch = params.toString();
    const newUrl = `/search${newSearch ? `?${newSearch}` : ""}`;
    window.history.replaceState(null, "", newUrl);
  }, []);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(query);
      updateUrl(query, activeTab);
    }, 500);
    return () => clearTimeout(handler);
  }, [query]);

  useEffect(() => {
    updateUrl(debouncedQuery, activeTab);
  }, [activeTab]);

  const { data: verseResults, isLoading: versesLoading } = useSearchVerses(debouncedQuery);
  const { data: strongsResults, isLoading: strongsLoading } = useSearchStrongs(debouncedQuery);
  const { data: dictionaryResults, isLoading: dictionaryLoading } = useSearchDictionary(debouncedQuery);

  return (
    <div className="flex flex-col h-full bg-background p-6 md:p-10 max-w-5xl mx-auto w-full">
      <div className="mb-10 animate-in fade-in slide-in-from-top-4 duration-500">
        <h1 className="text-4xl font-serif font-bold text-foreground mb-4">Search the Scriptures</h1>
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <SearchIcon className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
          </div>
          <Input
            type="text"
            className="pl-12 py-6 text-lg font-sans bg-card border-border/60 shadow-sm focus-visible:ring-primary/20 rounded-xl hover:border-border transition-colors"
            placeholder="Search verses, Strong's numbers (e.g. H7225), or dictionary..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {debouncedQuery.length > 2 && (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1">
          <TabsList className="grid w-full grid-cols-3 mb-8 bg-card border border-border/50 p-1 rounded-xl shadow-sm">
            <TabsTrigger value="verses" className="font-sans rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
              <BookOpen className="w-4 h-4 mr-2" /> Verses
            </TabsTrigger>
            <TabsTrigger value="strongs" className="font-sans rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
              <Hash className="w-4 h-4 mr-2" /> Strong's
            </TabsTrigger>
            <TabsTrigger value="dictionary" className="font-sans rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
              <Library className="w-4 h-4 mr-2" /> Dictionary
            </TabsTrigger>
          </TabsList>

          <TabsContent value="verses" className="space-y-4 mt-0 outline-none">
            {versesLoading ? (
              <LoadingSkeletons />
            ) : verseResults?.length === 0 ? (
              <EmptyState message="No verses found matching your query." />
            ) : (
              <div className="grid gap-4">
                {verseResults?.map((result, i) => (
                  <Link key={i} href={`/?book=${result.verse.bookId}&chapter=${result.verse.chapter}&verse=${result.verse.verse}`}>
                    <Card className="hover-elevate cursor-pointer bg-card border-border/50 transition-all">
                      <CardContent className="p-5">
                        <div className="text-sm font-sans font-semibold text-primary mb-2 tracking-wide">
                          {result.book.name} {result.verse.chapter}:{result.verse.verse}
                        </div>
                        <p className="font-serif text-foreground leading-relaxed text-lg">
                          {result.verse.text}
                        </p>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="strongs" className="space-y-4 mt-0 outline-none">
             {strongsLoading ? (
              <LoadingSkeletons />
            ) : strongsResults?.length === 0 ? (
              <EmptyState message="No Strong's entries found matching your query." />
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
              <EmptyState message="No dictionary entries found matching your query." />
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
