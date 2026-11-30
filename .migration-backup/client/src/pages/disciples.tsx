import { useState, useMemo } from "react";
import { ChevronDown, ChevronUp, BookOpen, Search, Users, Skull, Briefcase, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { DISCIPLES, getLocalizedDisciples, type LocalizedDisciple } from "@/lib/disciples-data";
import { ScriptureLink } from "@/components/scripture-link";
import { useLanguage } from "@/lib/i18n";
import { useSacredNames } from "@/hooks/use-sacred-names";
import { EditModeToggle } from "@/components/edit-mode-toggle";
import { EditableText } from "@/components/editable-text";

function CategoryBadge({ category, t }: { category: string; t: ReturnType<typeof useLanguage>["t"] }) {
  const styles: Record<string, string> = {
    "Inner Circle": "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
    "Círculo Interno": "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
    "The Twelve": "bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 border-indigo-500/30",
    "Los Doce": "bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 border-indigo-500/30",
    "Replaced": "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30",
    "Reemplazado": "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30",
  };

  return (
    <Badge variant="outline" className={cn("text-[10px] font-sans font-bold uppercase tracking-wider", styles[category] || "")}>
      {category}
    </Badge>
  );
}

function DiscipleCard({ disciple, index, t }: { disciple: LocalizedDisciple; index: number; t: ReturnType<typeof useLanguage>["t"] }) {
  const [expanded, setExpanded] = useState(false);
  const sid = disciple.slug;

  const categoryColors: Record<string, string> = {
    "Inner Circle": "border-l-amber-500",
    "Círculo Interno": "border-l-amber-500",
    "The Twelve": "border-l-indigo-500",
    "Los Doce": "border-l-indigo-500",
    "Replaced": "border-l-red-500",
    "Reemplazado": "border-l-red-500",
  };

  const iconColors: Record<string, string> = {
    "Inner Circle": "bg-amber-500/15 text-amber-600 dark:text-amber-400",
    "Círculo Interno": "bg-amber-500/15 text-amber-600 dark:text-amber-400",
    "The Twelve": "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400",
    "Los Doce": "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400",
    "Replaced": "bg-red-500/15 text-red-600 dark:text-red-400",
    "Reemplazado": "bg-red-500/15 text-red-600 dark:text-red-400",
  };

  return (
    <div
      data-testid={`disciple-card-${index}`}
      className={cn(
        "bg-card border border-border/50 rounded-xl overflow-hidden border-l-4 transition-all hover:shadow-md",
        categoryColors[disciple.category] || ""
      )}
    >
      <button
        data-testid={`disciple-toggle-${index}`}
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left p-4 sm:p-5 flex items-start gap-3 sm:gap-4"
      >
        <div className="flex-shrink-0 mt-0.5">
          <div className={cn("w-9 h-9 rounded-full flex items-center justify-center", iconColors[disciple.category] || "bg-muted")}>
            <Users className="w-4 h-4" />
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h3 className="font-serif text-lg font-bold text-foreground leading-tight">
              <EditableText pageId="disciples" sectionId={`disciple-${sid}-name`} defaultValue={disciple.name} />
            </h3>
            <CategoryBadge category={disciple.category} t={t} />
          </div>
          <div className="flex items-center gap-3 text-xs font-sans text-muted-foreground flex-wrap">
            <span className="italic"><EditableText pageId="disciples" sectionId={`disciple-${sid}-sacred`} defaultValue={disciple.sacredName} /></span>
            {disciple.alsoKnown && (
              <>
                <span className="text-border">|</span>
                <span>{disciple.alsoKnown}</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-3 text-xs font-sans text-muted-foreground mt-0.5 flex-wrap">
            <span className="flex items-center gap-1">
              <Briefcase className="w-3 h-3" />
              <EditableText pageId="disciples" sectionId={`disciple-${sid}-occupation`} defaultValue={disciple.occupation} />
            </span>
          </div>
        </div>

        <div className="flex-shrink-0 mt-1 text-muted-foreground">
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {expanded && (
        <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-0 space-y-4 animate-in fade-in slide-in-from-top-1 duration-200">
          <p className="font-sans text-sm text-foreground/80 leading-relaxed">
            <EditableText pageId="disciples" sectionId={`disciple-${sid}-notes`} defaultValue={disciple.notes} multiline />
          </p>

          <div className="flex items-center gap-2 text-xs font-sans text-muted-foreground">
            <MapPin className="w-3.5 h-3.5" />
            <span><strong>{t.disciples.called}</strong> <ScriptureLink reference={disciple.calledIn} /></span>
          </div>

          {disciple.martyrdom && (
            <div className="flex items-center gap-2 text-xs font-sans text-muted-foreground">
              <Skull className="w-3.5 h-3.5" />
              <span><strong>{t.disciples.martyrdom}</strong> <EditableText pageId="disciples" sectionId={`disciple-${sid}-martyrdom`} defaultValue={disciple.martyrdom} /></span>
            </div>
          )}

          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <span className="text-xs font-sans font-semibold uppercase tracking-widest text-muted-foreground">
                {t.disciples.keyTeachings}
              </span>
            </div>
            <ul className="space-y-1.5 pl-4">
              {disciple.teachings.map((teaching, i) => (
                <li key={i} className="font-sans text-sm text-foreground/75 leading-relaxed list-disc">
                  {teaching}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <BookOpen className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-xs font-sans font-semibold uppercase tracking-widest text-muted-foreground">
                {t.disciples.scriptures}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {disciple.scriptures.map((ref) => (
                <ScriptureLink key={ref} reference={ref} />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DisciplesPage() {
  const { t, language } = useLanguage();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<string>("all");

  const { transformData } = useSacredNames();
  const localized = useMemo(() => transformData(getLocalizedDisciples(language)), [language, transformData]);

  const CATEGORY_MAP: { key: string; en: string; es: string }[] = [
    { key: "Inner Circle", en: "Inner Circle", es: "Círculo Interno" },
    { key: "The Twelve", en: "The Twelve", es: "Los Doce" },
    { key: "Replaced", en: "Replaced", es: "Reemplazado" },
  ];

  const filterCategories = useMemo(() => {
    return CATEGORY_MAP.map(c => ({
      key: c.key,
      label: language === "es" ? c.es : c.en,
    }));
  }, [language]);

  const filtered = useMemo(() => {
    let result = localized.map((d, i) => ({ ...d, _origIndex: i }));

    if (filter !== "all") {
      result = result.filter(item => DISCIPLES[item._origIndex]?.category === filter);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(item =>
        item.name.toLowerCase().includes(q) ||
        item.sacredName.toLowerCase().includes(q) ||
        (item.alsoKnown && item.alsoKnown.toLowerCase().includes(q)) ||
        item.occupation.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q) ||
        item.teachings.some(t => t.toLowerCase().includes(q)) ||
        item.scriptures.some(s => s.toLowerCase().includes(q))
      );
    }

    return result;
  }, [localized, search, filter]);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-500/10 mb-4">
            <Users className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-foreground mb-2" data-testid="text-disciples-title">
            {t.disciples.title}
          </h1>
          <p className="font-sans text-sm text-muted-foreground max-w-xl mx-auto" data-testid="text-disciples-subtitle">
            {t.disciples.subtitle}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              data-testid="input-disciples-search"
              placeholder={t.disciples.searchPlaceholder}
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
              {t.disciples.all}
            </button>
            {filterCategories.map((cat) => (
              <button
                key={cat.key}
                data-testid={`button-filter-${cat.key.toLowerCase().replace(/\s+/g, "-")}`}
                onClick={() => setFilter(cat.key)}
                className={cn(
                  "px-3 py-1.5 rounded-full text-xs font-sans font-semibold transition-colors",
                  filter === cat.key
                    ? "bg-foreground text-background"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                )}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="font-sans text-muted-foreground">{t.disciples.noResults}</p>
            </div>
          ) : (
            filtered.map((disciple, i) => (
              <DiscipleCard key={disciple.sacredName} disciple={disciple} index={i} t={t} />
            ))
          )}
        </div>
        <EditModeToggle />
      </div>
    </div>
  );
}
