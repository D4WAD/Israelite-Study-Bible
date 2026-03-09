import { useState, useMemo } from "react";
import { ChevronDown, ChevronUp, BookOpen, Scale, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { LAWS, getLocalizedLaws, type Law, type LawCategory, type LocalizedLaw } from "@/lib/laws-data";
import { ScriptureLink } from "@/components/scripture-link";
import { useLanguage } from "@/lib/i18n";
import { useSacredNames } from "@/hooks/use-sacred-names";
import { EditModeToggle } from "@/components/edit-mode-toggle";
import { EditableText } from "@/components/editable-text";

const CATEGORY_CLASSES: Record<LawCategory, string> = {
  moral: "bg-violet-500/15 text-violet-700 dark:text-violet-400 border-violet-500/30",
  ceremonial: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
  civil: "bg-sky-500/15 text-sky-700 dark:text-sky-400 border-sky-500/30",
  dietary: "bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30",
  purity: "bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30",
  agricultural: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
  social: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 border-indigo-500/30",
  judicial: "bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-500/30",
};

function getCategoryLabel(category: LawCategory, t: ReturnType<typeof useLanguage>["t"]): string {
  const labels: Record<LawCategory, string> = {
    moral: t.laws.moral,
    ceremonial: t.laws.ceremonial,
    civil: t.laws.civil,
    dietary: t.laws.dietary,
    purity: t.laws.purity,
    agricultural: t.laws.agricultural,
    social: t.laws.social,
    judicial: t.laws.judicial,
  };
  return labels[category];
}

function CategoryBadge({ category, t }: { category: LawCategory; t: ReturnType<typeof useLanguage>["t"] }) {
  return (
    <Badge variant="outline" className={cn("text-[10px] font-sans font-semibold uppercase tracking-wider border px-1.5 py-0", CATEGORY_CLASSES[category])} data-testid={`badge-category-${category}`}>
      {getCategoryLabel(category, t)}
    </Badge>
  );
}

function LawCard({ law, isExpanded, onToggle, t }: { law: LocalizedLaw; isExpanded: boolean; onToggle: () => void; t: ReturnType<typeof useLanguage>["t"] }) {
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
              <EditableText pageId="laws" sectionId={`law-${law.id}-title`} defaultValue={law.title} />
            </h3>
            <CategoryBadge category={law.category} t={t} />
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
            <EditableText pageId="laws" sectionId={`law-${law.id}-summary`} defaultValue={law.summary} multiline />
          </p>

          <div>
            <div className="flex items-center gap-1.5 mb-1.5">
              <BookOpen className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-[10px] font-sans font-semibold uppercase tracking-widest text-muted-foreground">
                {t.laws.scriptureReferences}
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
  const { t, language } = useLanguage();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<LawCategory | "all">("all");

  const { transformData } = useSacredNames();
  const localized = useMemo(() => transformData(getLocalizedLaws(language)), [language, transformData]);

  const filtered = localized.filter((law) => {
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
    count: localized.filter(l => l.category === cat).length,
  }));

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 sm:py-8 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-foreground" data-testid="text-page-title">
          {t.laws.title}
        </h1>
        <p className="font-serif text-base text-muted-foreground italic max-w-lg mx-auto">
          &ldquo;{t.laws.quote}&rdquo;
        </p>
        <p className="text-xs font-sans text-primary font-medium">— {t.laws.quoteRef}</p>
        <div className="flex items-center justify-center gap-2 pt-1">
          <Badge variant="outline" className="text-xs font-sans">
            {LAWS.length} {t.laws.laws}
          </Badge>
          <Badge variant="outline" className="text-xs font-sans">
            {ALL_CATEGORIES.length} {t.laws.categories}
          </Badge>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder={t.laws.searchPlaceholder}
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
          {t.common.all} ({LAWS.length})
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
            {getCategoryLabel(category, t)} ({count})
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="text-center py-12">
            <Scale className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground font-sans text-sm">{t.laws.noResults}</p>
          </div>
        ) : (
          filtered.map((law) => (
            <LawCard
              key={law.id}
              law={law}
              isExpanded={expandedId === law.id}
              onToggle={() => setExpandedId(expandedId === law.id ? null : law.id)}
              t={t}
            />
          ))
        )}
      </div>

      <div className="h-8" />
      <EditModeToggle />
    </div>
  );
}
