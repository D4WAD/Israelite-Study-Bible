import { customResponseFetch as fetch } from "@workspace/api-client-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useVersion } from "@/lib/version-context";
import { useLanguage } from "@/lib/i18n";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, BookMarked, BookOpen, ChevronDown, ChevronUp } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useVerseSearch } from "@/hooks/use-reference";
import { useLocation } from "wouter";

function useCrudens(word?: string) {
  return useQuery({
    queryKey: [api.crudens.get.path, word],
    queryFn: async () => {
      if (!word) return null;
      const url = buildUrl(api.crudens.get.path, { word });
      const res = await fetch(url);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch Cruden's entry");
      return res.json();
    },
    enabled: !!word,
  });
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

function VerseList({ searchWord, limit = 10 }: { searchWord: string; limit?: number }) {
  const [expanded, setExpanded] = useState(false);
  const [, navigate] = useLocation();
  const { t } = useLanguage();
  const { data: verses, isLoading } = useVerseSearch(searchWord, searchWord.length > 1);
  const { displayBookName } = useVersion();

  if (!searchWord || searchWord.length < 2) return null;

  if (isLoading) {
    return (
      <div className="space-y-2 animate-pulse">
        {[1, 2, 3].map((i) => (
          <div key={i} className="rounded-lg bg-card/60 border border-border/40 p-3 space-y-1">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-[80%]" />
          </div>
        ))}
      </div>
    );
  }

  if (!verses || verses.length === 0) {
    return (
      <p className="text-sm font-sans text-muted-foreground italic">
        {t.common.noMatchingVerses}
      </p>
    );
  }

  const shown = expanded ? verses : verses.slice(0, limit);

  return (
    <div>
      <div className="space-y-2">
        {shown.map(({ verse, book }) => (
          <button
            key={verse.id}
            data-testid={`verse-result-${verse.id}`}
            onClick={() => navigate(`/read?book=${verse.bookId}&chapter=${verse.chapter}`)}
            className="w-full text-left rounded-lg bg-background border border-border/50 hover:border-primary/40 hover:bg-primary/5 transition-colors px-4 py-3 group"
          >
            <span className="block text-sm font-sans font-semibold text-primary mb-1 group-hover:underline">
              {displayBookName(book.name)} {verse.chapter}:{verse.verse}
            </span>
            <span className="font-serif text-sm text-foreground/85 leading-relaxed italic">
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
          className="mt-3 text-sm font-sans text-primary hover:underline flex items-center gap-1"
        >
          {expanded ? (
            <><ChevronUp className="w-3.5 h-3.5" /> {t.common.showFewer}</>
          ) : (
            <><ChevronDown className="w-3.5 h-3.5" /> {t.common.showAll} {verses.length} {t.common.matchingVerses}</>
          )}
        </button>
      )}
    </div>
  );
}

export default function CrudensPage() {
  const { t } = useLanguage();
  const searchParams = new URLSearchParams(window.location.search);
  const urlWord = searchParams.get("word") || "";
  const initialWord = urlWord || sessionStorage.getItem("lumina_crudens_word") || "";

  const [inputVal, setInputVal] = useState(initialWord);
  const [searchWord, setSearchWord] = useState(initialWord);

  const { data: entry, isLoading } = useCrudens(searchWord);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputVal.trim()) {
      setSearchWord(inputVal.trim());
      sessionStorage.setItem("lumina_crudens_word", inputVal.trim());
      window.history.pushState({}, '', `/crudens?word=${encodeURIComponent(inputVal.trim())}`);
    }
  };

  return (
    <div className="flex flex-col h-full bg-background p-6 md:p-12 max-w-4xl mx-auto w-full">
      <div className="mb-12">
        <h1 className="text-3xl font-serif font-bold text-foreground mb-2 flex items-center gap-3">
          <BookMarked className="w-8 h-8 text-primary" /> {t.crudens.title}
        </h1>
        <p className="font-sans text-muted-foreground">
          {t.crudens.subtitle}
        </p>
      </div>

      <form onSubmit={handleSearch} className="flex gap-3 mb-12 relative z-10">
        <Input
          data-testid="input-crudens-search"
          type="text"
          placeholder={t.crudens.searchPlaceholder}
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          className="max-w-md font-sans text-lg py-6 bg-card border-border/80 focus-visible:ring-primary shadow-sm"
        />
        <Button data-testid="button-crudens-lookup" type="submit" size="lg" className="py-6 px-8">
          <Search className="w-5 h-5 mr-2" /> {t.crudens.lookup}
        </Button>
      </form>

      <div className="flex-1">
        {isLoading && searchWord ? (
          <div className="space-y-6 animate-pulse">
            <Skeleton className="h-12 w-64 mb-8" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-[90%]" />
            <Skeleton className="h-4 w-[95%]" />
            <Skeleton className="h-4 w-[80%]" />
          </div>
        ) : searchWord && !entry ? (
          <div className="space-y-8">
            <div className="bg-card/50 border border-border/50 rounded-2xl p-8 text-center">
              <p className="text-lg font-sans text-muted-foreground">
                {t.crudens.noEntryFound} <strong className="text-foreground">{searchWord}</strong>.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-sans font-semibold uppercase tracking-widest text-muted-foreground mb-4 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4" />
                {t.common.bibleVerses} — &ldquo;{searchWord}&rdquo;
              </h3>
              <VerseList searchWord={searchWord} />
            </div>
          </div>
        ) : entry ? (
          <div className="space-y-8">
            <div className="bg-card border border-border/60 rounded-3xl p-8 md:p-12 shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h2 className="text-4xl md:text-5xl font-serif font-bold text-primary tracking-tight border-b border-border/50 pb-6 mb-8 capitalize">
                {entry.word}
              </h2>

              <div className="prose prose-lg dark:prose-invert max-w-none font-sans text-foreground/90 leading-loose">
                <h3 className="text-lg font-semibold uppercase tracking-wider text-muted-foreground mb-4">{t.crudens.referencesInApocrypha}</h3>
                <p className="whitespace-pre-wrap text-justify">{entry.references}</p>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-sans font-semibold uppercase tracking-widest text-muted-foreground mb-4 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4" />
                {t.common.bibleVerses} — &ldquo;{entry.word}&rdquo;
              </h3>
              <VerseList searchWord={entry.word} />
            </div>
          </div>
        ) : (
          <div className="h-full flex items-center justify-center opacity-30 pointer-events-none">
            <BookMarked className="w-48 h-48 text-muted" />
          </div>
        )}
      </div>
    </div>
  );
}
