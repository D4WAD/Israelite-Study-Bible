import { useState, useMemo } from "react";
import { ChevronDown, ChevronUp, Search, BookOpen, Star, GraduationCap, Sparkles, Crown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { ScriptureLink } from "@/components/scripture-link";
import { useLanguage } from "@/lib/i18n";
import { useSacredNames } from "@/hooks/use-sacred-names";
import { EditModeToggle } from "@/components/edit-mode-toggle";
import { EditableText } from "@/components/editable-text";
import {
  GENEALOGY_MATTHEW,
  PROPHECIES,
  TEACHINGS,
  MIRACLES,
  getLocalizedYahawashi,
  type Prophecy,
  type Teaching,
  type Miracle,
  type LocalizedProphecy,
  type LocalizedTeaching,
  type LocalizedMiracle,
} from "@/lib/yahawashi-data";

type Section = "genealogy" | "prophecies" | "teachings" | "miracles";

const SECTION_TABS: { id: Section; icon: typeof Crown }[] = [
  { id: "genealogy", icon: Crown },
  { id: "prophecies", icon: Star },
  { id: "teachings", icon: GraduationCap },
  { id: "miracles", icon: Sparkles },
];

const PROPHECY_STATUS_KEYS: Record<Prophecy["status"], string> = {
  "Fulfilled": "fulfilled",
  "Unfulfilled": "unfulfilled",
  "Partially Fulfilled": "partiallyFulfilled",
};

const PROPHECY_CATEGORY_KEYS: Record<Prophecy["category"], string> = {
  "Birth": "birth",
  "Ministry": "ministry",
  "Suffering": "suffering",
  "Death": "death",
  "Resurrection": "resurrection",
  "Second Coming": "secondComing",
  "Kingdom": "kingdom",
};

const TEACHING_CATEGORY_KEYS: Record<Teaching["category"], string> = {
  "Parable": "parable",
  "Sermon": "sermon",
  "Discourse": "discourse",
  "Command": "command",
  "Prayer": "prayer",
};

const MIRACLE_CATEGORY_KEYS: Record<Miracle["category"], string> = {
  "Healing": "healing",
  "Nature": "nature",
  "Resurrection": "resurrection",
  "Deliverance": "deliverance",
  "Provision": "provision",
};

function ProphecyStatusBadge({ status }: { status: Prophecy["status"] }) {
  const { t } = useLanguage();
  const styles: Record<Prophecy["status"], string> = {
    "Fulfilled": "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
    "Unfulfilled": "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
    "Partially Fulfilled": "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30",
  };
  const label = t.yahawashi[PROPHECY_STATUS_KEYS[status] as keyof typeof t.yahawashi] as string;
  return (
    <Badge variant="outline" className={cn("text-[10px] font-sans font-bold uppercase tracking-wider", styles[status])}>
      {label}
    </Badge>
  );
}

function ProphecyCategoryBadge({ category }: { category: Prophecy["category"] }) {
  const { t } = useLanguage();
  const styles: Record<Prophecy["category"], string> = {
    "Birth": "bg-pink-500/15 text-pink-700 dark:text-pink-400 border-pink-500/30",
    "Ministry": "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30",
    "Suffering": "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30",
    "Death": "bg-slate-500/15 text-slate-700 dark:text-slate-400 border-slate-500/30",
    "Resurrection": "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
    "Second Coming": "bg-violet-500/15 text-violet-700 dark:text-violet-400 border-violet-500/30",
    "Kingdom": "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
  };
  const label = t.yahawashi[PROPHECY_CATEGORY_KEYS[category] as keyof typeof t.yahawashi] as string;
  return (
    <Badge variant="outline" className={cn("text-[10px] font-sans font-bold uppercase tracking-wider", styles[category])}>
      {label}
    </Badge>
  );
}

function TeachingCategoryBadge({ category }: { category: Teaching["category"] }) {
  const { t } = useLanguage();
  const styles: Record<Teaching["category"], string> = {
    "Parable": "bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 border-indigo-500/30",
    "Sermon": "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
    "Discourse": "bg-teal-500/15 text-teal-700 dark:text-teal-400 border-teal-500/30",
    "Command": "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30",
    "Prayer": "bg-violet-500/15 text-violet-700 dark:text-violet-400 border-violet-500/30",
  };
  const label = t.yahawashi[TEACHING_CATEGORY_KEYS[category] as keyof typeof t.yahawashi] as string;
  return (
    <Badge variant="outline" className={cn("text-[10px] font-sans font-bold uppercase tracking-wider", styles[category])}>
      {label}
    </Badge>
  );
}

function MiracleCategoryBadge({ category }: { category: Miracle["category"] }) {
  const { t } = useLanguage();
  const styles: Record<Miracle["category"], string> = {
    "Healing": "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
    "Nature": "bg-sky-500/15 text-sky-700 dark:text-sky-400 border-sky-500/30",
    "Resurrection": "bg-violet-500/15 text-violet-700 dark:text-violet-400 border-violet-500/30",
    "Deliverance": "bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-500/30",
    "Provision": "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
  };
  const label = t.yahawashi[MIRACLE_CATEGORY_KEYS[category] as keyof typeof t.yahawashi] as string;
  return (
    <Badge variant="outline" className={cn("text-[10px] font-sans font-bold uppercase tracking-wider", styles[category])}>
      {label}
    </Badge>
  );
}

function ProphecyCard({ prophecy, index }: { prophecy: LocalizedProphecy; index: number }) {
  const { t } = useLanguage();
  const [expanded, setExpanded] = useState(false);
  const borderColor: Record<Prophecy["status"], string> = {
    "Fulfilled": "border-l-emerald-500",
    "Unfulfilled": "border-l-amber-500",
    "Partially Fulfilled": "border-l-blue-500",
  };

  return (
    <div
      data-testid={`prophecy-card-${index}`}
      className={cn("bg-card border border-border/50 rounded-xl overflow-hidden border-l-4 transition-all hover:shadow-md", borderColor[prophecy.status])}
    >
      <button
        data-testid={`prophecy-toggle-${index}`}
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left p-4 sm:p-5 flex items-start gap-3"
      >
        <div className="flex-shrink-0 mt-0.5">
          <div className={cn("w-9 h-9 rounded-full flex items-center justify-center",
            prophecy.status === "Fulfilled" ? "bg-emerald-500/15" :
            prophecy.status === "Unfulfilled" ? "bg-amber-500/15" : "bg-blue-500/15"
          )}>
            <Star className={cn("w-4 h-4",
              prophecy.status === "Fulfilled" ? "text-emerald-600 dark:text-emerald-400" :
              prophecy.status === "Unfulfilled" ? "text-amber-600 dark:text-amber-400" : "text-blue-600 dark:text-blue-400"
            )} />
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h3 className="font-serif text-base font-bold text-foreground leading-tight"><EditableText pageId="yahawashi" sectionId={`prophecy-${prophecy.slug}-title`} defaultValue={prophecy.title} /></h3>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <ProphecyStatusBadge status={prophecy.status} />
            <ProphecyCategoryBadge category={prophecy.category} />
          </div>
        </div>
        <div className="flex-shrink-0 mt-1 text-muted-foreground">
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>
      {expanded && (
        <div className="px-4 sm:px-5 pb-4 sm:pb-5 space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="border-t border-border/30 pt-3" />
          <div>
            <p className="text-[10px] font-sans font-bold uppercase tracking-wider text-muted-foreground mb-1">{t.yahawashi.prophecy}</p>
            <div className="flex flex-wrap gap-1.5">
              {prophecy.prophecy.split(";").map((ref, i) => (
                <ScriptureLink key={i} reference={ref.trim()} />
              ))}
            </div>
          </div>
          {prophecy.fulfillment && (
            <div>
              <p className="text-[10px] font-sans font-bold uppercase tracking-wider text-muted-foreground mb-1">{t.yahawashi.fulfillment}</p>
              <div className="flex flex-wrap gap-1.5">
                {prophecy.fulfillment.split(";").map((ref, i) => (
                  <ScriptureLink key={i} reference={ref.trim()} />
                ))}
              </div>
            </div>
          )}
          {prophecy.status === "Unfulfilled" && (
            <p className="text-xs font-sans text-muted-foreground italic">{t.yahawashi.awaitingSecondComing}</p>
          )}
        </div>
      )}
    </div>
  );
}

function TeachingCard({ teaching, index }: { teaching: LocalizedTeaching; index: number }) {
  const { t } = useLanguage();
  const [expanded, setExpanded] = useState(false);
  const borderColor: Record<Teaching["category"], string> = {
    "Parable": "border-l-indigo-500",
    "Sermon": "border-l-amber-500",
    "Discourse": "border-l-teal-500",
    "Command": "border-l-red-500",
    "Prayer": "border-l-violet-500",
  };

  return (
    <div
      data-testid={`teaching-card-${index}`}
      className={cn("bg-card border border-border/50 rounded-xl overflow-hidden border-l-4 transition-all hover:shadow-md", borderColor[teaching.category])}
    >
      <button
        data-testid={`teaching-toggle-${index}`}
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left p-4 sm:p-5 flex items-start gap-3"
      >
        <div className="flex-shrink-0 mt-0.5">
          <div className={cn("w-9 h-9 rounded-full flex items-center justify-center",
            teaching.category === "Parable" ? "bg-indigo-500/15" :
            teaching.category === "Sermon" ? "bg-amber-500/15" :
            teaching.category === "Discourse" ? "bg-teal-500/15" :
            teaching.category === "Command" ? "bg-red-500/15" : "bg-violet-500/15"
          )}>
            <GraduationCap className={cn("w-4 h-4",
              teaching.category === "Parable" ? "text-indigo-600 dark:text-indigo-400" :
              teaching.category === "Sermon" ? "text-amber-600 dark:text-amber-400" :
              teaching.category === "Discourse" ? "text-teal-600 dark:text-teal-400" :
              teaching.category === "Command" ? "text-red-600 dark:text-red-400" : "text-violet-600 dark:text-violet-400"
            )} />
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h3 className="font-serif text-base font-bold text-foreground leading-tight"><EditableText pageId="yahawashi" sectionId={`teaching-${teaching.slug}-title`} defaultValue={teaching.title} /></h3>
            <TeachingCategoryBadge category={teaching.category} />
          </div>
        </div>
        <div className="flex-shrink-0 mt-1 text-muted-foreground">
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>
      {expanded && (
        <div className="px-4 sm:px-5 pb-4 sm:pb-5 space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="border-t border-border/30 pt-3" />
          <p className="text-sm font-sans text-foreground/80 leading-relaxed"><EditableText pageId="yahawashi" sectionId={`teaching-${teaching.slug}-summary`} defaultValue={teaching.summary} multiline /></p>
          <div>
            <p className="text-[10px] font-sans font-bold uppercase tracking-wider text-muted-foreground mb-1">{t.yahawashi.scripture}</p>
            <ScriptureLink reference={teaching.scripture} />
          </div>
        </div>
      )}
    </div>
  );
}

function MiracleCard({ miracle, index }: { miracle: LocalizedMiracle; index: number }) {
  const borderColor: Record<Miracle["category"], string> = {
    "Healing": "border-l-emerald-500",
    "Nature": "border-l-sky-500",
    "Resurrection": "border-l-violet-500",
    "Deliverance": "border-l-orange-500",
    "Provision": "border-l-amber-500",
  };

  return (
    <div
      data-testid={`miracle-card-${index}`}
      className={cn("bg-card border border-border/50 rounded-xl overflow-hidden border-l-4 p-4 sm:p-5 flex items-center gap-3", borderColor[miracle.category])}
    >
      <div className="flex-shrink-0">
        <div className={cn("w-9 h-9 rounded-full flex items-center justify-center",
          miracle.category === "Healing" ? "bg-emerald-500/15" :
          miracle.category === "Nature" ? "bg-sky-500/15" :
          miracle.category === "Resurrection" ? "bg-violet-500/15" :
          miracle.category === "Deliverance" ? "bg-orange-500/15" : "bg-amber-500/15"
        )}>
          <Sparkles className={cn("w-4 h-4",
            miracle.category === "Healing" ? "text-emerald-600 dark:text-emerald-400" :
            miracle.category === "Nature" ? "text-sky-600 dark:text-sky-400" :
            miracle.category === "Resurrection" ? "text-violet-600 dark:text-violet-400" :
            miracle.category === "Deliverance" ? "text-orange-600 dark:text-orange-400" : "text-amber-600 dark:text-amber-400"
          )} />
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="font-serif text-sm font-bold text-foreground leading-tight mb-1"><EditableText pageId="yahawashi" sectionId={`miracle-${miracle.slug}-title`} defaultValue={miracle.title} /></h3>
        <div className="flex items-center gap-2 flex-wrap">
          <MiracleCategoryBadge category={miracle.category} />
          <ScriptureLink reference={miracle.scripture} />
        </div>
      </div>
    </div>
  );
}

const PROPHECY_CATEGORIES: Prophecy["category"][] = ["Birth", "Ministry", "Suffering", "Death", "Resurrection", "Second Coming", "Kingdom"];
const TEACHING_CATEGORIES: Teaching["category"][] = ["Parable", "Sermon", "Discourse", "Command", "Prayer"];
const MIRACLE_CATEGORIES: Miracle["category"][] = ["Healing", "Nature", "Resurrection", "Deliverance", "Provision"];

export default function YahawashiPage() {
  const { t, language } = useLanguage();
  const [section, setSection] = useState<Section>("genealogy");
  const [genealogySource, setGenealogySource] = useState<"matthew" | "luke">("matthew");
  const [search, setSearch] = useState("");
  const [prophecyFilter, setProphecyFilter] = useState<string>("All");
  const [teachingFilter, setTeachingFilter] = useState<string>("All");
  const [miracleFilter, setMiracleFilter] = useState<string>("All");

  const { transformData } = useSacredNames();
  const localized = useMemo(() => transformData(getLocalizedYahawashi(language)), [language, transformData]);

  const sectionLabels: Record<Section, string> = {
    genealogy: t.yahawashi.genealogy,
    prophecies: t.yahawashi.prophecies,
    teachings: t.yahawashi.teachings,
    miracles: t.yahawashi.miracles,
  };

  const prophecyStatusLabels: Record<string, string> = {
    "Fulfilled": t.yahawashi.fulfilled,
    "Unfulfilled": t.yahawashi.unfulfilled,
  };

  const prophecyCategoryLabels: Record<string, string> = {
    "Birth": t.yahawashi.birth,
    "Ministry": t.yahawashi.ministry,
    "Suffering": t.yahawashi.suffering,
    "Death": t.yahawashi.death,
    "Resurrection": t.yahawashi.resurrection,
    "Second Coming": t.yahawashi.secondComing,
    "Kingdom": t.yahawashi.kingdom,
  };

  const teachingCategoryLabels: Record<string, string> = {
    "Parable": t.yahawashi.parable,
    "Sermon": t.yahawashi.sermon,
    "Discourse": t.yahawashi.discourse,
    "Command": t.yahawashi.command,
    "Prayer": t.yahawashi.prayer,
  };

  const miracleCategoryLabels: Record<string, string> = {
    "Healing": t.yahawashi.healing,
    "Nature": t.yahawashi.nature,
    "Resurrection": t.yahawashi.resurrection,
    "Deliverance": t.yahawashi.deliverance,
    "Provision": t.yahawashi.provision,
  };

  const lowerSearch = search.toLowerCase();

  const filteredProphecies = localized.prophecies.filter((p) => {
    if (prophecyFilter !== "All" && p.status !== prophecyFilter && p.category !== prophecyFilter) return false;
    if (search && !p.title.toLowerCase().includes(lowerSearch) && !p.prophecy.toLowerCase().includes(lowerSearch) && !(p.fulfillment?.toLowerCase().includes(lowerSearch))) return false;
    return true;
  });

  const filteredTeachings = localized.teachings.filter((t) => {
    if (teachingFilter !== "All" && t.category !== teachingFilter) return false;
    if (search && !t.title.toLowerCase().includes(lowerSearch) && !t.summary.toLowerCase().includes(lowerSearch) && !t.scripture.toLowerCase().includes(lowerSearch)) return false;
    return true;
  });

  const filteredMiracles = localized.miracles.filter((m) => {
    if (miracleFilter !== "All" && m.category !== miracleFilter) return false;
    if (search && !m.title.toLowerCase().includes(lowerSearch) && !m.scripture.toLowerCase().includes(lowerSearch)) return false;
    return true;
  });

  const fulfilledCount = localized.prophecies.filter((p) => p.status === "Fulfilled").length;
  const unfulfilledCount = localized.prophecies.filter((p) => p.status === "Unfulfilled").length;

  return (
    <div className="max-w-3xl mx-auto p-5 md:p-10 space-y-6">
      <div className="text-center space-y-3">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mx-auto">
          <BookOpen className="w-8 h-8 text-primary" />
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-foreground tracking-tight" data-testid="text-yahawashi-title">
          {t.yahawashi.title}
        </h1>
        <p className="font-sans text-sm text-muted-foreground max-w-xl mx-auto">
          {t.yahawashi.subtitle}
        </p>
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <span className="text-xs font-sans text-muted-foreground">
            <strong className="text-emerald-600 dark:text-emerald-400">{fulfilledCount}</strong> {t.yahawashi.propheciesFulfilled}
          </span>
          <span className="text-xs text-border">|</span>
          <span className="text-xs font-sans text-muted-foreground">
            <strong className="text-amber-600 dark:text-amber-400">{unfulfilledCount}</strong> {t.yahawashi.awaitingFulfillment}
          </span>
          <span className="text-xs text-border">|</span>
          <span className="text-xs font-sans text-muted-foreground">
            <strong className="text-primary">{localized.miracles.length}</strong> {t.yahawashi.recordedMiracles}
          </span>
          <span className="text-xs text-border">|</span>
          <span className="text-xs font-sans text-muted-foreground">
            <strong className="text-primary">{localized.teachings.length}</strong> {t.yahawashi.teachingsParables}
          </span>
        </div>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
        {SECTION_TABS.map((tab) => (
          <button
            key={tab.id}
            data-testid={`tab-${tab.id}`}
            onClick={() => { setSection(tab.id); setSearch(""); }}
            className={cn(
              "flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-sans font-medium whitespace-nowrap transition-colors",
              section === tab.id
                ? "bg-primary text-primary-foreground"
                : "bg-card border border-border/50 text-muted-foreground hover:text-foreground hover:border-primary/30"
            )}
          >
            <tab.icon className="w-3.5 h-3.5" />
            {sectionLabels[tab.id]}
          </button>
        ))}
      </div>

      {section !== "genealogy" && (
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            data-testid="input-search"
            placeholder={t.yahawashi.searchPlaceholder.replace("{section}", sectionLabels[section].toLowerCase())}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 font-sans"
          />
        </div>
      )}

      {section === "genealogy" && (
        <div className="space-y-4">
          <div className="text-center">
            <p className="text-xs font-sans font-bold uppercase tracking-wider text-muted-foreground mb-1">{t.yahawashi.royalLineage}</p>
            <div className="flex justify-center gap-2 mt-2">
              <button
                onClick={() => setGenealogySource("matthew")}
                data-testid="button-genealogy-matthew"
                className={cn(
                  "px-4 py-2 rounded-lg text-sm font-sans font-medium transition-colors border",
                  genealogySource === "matthew"
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card border-border/50 text-muted-foreground hover:text-foreground hover:border-primary/30"
                )}
              >
                {t.yahawashi.matthewLineage}
              </button>
              <button
                onClick={() => setGenealogySource("luke")}
                data-testid="button-genealogy-luke"
                className={cn(
                  "px-4 py-2 rounded-lg text-sm font-sans font-medium transition-colors border",
                  genealogySource === "luke"
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card border-border/50 text-muted-foreground hover:text-foreground hover:border-primary/30"
                )}
              >
                {t.yahawashi.lukeLineage}
              </button>
            </div>
            <p className="text-sm font-sans text-muted-foreground mt-2">
              {genealogySource === "matthew" ? t.yahawashi.fromAbraham : t.yahawashi.fromAdam}
            </p>
            <div className="flex justify-center mt-1">
              <ScriptureLink reference={genealogySource === "matthew" ? "Matthew 1:1-17" : "Luke 3:23-38"} />
            </div>
            <p className="text-xs font-sans text-muted-foreground/70 mt-1 italic">
              {genealogySource === "matthew" ? t.yahawashi.matthewDesc : t.yahawashi.lukeDesc}
            </p>
          </div>
          {(() => {
            const lineageData = genealogySource === "matthew" ? localized.genealogy : localized.genealogyLuke;
            return (
              <div className="relative">
                <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-primary/20 -translate-x-1/2" />
                <div className="space-y-0">
                  {lineageData.map((person, i) => (
                    <div key={`${genealogySource}-${i}`} className="relative flex items-center justify-center" data-testid={`genealogy-person-${i}`}>
                      <div className="absolute left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-primary/30 border-2 border-background z-10" />
                      {i < lineageData.length - 1 ? (
                        <div className={cn(
                          "relative z-10 px-4 py-2.5 rounded-xl border border-border/50 bg-card max-w-xs w-full",
                          i % 2 === 0 ? "mr-auto ml-[52%] pl-6" : "ml-auto mr-[52%] pr-6 text-right"
                        )}>
                          <p className="font-serif text-sm font-semibold text-foreground">{person.name}</p>
                          {person.note && <p className="text-[11px] font-sans text-muted-foreground">{person.note}</p>}
                        </div>
                      ) : (
                        <div className="relative z-10 px-6 py-4 rounded-xl border-2 border-primary/50 bg-primary/5 max-w-sm w-full text-center mt-2">
                          <p className="font-serif text-lg font-bold text-primary">{person.name}</p>
                          {person.note && <p className="text-xs font-sans text-primary/70">{person.note}</p>}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {section === "prophecies" && (
        <div className="space-y-4">
          <div className="flex gap-1.5 flex-wrap">
            {["All", "Fulfilled", "Unfulfilled", ...PROPHECY_CATEGORIES].map((f) => {
              if (f === "Fulfilled" || f === "Unfulfilled") {
                return (
                  <button
                    key={f}
                    data-testid={`filter-prophecy-${f}`}
                    onClick={() => setProphecyFilter(prophecyFilter === f ? "All" : f)}
                    className={cn(
                      "px-3 py-1 rounded-full text-xs font-sans font-medium transition-colors",
                      prophecyFilter === f
                        ? "bg-primary text-primary-foreground"
                        : "bg-card border border-border/50 text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {prophecyStatusLabels[f]}
                  </button>
                );
              }
              if (f === "All") {
                return (
                  <button
                    key={f}
                    data-testid={`filter-prophecy-${f}`}
                    onClick={() => setProphecyFilter("All")}
                    className={cn(
                      "px-3 py-1 rounded-full text-xs font-sans font-medium transition-colors",
                      prophecyFilter === "All"
                        ? "bg-primary text-primary-foreground"
                        : "bg-card border border-border/50 text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {t.common.all} ({localized.prophecies.length})
                  </button>
                );
              }
              return (
                <button
                  key={f}
                  data-testid={`filter-prophecy-${f}`}
                  onClick={() => setProphecyFilter(prophecyFilter === f ? "All" : f)}
                  className={cn(
                    "px-3 py-1 rounded-full text-xs font-sans font-medium transition-colors",
                    prophecyFilter === f
                      ? "bg-primary text-primary-foreground"
                      : "bg-card border border-border/50 text-muted-foreground hover:text-foreground"
                  )}
                >
                  {prophecyCategoryLabels[f] || f}
                </button>
              );
            })}
          </div>
          <p className="text-xs font-sans text-muted-foreground">
            {t.yahawashi.showing} {filteredProphecies.length} {t.yahawashi.ofTotal} {localized.prophecies.length} {t.yahawashi.prophecies.toLowerCase()}
          </p>
          <div className="space-y-3">
            {filteredProphecies.map((p, i) => (
              <ProphecyCard key={p.title} prophecy={p} index={i} />
            ))}
          </div>
        </div>
      )}

      {section === "teachings" && (
        <div className="space-y-4">
          <div className="flex gap-1.5 flex-wrap">
            <button
              data-testid="filter-teaching-All"
              onClick={() => setTeachingFilter("All")}
              className={cn(
                "px-3 py-1 rounded-full text-xs font-sans font-medium transition-colors",
                teachingFilter === "All"
                  ? "bg-primary text-primary-foreground"
                  : "bg-card border border-border/50 text-muted-foreground hover:text-foreground"
              )}
            >
              {t.common.all} ({localized.teachings.length})
            </button>
            {TEACHING_CATEGORIES.map((c) => (
              <button
                key={c}
                data-testid={`filter-teaching-${c}`}
                onClick={() => setTeachingFilter(teachingFilter === c ? "All" : c)}
                className={cn(
                  "px-3 py-1 rounded-full text-xs font-sans font-medium transition-colors",
                  teachingFilter === c
                    ? "bg-primary text-primary-foreground"
                    : "bg-card border border-border/50 text-muted-foreground hover:text-foreground"
                )}
              >
                {teachingCategoryLabels[c] || c}
              </button>
            ))}
          </div>
          <p className="text-xs font-sans text-muted-foreground">
            {t.yahawashi.showing} {filteredTeachings.length} {t.yahawashi.ofTotal} {localized.teachings.length} {t.yahawashi.teachingsParables}
          </p>
          <div className="space-y-3">
            {filteredTeachings.map((t, i) => (
              <TeachingCard key={t.title} teaching={t} index={i} />
            ))}
          </div>
        </div>
      )}

      {section === "miracles" && (
        <div className="space-y-4">
          <div className="flex gap-1.5 flex-wrap">
            <button
              data-testid="filter-miracle-All"
              onClick={() => setMiracleFilter("All")}
              className={cn(
                "px-3 py-1 rounded-full text-xs font-sans font-medium transition-colors",
                miracleFilter === "All"
                  ? "bg-primary text-primary-foreground"
                  : "bg-card border border-border/50 text-muted-foreground hover:text-foreground"
              )}
            >
              {t.common.all} ({localized.miracles.length})
            </button>
            {MIRACLE_CATEGORIES.map((c) => (
              <button
                key={c}
                data-testid={`filter-miracle-${c}`}
                onClick={() => setMiracleFilter(miracleFilter === c ? "All" : c)}
                className={cn(
                  "px-3 py-1 rounded-full text-xs font-sans font-medium transition-colors",
                  miracleFilter === c
                    ? "bg-primary text-primary-foreground"
                    : "bg-card border border-border/50 text-muted-foreground hover:text-foreground"
                )}
              >
                {miracleCategoryLabels[c] || c}
              </button>
            ))}
          </div>
          <p className="text-xs font-sans text-muted-foreground">
            {t.yahawashi.showing} {filteredMiracles.length} {t.yahawashi.ofTotal} {localized.miracles.length} {t.yahawashi.miracles.toLowerCase()}
          </p>
          <div className="space-y-2">
            {filteredMiracles.map((m, i) => (
              <MiracleCard key={m.title} miracle={m} index={i} />
            ))}
          </div>
        </div>
      )}
      <EditModeToggle />
    </div>
  );
}
