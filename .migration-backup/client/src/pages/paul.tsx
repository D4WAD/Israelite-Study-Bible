import { useState, useMemo } from "react";
import { ChevronDown, ChevronUp, Search, BookOpen, AlertTriangle, Scale, Scroll, Sparkles, User, CheckCircle2, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { ScriptureLink } from "@/components/scripture-link";
import { useLanguage } from "@/lib/i18n";
import { useSacredNames } from "@/hooks/use-sacred-names";
import { EditModeToggle } from "@/components/edit-mode-toggle";
import { EditableText } from "@/components/editable-text";
import {
  getLocalizedBio,
  getLocalizedMisinterpretations,
  getLocalizedTeachings,
  MISINTERPRETATIONS,
  PAUL_TEACHINGS,
  type LocalizedMisinterpretation,
  type LocalizedTeaching,
} from "@/lib/paul-data";

type Section = "bio" | "misinterpreted" | "teachings";

function ScriptureList({ refs, className }: { refs: string[]; className?: string }) {
  return (
    <div className={cn("flex flex-wrap gap-1.5", className)}>
      {refs.map((ref, i) => (
        <ScriptureLink key={i} reference={ref} className="text-xs" />
      ))}
    </div>
  );
}

function CategoryBadge({ category }: { category: string }) {
  const styles: Record<string, string> = {
    "Law": "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
    "Grace": "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
    "Salvation": "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30",
    "Identity": "bg-violet-500/15 text-violet-700 dark:text-violet-400 border-violet-500/30",
    "Conduct": "bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30",
    "Dietary": "bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-500/30",
    "Sabbath": "bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 border-indigo-500/30",
    "Faith": "bg-sky-500/15 text-sky-700 dark:text-sky-400 border-sky-500/30",
    "Obedience": "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
    "Prophecy": "bg-purple-500/15 text-purple-700 dark:text-purple-400 border-purple-500/30",
    "Repentance": "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30",
    "Unity": "bg-teal-500/15 text-teal-700 dark:text-teal-400 border-teal-500/30",
    "Endurance": "bg-slate-500/15 text-slate-700 dark:text-slate-400 border-slate-500/30",
  };
  return (
    <Badge variant="outline" className={cn("text-[10px] font-sans font-bold uppercase tracking-wider", styles[category] || "")}>
      {category}
    </Badge>
  );
}

function MisinterpretationCard({ item, index, t }: { item: LocalizedMisinterpretation; index: number; t: any }) {
  const sid = item.slug;
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      data-testid={`misinterpretation-card-${index}`}
      className="rounded-xl border border-red-500/20 bg-card overflow-hidden transition-all"
    >
      <button
        data-testid={`misinterpretation-toggle-${index}`}
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left p-4 sm:p-5 flex items-start gap-3 hover:bg-muted/30 transition-colors"
      >
        <div className="mt-0.5 shrink-0">
          <AlertTriangle className="w-5 h-5 text-red-500" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-serif text-base sm:text-lg font-bold text-foreground leading-tight">
              <EditableText pageId="paul" sectionId={`misinterpretation-${sid}-title`} defaultValue={item.title} />
            </h3>
            {expanded ? <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0 mt-1" /> : <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0 mt-1" />}
          </div>
          <div className="flex items-center gap-2 mt-1.5">
            <CategoryBadge category={item.category} />
          </div>
        </div>
      </button>

      {expanded && (
        <div className="px-4 sm:px-5 pb-5 space-y-5 border-t border-border/50">
          <div className="pt-4 space-y-4">
            <div className="rounded-lg bg-red-500/5 border border-red-500/15 p-4">
              <div className="flex items-center gap-2 mb-2">
                <XCircle className="w-4 h-4 text-red-500 shrink-0" />
                <h4 className="font-sans text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400">
                  {t.paul.commonMisinterpretation}
                </h4>
              </div>
              <p className="font-sans text-sm text-muted-foreground leading-relaxed"><EditableText pageId="paul" sectionId={`misinterpretation-${sid}-misinterpretation`} defaultValue={item.misinterpretation} multiline /></p>
            </div>

            <div className="rounded-lg bg-emerald-500/5 border border-emerald-500/15 p-4">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <h4 className="font-sans text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  {t.paul.whatPaulActuallyMeant}
                </h4>
              </div>
              <p className="font-sans text-sm text-foreground leading-relaxed"><EditableText pageId="paul" sectionId={`misinterpretation-${sid}-actual`} defaultValue={item.actualMeaning} multiline /></p>
              <div className="mt-3">
                <p className="font-sans text-[10px] uppercase tracking-wider text-muted-foreground mb-1.5">{t.paul.paulScriptures}</p>
                <ScriptureList refs={item.paulScriptures} />
              </div>
            </div>

            <div className="rounded-lg bg-amber-500/5 border border-amber-500/15 p-4">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                <h4 className="font-sans text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  {t.paul.yahawashiSaidTheSame}
                </h4>
              </div>
              <p className="font-sans text-sm text-foreground leading-relaxed"><EditableText pageId="paul" sectionId={`misinterpretation-${sid}-yahawashi`} defaultValue={item.yahawashiAlignment} multiline /></p>
              <div className="mt-3">
                <ScriptureList refs={item.yahawashiScriptures} />
              </div>
            </div>

            <div className="rounded-lg bg-indigo-500/5 border border-indigo-500/15 p-4">
              <div className="flex items-center gap-2 mb-2">
                <Scale className="w-4 h-4 text-indigo-500 shrink-0" />
                <h4 className="font-sans text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  {t.paul.torahConfirms}
                </h4>
              </div>
              <p className="font-sans text-sm text-foreground leading-relaxed"><EditableText pageId="paul" sectionId={`misinterpretation-${sid}-torah`} defaultValue={item.torahAlignment} multiline /></p>
              <div className="mt-3">
                <ScriptureList refs={item.torahScriptures} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TeachingCard({ item, index, t }: { item: LocalizedTeaching; index: number; t: any }) {
  const [expanded, setExpanded] = useState(false);
  const sid = item.slug;

  return (
    <div
      data-testid={`teaching-card-${index}`}
      className="rounded-xl border border-border bg-card overflow-hidden transition-all"
    >
      <button
        data-testid={`teaching-toggle-${index}`}
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left p-4 sm:p-5 flex items-start gap-3 hover:bg-muted/30 transition-colors"
      >
        <div className="mt-0.5 shrink-0">
          <BookOpen className="w-5 h-5 text-indigo-500" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-serif text-base sm:text-lg font-bold text-foreground leading-tight">
              <EditableText pageId="paul" sectionId={`teaching-${sid}-title`} defaultValue={item.title} />
            </h3>
            {expanded ? <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0 mt-1" /> : <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0 mt-1" />}
          </div>
          <div className="flex items-center gap-2 mt-1.5">
            <CategoryBadge category={item.category} />
          </div>
          {!expanded && (
            <p className="font-sans text-xs text-muted-foreground mt-2 line-clamp-2">{item.summary}</p>
          )}
        </div>
      </button>

      {expanded && (
        <div className="px-4 sm:px-5 pb-5 space-y-4 border-t border-border/50">
          <div className="pt-4">
            <p className="font-sans text-sm text-foreground leading-relaxed"><EditableText pageId="paul" sectionId={`teaching-${sid}-summary`} defaultValue={item.summary} multiline /></p>
            <div className="mt-3">
              <p className="font-sans text-[10px] uppercase tracking-wider text-muted-foreground mb-1.5">{t.paul.paulScriptures}</p>
              <ScriptureList refs={item.scriptures} />
            </div>
          </div>

          <div className="rounded-lg bg-amber-500/5 border border-amber-500/15 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
              <h4 className="font-sans text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                {t.paul.yahawashiTaughtTheSame}
              </h4>
            </div>
            <p className="font-sans text-sm text-foreground leading-relaxed"><EditableText pageId="paul" sectionId={`teaching-${sid}-yahawashi`} defaultValue={item.yahawashiParallel} multiline /></p>
            <div className="mt-3">
              <ScriptureList refs={item.yahawashiScriptures} />
            </div>
          </div>

          <div className="rounded-lg bg-indigo-500/5 border border-indigo-500/15 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Scale className="w-4 h-4 text-indigo-500 shrink-0" />
              <h4 className="font-sans text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                {t.paul.torahFoundation}
              </h4>
            </div>
            <p className="font-sans text-sm text-foreground leading-relaxed"><EditableText pageId="paul" sectionId={`teaching-${sid}-torah`} defaultValue={item.torahParallel} multiline /></p>
            <div className="mt-3">
              <ScriptureList refs={item.torahScriptures} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function BioSection({ t, language }: { t: any; language: string }) {
  const { transformData } = useSacredNames();
  const bio = useMemo(() => transformData(getLocalizedBio(language)), [language, transformData]);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
        <div className="flex items-start gap-4">
          <div className="shrink-0 w-14 h-14 rounded-full bg-indigo-500/10 flex items-center justify-center">
            <User className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-foreground" data-testid="text-paul-name">{bio.name}</h2>
            <p className="font-sans text-xs text-muted-foreground mt-0.5"><EditableText pageId="paul" sectionId="bio-tribe" defaultValue={bio.tribe} /> &middot; <EditableText pageId="paul" sectionId="bio-occupation" defaultValue={bio.occupation} /></p>
          </div>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">{t.paul.conversion}</h3>
            <p className="font-sans text-sm text-foreground leading-relaxed"><EditableText pageId="paul" sectionId="bio-conversion" defaultValue={bio.conversion} multiline /></p>
            <div className="mt-2">
              <ScriptureLink reference={bio.conversionScripture} className="text-xs" />
            </div>
          </div>

          <div>
            <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">{t.paul.mission}</h3>
            <p className="font-sans text-sm text-foreground leading-relaxed"><EditableText pageId="paul" sectionId="bio-mission" defaultValue={bio.mission} multiline /></p>
          </div>

          <div>
            <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">{t.paul.epistlesWritten}</h3>
            <div className="flex flex-wrap gap-1.5">
              {bio.epistles.map((ep, i) => (
                <Badge key={i} variant="secondary" className="text-[10px] font-sans">{ep}</Badge>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">{t.paul.martyrdom}</h3>
            <p className="font-sans text-sm text-foreground leading-relaxed"><EditableText pageId="paul" sectionId="bio-martyrdom" defaultValue={bio.martyrdom} multiline /></p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-serif text-base font-bold text-foreground mb-2">{t.paul.peterWarning}</h3>
            <blockquote className="font-serif text-sm text-foreground/80 italic leading-relaxed border-l-2 border-amber-500/30 pl-3">
              "{bio.keyVerseText}"
            </blockquote>
            <div className="mt-2">
              <ScriptureLink reference={bio.keyVerse} className="text-xs" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PaulPage() {
  const { t, language } = useLanguage();
  const [section, setSection] = useState<Section>("bio");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const { transformData } = useSacredNames();
  const misinterpretations = useMemo(() => transformData(getLocalizedMisinterpretations(language)), [language, transformData]);
  const teachings = useMemo(() => transformData(getLocalizedTeachings(language)), [language, transformData]);

  const SECTIONS: { id: Section; label: string; icon: typeof User }[] = [
    { id: "bio", label: t.paul.biography, icon: User },
    { id: "misinterpreted", label: t.paul.misinterpreted, icon: AlertTriangle },
    { id: "teachings", label: t.paul.teachingsTab, icon: BookOpen },
  ];

  const misinterpretationCategories = useMemo(() => {
    return [...new Set(MISINTERPRETATIONS.map(m => m.category))];
  }, []);

  const teachingCategories = useMemo(() => {
    return [...new Set(PAUL_TEACHINGS.map(t => t.category))];
  }, []);

  const filteredMisinterpretations = useMemo(() => {
    let result = misinterpretations;
    if (filter !== "all") {
      result = result.filter((_, i) => MISINTERPRETATIONS[i].category === filter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(m =>
        m.title.toLowerCase().includes(q) ||
        m.misinterpretation.toLowerCase().includes(q) ||
        m.actualMeaning.toLowerCase().includes(q) ||
        m.yahawashiAlignment.toLowerCase().includes(q) ||
        m.torahAlignment.toLowerCase().includes(q) ||
        m.paulScriptures.some(s => s.toLowerCase().includes(q))
      );
    }
    return result;
  }, [misinterpretations, filter, search]);

  const filteredTeachings = useMemo(() => {
    let result = teachings;
    if (filter !== "all") {
      result = result.filter((_, i) => PAUL_TEACHINGS[i].category === filter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(t =>
        t.title.toLowerCase().includes(q) ||
        t.summary.toLowerCase().includes(q) ||
        t.yahawashiParallel.toLowerCase().includes(q) ||
        t.torahParallel.toLowerCase().includes(q) ||
        t.scriptures.some(s => s.toLowerCase().includes(q))
      );
    }
    return result;
  }, [teachings, filter, search]);

  const currentCategories = section === "misinterpreted" ? misinterpretationCategories : teachingCategories;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-500/10 mb-4">
            <Scroll className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-foreground mb-2" data-testid="text-paul-title">
            {t.paul.title}
          </h1>
          <p className="font-sans text-sm text-muted-foreground max-w-xl mx-auto" data-testid="text-paul-subtitle">
            {t.paul.subtitle}
          </p>

          <div className="flex justify-center mt-4">
            <div className="inline-flex items-center gap-1 bg-muted/60 rounded-full p-1">
              {SECTIONS.map((s) => (
                <button
                  key={s.id}
                  data-testid={`tab-${s.id}`}
                  onClick={() => { setSection(s.id); setFilter("all"); setSearch(""); }}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-sans font-semibold transition-colors",
                    section === s.id
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <s.icon className="w-3.5 h-3.5" />
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {section === "bio" && <BioSection t={t} language={language} />}

        {section !== "bio" && (
          <>
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  data-testid="input-paul-search"
                  placeholder={t.paul.searchPlaceholder}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 font-sans"
                />
              </div>
              <div className="flex gap-1.5 flex-wrap">
                <button
                  data-testid="button-filter-all"
                  onClick={() => setFilter("all")}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-sans font-semibold transition-colors",
                    filter === "all"
                      ? "bg-foreground text-background"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  )}
                >
                  {t.paul.all}
                </button>
                {currentCategories.map((cat) => (
                  <button
                    key={cat}
                    data-testid={`button-filter-${cat.toLowerCase()}`}
                    onClick={() => setFilter(cat)}
                    className={cn(
                      "px-3 py-1.5 rounded-full text-xs font-sans font-semibold transition-colors",
                      filter === cat
                        ? "bg-foreground text-background"
                        : "bg-muted text-muted-foreground hover:bg-muted/80"
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {section === "misinterpreted" && (
                <>
                  {filteredMisinterpretations.length === 0 ? (
                    <p className="text-center text-muted-foreground font-sans text-sm py-8" data-testid="text-no-results">{t.paul.noResults}</p>
                  ) : (
                    filteredMisinterpretations.map((item, i) => (
                      <MisinterpretationCard key={i} item={item} index={i} t={t} />
                    ))
                  )}
                </>
              )}

              {section === "teachings" && (
                <>
                  {filteredTeachings.length === 0 ? (
                    <p className="text-center text-muted-foreground font-sans text-sm py-8" data-testid="text-no-results">{t.paul.noResults}</p>
                  ) : (
                    filteredTeachings.map((item, i) => (
                      <TeachingCard key={i} item={item} index={i} t={t} />
                    ))
                  )}
                </>
              )}
            </div>
          </>
        )}
        <EditModeToggle />
      </div>
    </div>
  );
}
