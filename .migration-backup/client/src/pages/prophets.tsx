import { useState, useMemo } from "react";
import { ChevronDown, ChevronUp, BookOpen, Crown, Scroll, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { PROPHETS, getLocalizedProphets, type Prophet, type LocalizedProphet } from "@/lib/prophets-data";
import { ScriptureLink } from "@/components/scripture-link";
import { useLanguage } from "@/lib/i18n";
import { useSacredNames } from "@/hooks/use-sacred-names";
import { EditModeToggle } from "@/components/edit-mode-toggle";
import { EditableText } from "@/components/editable-text";

function CategoryBadge({ category, t }: { category: string; t: ReturnType<typeof useLanguage>["t"] }) {
  const styles: Record<string, string> = {
    "Major": "bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 border-indigo-500/30",
    "Minor": "bg-teal-500/15 text-teal-700 dark:text-teal-400 border-teal-500/30",
    "Pre-Exilic": "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
    "Non-Writing": "bg-slate-500/15 text-slate-700 dark:text-slate-400 border-slate-500/30",
  };

  const categoryLabels: Record<string, string> = {
    "Major": t.prophets.major,
    "Minor": t.prophets.minor,
    "Pre-Exilic": t.prophets.preExilic,
    "Non-Writing": t.prophets.nonWriting,
  };

  return (
    <Badge variant="outline" className={cn("text-[10px] font-sans font-bold uppercase tracking-wider", styles[category])}>
      {categoryLabels[category]}
    </Badge>
  );
}

function ProphetCard({ prophet, index, t }: { prophet: LocalizedProphet; index: number; t: ReturnType<typeof useLanguage>["t"] }) {
  const [expanded, setExpanded] = useState(false);
  const sid = prophet.slug;

  const categoryColors: Record<string, string> = {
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
              <EditableText pageId="prophets" sectionId={`prophet-${sid}-name`} defaultValue={prophet.name} />
            </h3>
            <CategoryBadge category={prophet.category} t={t} />
          </div>
          <div className="flex items-center gap-3 text-xs font-sans text-muted-foreground flex-wrap">
            <EditableText pageId="prophets" sectionId={`prophet-${sid}-years`} defaultValue={prophet.yearsActive} />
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
              <EditableText pageId="prophets" sectionId={`prophet-${sid}-notes`} defaultValue={prophet.notes} multiline />
            </p>
          )}

          {prophet.kings.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <Crown className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-xs font-sans font-semibold uppercase tracking-widest text-muted-foreground">
                  {t.prophets.kingsDuringLifetime}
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
                {t.prophets.scriptures}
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
  const { t, language } = useLanguage();
  const [filter, setFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const { transformData } = useSacredNames();
  const localized = useMemo(() => transformData(getLocalizedProphets(language)), [language, transformData]);

  const categories = ["all", "Major", "Minor", "Non-Writing"] as const;

  const categoryLabels: Record<string, string> = {
    "all": t.common.all,
    "Major": t.prophets.major,
    "Minor": t.prophets.minor,
    "Non-Writing": t.prophets.nonWriting,
  };

  const filtered = localized.filter((p) => {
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
            {t.prophets.title}
          </h1>
          <p className="text-sm font-sans text-muted-foreground max-w-md mx-auto">
            {t.prophets.subtitle.replace("{count}", String(localized.length))}
          </p>
        </div>

        <div className="space-y-3 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              data-testid="input-prophet-search"
              placeholder={t.prophets.searchPlaceholder}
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
                {categoryLabels[cat] || cat}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filtered.map((prophet, i) => (
            <ProphetCard key={prophet.name} prophet={prophet} index={i} t={t} />
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-12 text-muted-foreground font-sans">
              <Scroll className="w-8 h-8 mx-auto mb-3 opacity-30" />
              <p>{t.prophets.noResults}</p>
            </div>
          )}
        </div>
        <EditModeToggle />
      </div>
    </div>
  );
}
