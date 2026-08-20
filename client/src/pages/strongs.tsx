import { useState, useEffect } from "react";
import { useStrongs, useSearchStrongs, useStrongsVerses, useGeseniusDefinition, useGreekLexiconDefinition } from "@/hooks/use-reference";
import { useVersion } from "@/lib/version-context";
import { useLanguage } from "@/lib/i18n";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Hash, BookText, BookOpen, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { parseDefinition, getLanguage, LANG_STYLES } from "@/lib/strongs-utils";
import { transliterate, PRONUNCIATION_GUIDES } from "@/lib/transliterate";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";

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
      <p className="text-xs font-sans font-semibold uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-1.5">
        <BookOpen className="w-3.5 h-3.5" />
        {t.common.verses} ({verses.length})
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

function LexiconSection({ strongsNumber }: { strongsNumber: string }) {
  const { t } = useLanguage();
  const isHebrew = strongsNumber.startsWith("H");
  const isGreek = strongsNumber.startsWith("G");
  const [expanded, setExpanded] = useState(true);
  const gesenius = useGeseniusDefinition(isHebrew && expanded ? strongsNumber : undefined);
  const greek = useGreekLexiconDefinition(isGreek && expanded ? strongsNumber : undefined);
  const { data: lexiconDef, isLoading, isError } = isHebrew ? gesenius : greek;

  if (!isHebrew && !isGreek) return null;

  const titleLabel = isHebrew ? t.strongs.geseniusDefinition : t.strongs.thayerDefinition;
  const loadingLabel = isHebrew ? t.strongs.geseniusLoading : t.strongs.thayerLoading;
  const unavailableLabel = isHebrew ? t.strongs.geseniusUnavailable : t.strongs.thayerUnavailable;

  if (!expanded) {
    return (
      <button
        onClick={() => setExpanded(true)}
        data-testid={`button-lexicon-${strongsNumber}`}
        className="w-full flex items-center gap-2 rounded-lg border border-amber-200/60 dark:border-amber-700/40 bg-amber-50/60 dark:bg-amber-950/30 px-4 py-3 text-left hover:bg-amber-100/80 dark:hover:bg-amber-900/40 transition-colors group"
      >
        <BookText className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
        <span className="font-sans text-sm font-semibold text-amber-800 dark:text-amber-300 group-hover:underline">
          {titleLabel}
        </span>
        <ChevronDown className="w-3.5 h-3.5 text-amber-600/60 dark:text-amber-400/60 ml-auto" />
      </button>
    );
  }

  return (
    <div className="rounded-lg border border-amber-200/60 dark:border-amber-700/40 bg-amber-50/50 dark:bg-amber-950/20 overflow-hidden">
      <button
        onClick={() => setExpanded(false)}
        className="w-full flex items-center gap-2 px-4 py-3 border-b border-amber-200/40 dark:border-amber-700/30 hover:bg-amber-100/60 dark:hover:bg-amber-900/30 transition-colors"
      >
        <BookText className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
        <span className="font-sans text-sm font-semibold text-amber-800 dark:text-amber-300">
          {titleLabel}
        </span>
        <ChevronUp className="w-3.5 h-3.5 text-amber-600/60 dark:text-amber-400/60 ml-auto" />
      </button>
      <div className="px-4 py-3">
        {isLoading ? (
          <div className="flex items-center gap-2 py-3">
            <Loader2 className="w-4 h-4 animate-spin text-amber-600 dark:text-amber-400" />
            <span className="font-sans text-sm text-amber-700 dark:text-amber-300">
              {loadingLabel}
            </span>
          </div>
        ) : isError || !lexiconDef ? (
          <p className="font-sans text-sm text-muted-foreground italic py-2">
            {unavailableLabel}
          </p>
        ) : (
          <p className="font-serif text-sm text-foreground/85 leading-relaxed whitespace-pre-line" data-testid={`text-lexicon-${strongsNumber}`}>
            {lexiconDef}
          </p>
        )}
      </div>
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
  const lang = getLanguage(entry.strongsNumber, entry.definition, entry.language);
  const style = LANG_STYLES[lang];
  const { englishUsage, derivation } = parseDefinition(entry.definition);
  const primaryGloss = entry.gloss || parseDefinition(entry.definition).gloss;
  const translit = transliterate(entry.originalWord, entry.strongsNumber);
  const isRTL = lang === "Hebrew" || lang === "Aramaic";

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

  return (
    <div className="bg-card border border-border/60 rounded-2xl shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-300 overflow-hidden">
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
            {PRONUNCIATION_GUIDES[entry.strongsNumber] && (
              <span className="text-sm text-primary/70 ml-2 not-italic">
                ({PRONUNCIATION_GUIDES[entry.strongsNumber]})
              </span>
            )}
          </span>
        )}
        {entry.pronunciation && !PRONUNCIATION_GUIDES[entry.strongsNumber] && (
          <span className="font-sans text-sm text-foreground/50 mt-0.5">
            /{entry.pronunciation}/
          </span>
        )}
        <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
          <span className="text-xl font-sans font-bold text-foreground/70 tracking-tight">
            {entry.strongsNumber}
          </span>
          <Badge variant="outline" className={cn("text-xs font-sans font-medium", style.badge)}>
            {lang === "Hebrew" ? t.strongs.hebrew : lang === "Aramaic" ? t.strongs.aramaic : t.strongs.greek}
          </Badge>
          {entry.partOfSpeech && (
            <Badge variant="outline" className="text-xs font-sans text-muted-foreground border-border/60">
              {entry.partOfSpeech}
            </Badge>
          )}
        </div>
      </div>

      <div className="p-6 md:p-8 space-y-4">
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
            <p className="font-sans text-base font-medium text-foreground">
              {displayUsage}
            </p>
          </div>
        )}
        {displayGloss && (
          <div>
            <p className="text-xs font-sans font-semibold uppercase tracking-widest text-muted-foreground mb-1">
              {t.strongs.definition}
            </p>
            <p className="font-sans text-sm text-foreground/90 leading-relaxed">
              {displayGloss}
            </p>
          </div>
        )}
        {displayEtymology && (
          <div>
            <p className="text-xs font-sans font-semibold uppercase tracking-widest text-muted-foreground mb-1">
              {t.strongs.etymology}
            </p>
            <p className="font-sans text-sm text-muted-foreground leading-relaxed">
              {displayEtymology}
            </p>
          </div>
        )}

        <LexiconSection strongsNumber={entry.strongsNumber} />

        <div className="flex items-center gap-1.5 pt-1">
          <span className="text-[10px] font-sans text-muted-foreground/50 italic">
            {t.strongs.source}: {entry.definitionSource || "Strong's Exhaustive Concordance"}
            {entry.definitionSourceVersion ? ` · ${entry.definitionSourceVersion}` : ""}
          </span>
        </div>

        <div className="border-t border-border/40 pt-4">
          <VerseList strongsNumber={entry.strongsNumber} word={englishUsage || entry.gloss || ""} />
        </div>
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
  const { t } = useLanguage();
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
    <div className="flex flex-col min-h-full bg-background p-5 md:p-12 max-w-4xl mx-auto w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-foreground mb-2 flex items-center gap-3">
          <Hash className="w-8 h-8 text-primary" /> {t.strongs.title}
        </h1>
        <p className="font-sans text-muted-foreground text-sm">
          {t.strongs.subtitle}
        </p>
      </div>

      <form onSubmit={handleSearch} className="flex gap-3 mb-8">
        <div className="relative flex-1 max-w-md">
          <Input
            type="text"
            placeholder={t.strongs.searchPlaceholder}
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
          <Search className="w-5 h-5 mr-2" /> {t.common.search}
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
