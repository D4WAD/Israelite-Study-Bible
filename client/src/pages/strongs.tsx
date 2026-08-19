import { useState, useEffect } from "react";
import { useStrongs, useSearchStrongs, useStrongsVerses } from "@/hooks/use-reference";
import { useVersion } from "@/lib/version-context";
import { useLanguage } from "@/lib/i18n";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Hash, BookText, BookOpen, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { parseDefinition } from "@/lib/strongs-utils";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { ScholarlyReferenceSection } from "@/components/scholarly-reference-section";
import {
  getStrongsStudyLabels,
  StrongsWordSummary,
  StudySection,
} from "@/components/strongs-study-layout";

function isStrongsNumber(val: string) {
  return /^[HhGg]\d+$/.test(val.trim());
}


function VerseList({ strongsNumber, word, limit = 8 }: { strongsNumber: string; word?: string; limit?: number }) {
  const [expanded, setExpanded] = useState(false);
  const [, navigate] = useLocation();
  const { data: verses, isLoading } = useStrongsVerses(strongsNumber);
  const { displayBookName } = useVersion();
  const { t } = useLanguage();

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
       <p className="text-xs font-sans font-semibold uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-1.5" data-testid={`strongs-occurrences-${strongsNumber}`}>
        <BookOpen className="w-3.5 h-3.5" />
         {t.common.verses} <span className="font-mono text-primary">{verses.length}</span>
      </p>
      <div className="space-y-2">
        {shown.map(({ verse, book }) => (
          <button
            key={verse.id}
            data-testid={`verse-result-${verse.id}`}
            onClick={() => navigate(`/?book=${verse.bookId}&chapter=${verse.chapter}&verse=${verse.verse}${word ? `&word=${encodeURIComponent(word)}` : ""}`)}
            className="w-full text-left rounded-lg bg-background border border-border/50 hover:border-primary/40 hover:bg-primary/5 transition-colors px-3 py-2.5 group"
          >
            <span className="block text-xs font-sans font-semibold text-primary mb-0.5 group-hover:underline">
              {displayBookName(book.name)} {verse.chapter}:{verse.verse}
            </span>
            <span className="font-serif text-sm text-foreground/85 leading-snug italic line-clamp-2">
              {verse.text.replace(/^#\s*/, "").replace(/\[([^\]]+)\]/g, "$1")}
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
            <><ChevronUp className="w-3 h-3" /> {t.common.showFewer}</>
          ) : (
            <><ChevronDown className="w-3 h-3" /> {t.common.showAll} {verses.length} {t.common.verses.toLowerCase()}</>
          )}
        </button>
      )}
    </div>
  );
}

function StrongsCard({ entry }: {
  entry: {
    strongsNumber: string;
    originalWord: string;
    definition: string;
    gloss?: string | null;
    partOfSpeech?: string | null;
    pronunciation?: string | null;
    etymology?: string | null;
    language?: string | null;
    definitionSource?: string | null;
    definitionSourceVersion?: string | null;
  };
}) {
  const { t, language } = useLanguage();
  const { englishUsage, derivation } = parseDefinition(entry.definition);
  const primaryGloss = entry.gloss || parseDefinition(entry.definition).gloss;

  const [translated, setTranslated] = useState<{ definition: string; gloss: string; etymology: string } | null>(null);
  const [translating, setTranslating] = useState(false);

  useEffect(() => {
    if (language !== "es") {
      setTranslated(null);
      return;
    }
    let cancelled = false;
    const doTranslate = async () => {
      setTranslating(true);
      try {
        const res = await apiRequest("POST", "/api/strongs/translate", {
          strongsNumber: entry.strongsNumber,
          definition: primaryGloss || "",
          gloss: englishUsage || "",
          etymology: entry.etymology || derivation || "",
          targetLanguage: "Spanish",
        });
        const data = await res.json();
        if (!cancelled) setTranslated(data);
      } catch {
        if (!cancelled) setTranslated(null);
      } finally {
        if (!cancelled) setTranslating(false);
      }
    };
    doTranslate();
    return () => { cancelled = true; };
  }, [language, entry.strongsNumber]);

  const displayGloss = translated?.definition || primaryGloss;
  const displayUsage = translated?.gloss || englishUsage;
  const displayEtymology = translated?.etymology || entry.etymology || derivation;
  const occurrences = useStrongsVerses(entry.strongsNumber);
  const labels = getStrongsStudyLabels(language);
  const sectionPrefix = `strongs-${entry.strongsNumber.toLowerCase()}`;
  const sectionIds = {
    overview: `${sectionPrefix}-overview`,
    sources: `${sectionPrefix}-sources`,
    occurrences: `${sectionPrefix}-occurrences`,
  };

  return (
    <article className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300" data-testid={`strongs-entry-${entry.strongsNumber}`}>
      <StrongsWordSummary
        entry={entry}
        language={language}
        occurrenceCount={occurrences.data?.length}
        occurrenceLoading={occurrences.isLoading}
        rootText={displayEtymology}
        sectionIds={sectionIds}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(300px,.85fr)] lg:items-start">
        <StudySection
          id={sectionIds.overview}
          title={labels.overview}
          description={labels.overviewDescription}
          className="lg:col-start-1 lg:row-start-1"
        >
          <div className="space-y-4">
            {language === "es" && translating && (
              <div className="flex items-center gap-2 text-xs font-sans text-muted-foreground animate-pulse">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                {t.strongs.translating}
              </div>
            )}
            {(displayUsage || englishUsage) && (
              <div className="rounded-lg bg-primary/10 border border-primary/20 px-4 py-3">
                <p className="text-xs font-sans font-semibold uppercase tracking-widest text-primary/70 mb-1">
                  {translated ? t.strongs.spanish : t.strongs.english}
                </p>
                <p className="font-sans text-base font-medium text-foreground">{displayUsage}</p>
              </div>
            )}
            {displayGloss && (
              <div>
                <p className="text-xs font-sans font-semibold uppercase tracking-widest text-muted-foreground mb-1">{t.strongs.definition}</p>
                <p className="font-sans text-sm text-foreground/90 leading-relaxed">{displayGloss}</p>
              </div>
            )}
            {displayEtymology && (
              <div>
                <p className="text-xs font-sans font-semibold uppercase tracking-widest text-muted-foreground mb-1">{t.strongs.etymology}</p>
                <p className="font-sans text-sm text-muted-foreground leading-relaxed">{displayEtymology}</p>
              </div>
            )}
            <p className="border-t border-border/50 pt-3 text-[10px] font-sans text-muted-foreground italic">
              {t.strongs.source}: {entry.definitionSource || "Strong's Exhaustive Concordance"}
              {entry.definitionSourceVersion ? ` · ${entry.definitionSourceVersion}` : ""}
            </p>
          </div>
        </StudySection>

        <StudySection
          id={sectionIds.sources}
          title={labels.sources}
          description={labels.sourcesDescription}
          icon="sources"
          className="lg:col-start-2 lg:row-start-1 lg:row-span-2"
        >
          <ScholarlyReferenceSection strongsNumber={entry.strongsNumber} defaultExpanded />
        </StudySection>

        <StudySection
          id={sectionIds.occurrences}
          title={labels.occurrencesTitle}
          description={labels.occurrencesDescription}
          icon="occurrences"
          className="lg:col-start-1 lg:row-start-2"
        >
          <VerseList strongsNumber={entry.strongsNumber} word={englishUsage || entry.gloss || ""} />
        </StudySection>
      </div>
    </article>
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
  const { t } = useLanguage();
  const normalized = query.toUpperCase();
  const { data: entry, isLoading, isError } = useStrongs(normalized);

  if (isLoading) return <LoadingSkeleton />;
  if (isError || !entry) {
    return (
      <div className="bg-card/50 border border-border/50 rounded-2xl p-8 text-center">
        <p className="text-lg font-sans text-muted-foreground">
          {t.strongs.noEntryFound}{" "}
          <strong className="text-foreground">{normalized}</strong>.
        </p>
      </div>
    );
  }
  return <StrongsCard entry={entry} />;
}

function WordSearch({ query }: { query: string }) {
  const { t } = useLanguage();
  const { data: results, isLoading } = useSearchStrongs(query);

  if (isLoading) return <LoadingSkeleton />;
  if (!results || results.length === 0) {
    return (
      <div className="bg-card/50 border border-border/50 rounded-2xl p-8 text-center">
        <p className="text-lg font-sans text-muted-foreground">
          {t.strongs.noEntriesFound}{" "}
          <strong className="text-foreground">"{query}"</strong>.
        </p>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <p className="text-sm font-sans text-muted-foreground px-1">
        {results.length} {results.length === 1 ? t.common.result : t.common.results} {t.common.resultsFor} &ldquo;{query}&rdquo;
      </p>
      {results.map((entry) => (
        <StrongsCard key={entry.strongsNumber} entry={entry} />
      ))}
    </div>
  );
}

export default function StrongsPage() {
  const { t, language } = useLanguage();
  const labels = getStrongsStudyLabels(language);
  const searchParams = new URLSearchParams(window.location.search);
  const urlVal = searchParams.get("id") || searchParams.get("q") || "";
  const initialVal = urlVal || sessionStorage.getItem("lumina_strongs_query") || "";

  const [inputVal, setInputVal] = useState(initialVal);
  const [committed, setCommitted] = useState(initialVal);

  const looksLikeNumber = isStrongsNumber(inputVal);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const val = inputVal.trim();
    if (!val) return;
    setCommitted(val);
    sessionStorage.setItem("lumina_strongs_query", val);
    const param = isStrongsNumber(val)
      ? `id=${val.toUpperCase()}`
      : `q=${encodeURIComponent(val)}`;
    window.history.pushState({}, "", `/strongs?${param}`);
  };

  const hasQuery = committed.trim().length > 0;
  const searchIsNumber = hasQuery && isStrongsNumber(committed);

  return (
    <div className="flex flex-col min-h-full bg-background w-full">
      <header className="border-b border-border/70 bg-card/70">
        <div className="max-w-6xl mx-auto px-5 md:px-10 pt-8 pb-6">
          <div className="flex items-start justify-between gap-6 mb-6">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[.22em] text-primary mb-2">{labels.referenceDesk}</p>
              <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground flex items-center gap-3">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-primary text-primary-foreground"><Hash className="w-5 h-5" /></span>
                {t.strongs.title}
              </h1>
              <p className="font-sans text-muted-foreground text-sm mt-2 max-w-2xl">{t.strongs.subtitle}</p>
            </div>
            <div className="hidden md:block text-right font-mono text-[10px] text-muted-foreground uppercase tracking-widest leading-loose">
              <div>{labels.auditMode}</div><div className="text-primary">{labels.sourcesVisible}</div>
            </div>
          </div>
          <form onSubmit={handleSearch} className="flex gap-2 max-w-3xl" data-testid="strongs-search-form">
            <div className="relative flex-1">
          <Input
            type="text"
            placeholder={t.strongs.searchPlaceholder}
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            data-testid="input-strongs-search"
             className="font-mono text-sm py-6 pr-10 bg-background border-border focus-visible:ring-primary shadow-inner"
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
           className="py-6 px-6 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-md transition-all active:scale-95"
          data-testid="button-strongs-search"
        >
          <Search className="w-5 h-5 mr-2" /> {t.common.search}
          </Button>
          </form>
        </div>
      </header>
      <main className="flex-1 max-w-6xl mx-auto px-5 md:px-10 py-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_240px] gap-8">
          <div>
        {hasQuery ? (
          searchIsNumber ? (
            <NumberLookup query={committed} />
          ) : (
            <WordSearch query={committed} />
          )
        ) : (
          <div className="flex flex-col items-center justify-center gap-4 border border-dashed border-border rounded-xl py-24 text-muted-foreground/60">
             <Hash className="w-16 h-16" />
              <p className="font-mono text-xs uppercase tracking-widest text-center px-4">{labels.emptyPrompt}</p>
          </div>
        )}
          </div>
          <aside className="hidden lg:block border-l border-border/60 pl-6 h-fit sticky top-6" data-testid="strongs-study-notes">
            <p className="font-mono text-[10px] uppercase tracking-[.2em] text-primary mb-3">{labels.studyWorkflow}</p>
            <ol className="space-y-4 text-xs text-muted-foreground leading-relaxed">
              {labels.workflowSteps.map((step, index) => (
                <li key={step}><span className="font-mono text-primary mr-2">{String(index + 1).padStart(2, "0")}</span>{step}</li>
              ))}
            </ol>
          </aside>
        </div>
      </main>
    </div>
  );
}
