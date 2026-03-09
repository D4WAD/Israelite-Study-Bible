import { useState, useMemo } from "react";
import { Crown, ChevronDown, ChevronUp, BookOpen, Shield, Scroll } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Link } from "wouter";
import {
  UNITED_KINGDOM,
  KINGS_OF_JUDAH,
  KINGS_OF_ISRAEL,
  getLocalizedKings,
  type King,
  type LocalizedKing,
} from "@/lib/kings-data";
import { ScriptureLink } from "@/components/scripture-link";
import { useLanguage } from "@/lib/i18n";
import { useSacredNames } from "@/hooks/use-sacred-names";
import { EditModeToggle } from "@/components/edit-mode-toggle";
import { EditableText } from "@/components/editable-text";

function CharacterBadge({ character }: { character: King["character"] }) {
  const { t } = useLanguage();
  const styles = {
    good: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
    evil: "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30",
    mixed: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
  };
  const labels = { good: t.kings.righteous, evil: t.kings.wicked, mixed: t.kings.mixed };

  return (
    <Badge variant="outline" className={cn("text-[10px] font-sans font-bold uppercase tracking-wider", styles[character])}>
      {labels[character]}
    </Badge>
  );
}

function KingCard({ king }: { king: LocalizedKing }) {
  const [expanded, setExpanded] = useState(false);
  const { t } = useLanguage();
  const slug = king.slug;

  const getKingdomColor = (kingdom: string) => {
    if (kingdom === "United") return "border-l-amber-500";
    if (kingdom.includes("Judah") || kingdom.includes("Yahawadah")) return "border-l-blue-500";
    return "border-l-emerald-500";
  };

  return (
    <div
      data-testid={`king-card-${slug}`}
      className={cn(
        "bg-card border border-border/50 rounded-xl overflow-hidden border-l-4 transition-all hover:shadow-md",
        getKingdomColor(king.kingdom)
      )}
    >
      <button
        data-testid={`king-toggle-${slug}`}
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left p-4 sm:p-5 flex items-start gap-3 sm:gap-4"
      >
        <div className="flex-shrink-0 mt-0.5">
          <div className={cn(
            "w-9 h-9 rounded-full flex items-center justify-center",
            king.character === "good" ? "bg-emerald-500/15" :
            king.character === "evil" ? "bg-red-500/15" : "bg-amber-500/15"
          )}>
            <Crown className={cn(
              "w-4 h-4",
              king.character === "good" ? "text-emerald-600 dark:text-emerald-400" :
              king.character === "evil" ? "text-red-600 dark:text-red-400" : "text-amber-600 dark:text-amber-400"
            )} />
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h3 className="font-serif text-lg font-bold text-foreground leading-tight">
              <EditableText pageId="kings" sectionId={`king-${slug}-name`} defaultValue={king.displayName} />
            </h3>
            <CharacterBadge character={king.character} />
          </div>
          <div className="flex items-center gap-3 text-xs font-sans text-muted-foreground flex-wrap">
            <EditableText pageId="kings" sectionId={`king-${slug}-reign`} defaultValue={king.reignYears} />
            <span className="text-border">|</span>
            <EditableText pageId="kings" sectionId={`king-${slug}-length`} defaultValue={king.displayReignLength} />
          </div>
        </div>

        <div className="flex-shrink-0 mt-1 text-muted-foreground">
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {expanded && (
        <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-0 space-y-4 animate-in fade-in slide-in-from-top-1 duration-200">
          {king.displayNotes && (
            <p className="font-sans text-sm text-foreground/80 italic border-l-2 border-primary/30 pl-3">
              <EditableText pageId="kings" sectionId={`king-${slug}-notes`} defaultValue={king.displayNotes} multiline />
            </p>
          )}

          {king.prophets.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <Scroll className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-xs font-sans font-semibold uppercase tracking-widest text-muted-foreground">
                  {t.kings.prophets}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {king.prophets.map((prophet) => (
                  <Badge
                    key={prophet}
                    variant="outline"
                    className="text-xs font-sans text-violet-700 dark:text-violet-400 bg-violet-500/10 border-violet-500/25"
                  >
                    {prophet}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {king.priests.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <Shield className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-xs font-sans font-semibold uppercase tracking-widest text-muted-foreground">
                  {t.kings.priests}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {king.priests.map((priest) => (
                  <Badge
                    key={priest}
                    variant="outline"
                    className="text-xs font-sans text-amber-700 dark:text-amber-400 bg-amber-500/10 border-amber-500/25"
                  >
                    {priest}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <BookOpen className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-xs font-sans font-semibold uppercase tracking-widest text-muted-foreground">
                {t.kings.scriptures}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {king.scriptures.map((ref, i) => (
                <ScriptureLink key={i} reference={ref} />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function KingdomSection({
  title,
  subtitle,
  kings,
  color,
  icon,
}: {
  title: string;
  subtitle: string;
  kings: LocalizedKing[];
  color: string;
  icon: typeof Crown;
}) {
  const Icon = icon;
  return (
    <section className="mb-12">
      <div className="flex items-center gap-3 mb-2">
        <Icon className={cn("w-6 h-6", color)} />
        <h2 className="text-2xl font-serif font-bold text-foreground">{title}</h2>
      </div>
      <p className="font-sans text-sm text-muted-foreground mb-6 pl-9">
        {subtitle}
      </p>
      <div className="space-y-3">
        {kings.map((king) => (
          <KingCard key={king.name} king={king} />
        ))}
      </div>
    </section>
  );
}

export default function KingsPage() {
  const { t, language } = useLanguage();
  const [activeSection, setActiveSection] = useState<"all" | "united" | "judah" | "israel">("all");

  const { transformData } = useSacredNames();
  const localized = useMemo(() => transformData(getLocalizedKings(language)), [language, transformData]);
  const allKings = [...localized.united, ...localized.judah, ...localized.israel];
  const totalKings = allKings.length;
  const goodKings = allKings.filter(k => k.character === "good").length;
  const evilKings = allKings.filter(k => k.character === "evil").length;

  return (
    <div className="flex flex-col min-h-full bg-background p-5 md:p-10 max-w-4xl mx-auto w-full">
      <div className="mb-8 animate-in fade-in slide-in-from-top-4 duration-500">
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-foreground mb-3 flex items-center gap-3">
          <Crown className="w-8 h-8 text-primary" />
          {t.kings.title}
        </h1>
        <p className="font-sans text-muted-foreground leading-relaxed max-w-2xl">
          {t.kings.subtitle}
        </p>

        <div className="flex gap-4 mt-5 flex-wrap">
          <div className="flex items-center gap-2 bg-card border border-border/50 rounded-lg px-3 py-2">
            <Crown className="w-4 h-4 text-primary" />
            <span className="text-sm font-sans font-medium text-foreground">{totalKings} {t.kings.kings}</span>
          </div>
          <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2">
            <span className="text-sm font-sans font-medium text-emerald-700 dark:text-emerald-400">{goodKings} {t.kings.righteous}</span>
          </div>
          <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
            <span className="text-sm font-sans font-medium text-red-700 dark:text-red-400">{evilKings} {t.kings.wicked}</span>
          </div>
        </div>
      </div>

      <div className="flex gap-2 mb-8 flex-wrap">
        {[
          { key: "all" as const, label: t.common.all },
          { key: "united" as const, label: t.kings.unitedKingdom },
          { key: "judah" as const, label: t.kings.judah },
          { key: "israel" as const, label: t.kings.israel },
        ].map((tab) => (
          <button
            key={tab.key}
            data-testid={`filter-${tab.key}`}
            onClick={() => setActiveSection(tab.key)}
            className={cn(
              "px-4 py-2 rounded-lg text-sm font-sans font-medium transition-all",
              activeSection === tab.key
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-card border border-border/50 text-muted-foreground hover:text-foreground hover:border-border"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {(activeSection === "all" || activeSection === "united") && (
        <KingdomSection
          title={t.kings.unitedKingdom}
          subtitle={t.kings.unitedSubtitle}
          kings={localized.united}
          color="text-amber-500"
          icon={Crown}
        />
      )}

      {(activeSection === "all" || activeSection === "judah") && (
        <KingdomSection
          title={t.kings.judahTitle}
          subtitle={t.kings.judahSubtitle}
          kings={localized.judah}
          color="text-blue-500"
          icon={Shield}
        />
      )}

      {(activeSection === "all" || activeSection === "israel") && (
        <KingdomSection
          title={t.kings.israelTitle}
          subtitle={t.kings.israelSubtitle}
          kings={localized.israel}
          color="text-emerald-500"
          icon={Crown}
        />
      )}

      <div className="h-16" />
      <EditModeToggle />
    </div>
  );
}
