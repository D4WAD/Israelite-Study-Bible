import { useState, useMemo } from "react";
import { ChevronDown, ChevronUp, Search, Star, Music, Users, Crown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { ScriptureLink } from "@/components/scripture-link";
import { useLanguage } from "@/lib/i18n";
import { useSacredNames } from "@/hooks/use-sacred-names";
import { EditModeToggle } from "@/components/edit-mode-toggle";
import { EditableText } from "@/components/editable-text";
import {
  getLocalizedDavid,
  type LocalizedDavidProphecy,
  type LocalizedDavidPsalm,
  type LocalizedDavidChild,
} from "@/lib/david-data";

type Section = "prophecies" | "psalms" | "children";

const SECTION_TABS: { id: Section; icon: typeof Crown }[] = [
  { id: "prophecies", icon: Star },
  { id: "psalms", icon: Music },
  { id: "children", icon: Users },
];

function ProphecyCard({ prophecy }: { prophecy: LocalizedDavidProphecy }) {
  const [expanded, setExpanded] = useState(false);
  const { t } = useLanguage();

  const statusStyle = {
    Fulfilled: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
    Unfulfilled: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
    "Partially Fulfilled": "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30",
  }[prophecy.status];

  const statusLabel = {
    Fulfilled: t.david.fulfilled,
    Unfulfilled: t.david.unfulfilled,
    "Partially Fulfilled": t.david.partiallyFulfilled,
  }[prophecy.status];

  return (
    <div
      data-testid={`david-prophecy-${prophecy.psalmRef.replace(/\s/g, "-")}`}
      className="bg-card border border-border/50 rounded-xl overflow-hidden transition-all hover:shadow-md"
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left p-4 sm:p-5 flex items-start gap-3"
        data-testid={`david-prophecy-toggle-${prophecy.psalmRef.replace(/\s/g, "-")}`}
      >
        <div className="flex-shrink-0 mt-0.5">
          <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
            <Star className="w-4 h-4 text-primary" />
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <p className="font-serif text-sm font-semibold text-foreground leading-snug">
              <EditableText pageId="david" sectionId={`prophecy-${prophecy.psalmRef}`} defaultValue={prophecy.prophecy} />
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className={cn("text-[10px] font-sans font-bold uppercase tracking-wider", statusStyle)}>
              {statusLabel}
            </Badge>
            <Badge variant="outline" className="text-[10px] font-sans text-muted-foreground border-border/50">
              {prophecy.displayCategory}
            </Badge>
          </div>
        </div>
        <div className="flex-shrink-0 text-muted-foreground">
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {expanded && (
        <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-0 space-y-3 border-t border-border/30 mt-0">
          <div className="pt-3">
            <p className="text-xs font-sans font-bold uppercase tracking-wider text-muted-foreground mb-1">{t.david.prophecy}</p>
            <ScriptureLink reference={prophecy.psalmRef} />
          </div>
          <div>
            <p className="text-xs font-sans font-bold uppercase tracking-wider text-muted-foreground mb-1">{t.david.fulfillmentLabel}</p>
            <p className="font-serif text-sm text-foreground/80">
              <EditableText pageId="david" sectionId={`fulfillment-${prophecy.psalmRef}`} defaultValue={prophecy.fulfillment} />
            </p>
            <div className="mt-1">
              <ScriptureLink reference={prophecy.fulfillmentRef} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PsalmCard({ psalm }: { psalm: LocalizedDavidPsalm }) {
  const [expanded, setExpanded] = useState(false);
  const { t } = useLanguage();

  const categoryColors: Record<string, string> = {
    Praise: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
    Lament: "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30",
    Thanksgiving: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
    Royal: "bg-purple-500/15 text-purple-700 dark:text-purple-400 border-purple-500/30",
    Wisdom: "bg-teal-500/15 text-teal-700 dark:text-teal-400 border-teal-500/30",
    Penitential: "bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30",
    Messianic: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 border-indigo-500/30",
    Imprecatory: "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30",
  };

  return (
    <div
      data-testid={`david-psalm-${psalm.number}`}
      className="bg-card border border-border/50 rounded-xl overflow-hidden transition-all hover:shadow-md"
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left p-4 sm:p-5 flex items-start gap-3"
        data-testid={`david-psalm-toggle-${psalm.number}`}
      >
        <div className="flex-shrink-0 mt-0.5">
          <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="text-xs font-bold text-primary">{psalm.number}</span>
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-serif text-sm font-semibold text-foreground leading-snug mb-1">
            <EditableText pageId="david" sectionId={`psalm-${psalm.number}-title`} defaultValue={psalm.title} />
          </p>
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className={cn("text-[10px] font-sans font-bold uppercase tracking-wider", categoryColors[psalm.category] || "")}>
              {psalm.displayCategory}
            </Badge>
          </div>
        </div>
        <div className="flex-shrink-0 text-muted-foreground">
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {expanded && (
        <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-0 space-y-3 border-t border-border/30 mt-0">
          <div className="pt-3">
            <p className="text-xs font-sans font-bold uppercase tracking-wider text-muted-foreground mb-1">{t.david.theme}</p>
            <p className="font-serif text-sm text-foreground/80">
              <EditableText pageId="david" sectionId={`psalm-${psalm.number}-theme`} defaultValue={psalm.theme} />
            </p>
          </div>
          <div>
            <p className="text-xs font-sans font-bold uppercase tracking-wider text-muted-foreground mb-1">{t.david.keyVerse}</p>
            <blockquote className="font-serif text-sm italic text-foreground/70 border-l-2 border-primary/30 pl-3">
              {psalm.keyVerse}
            </blockquote>
            <div className="mt-1">
              <ScriptureLink reference={psalm.keyVerseRef} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ChildCard({ child, index }: { child: LocalizedDavidChild; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const { t } = useLanguage();

  const isJerusalem = child.birthplace.includes("Jerusalem") || child.birthplace.includes("Jerusalén");

  return (
    <div
      data-testid={`david-child-${index}`}
      className={cn(
        "bg-card border border-border/50 rounded-xl overflow-hidden border-l-4 transition-all hover:shadow-md",
        isJerusalem ? "border-l-blue-500" : "border-l-amber-500"
      )}
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left p-4 sm:p-5 flex items-start gap-3"
        data-testid={`david-child-toggle-${index}`}
      >
        <div className="flex-shrink-0 mt-0.5">
          <div className={cn(
            "w-9 h-9 rounded-full flex items-center justify-center",
            isJerusalem ? "bg-blue-500/15" : "bg-amber-500/15"
          )}>
            <Users className={cn(
              "w-4 h-4",
              isJerusalem ? "text-blue-600 dark:text-blue-400" : "text-amber-600 dark:text-amber-400"
            )} />
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-serif text-sm font-semibold text-foreground leading-snug mb-0.5">
            <EditableText pageId="david" sectionId={`child-${index}-name`} defaultValue={child.name} />
          </p>
          <p className="text-[11px] font-sans text-muted-foreground">
            {t.david.mother}: {child.mother}
          </p>
        </div>
        <div className="flex-shrink-0 text-muted-foreground">
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {expanded && (
        <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-0 space-y-3 border-t border-border/30 mt-0">
          <div className="pt-3">
            <p className="text-xs font-sans font-bold uppercase tracking-wider text-muted-foreground mb-1">{t.david.birthplace}</p>
            <p className="font-serif text-sm text-foreground/80">{child.birthplace}</p>
          </div>
          <div>
            <p className="text-xs font-sans font-bold uppercase tracking-wider text-muted-foreground mb-1">{t.david.about}</p>
            <p className="font-serif text-sm text-foreground/80">
              <EditableText pageId="david" sectionId={`child-${index}-note`} defaultValue={child.note} />
            </p>
          </div>
          <div>
            <ScriptureLink reference={child.scripture} />
          </div>
        </div>
      )}
    </div>
  );
}

export default function DavidPage() {
  const { t, language } = useLanguage();
  const [section, setSection] = useState<Section>("prophecies");
  const [search, setSearch] = useState("");
  const [prophecyFilter, setProphecyFilter] = useState<string>("All");
  const [psalmFilter, setPsalmFilter] = useState<string>("All");

  const { transformData } = useSacredNames();
  const localized = useMemo(() => transformData(getLocalizedDavid(language)), [language, transformData]);

  const sectionLabels: Record<Section, string> = {
    prophecies: t.david.prophecies,
    psalms: t.david.psalms,
    children: t.david.children,
  };

  const prophecyStatusLabels: Record<string, string> = {
    Fulfilled: t.david.fulfilled,
    Unfulfilled: t.david.unfulfilled,
    "Partially Fulfilled": t.david.partiallyFulfilled,
  };

  const prophecyCategoryLabels: Record<string, string> = {
    Messianic: t.david.messianic,
    Kingdom: t.david.kingdom,
    Suffering: t.david.suffering,
    Praise: t.david.praise,
    Judgment: t.david.judgment,
    Covenant: t.david.covenant,
  };

  const psalmCategoryLabels: Record<string, string> = {
    Praise: t.david.praise,
    Lament: t.david.lament,
    Thanksgiving: t.david.thanksgiving,
    Royal: t.david.royal,
    Wisdom: t.david.wisdom,
    Penitential: t.david.penitential,
    Messianic: t.david.messianic,
    Imprecatory: t.david.imprecatory,
  };

  const filteredProphecies = useMemo(() => {
    let items = localized.prophecies;
    if (prophecyFilter !== "All") {
      items = items.filter((p) => p.category === prophecyFilter || p.status === prophecyFilter);
    }
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(
        (p) => p.prophecy.toLowerCase().includes(q) || p.fulfillment.toLowerCase().includes(q)
      );
    }
    return items;
  }, [localized.prophecies, prophecyFilter, search]);

  const filteredPsalms = useMemo(() => {
    let items = localized.psalms;
    if (psalmFilter !== "All") {
      items = items.filter((p) => p.category === psalmFilter);
    }
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(
        (p) => p.title.toLowerCase().includes(q) || p.theme.toLowerCase().includes(q) || String(p.number).includes(q)
      );
    }
    return items;
  }, [localized.psalms, psalmFilter, search]);

  const filteredChildren = useMemo(() => {
    if (!search) return localized.children;
    const q = search.toLowerCase();
    return localized.children.filter(
      (c) => c.name.toLowerCase().includes(q) || c.mother.toLowerCase().includes(q)
    );
  }, [localized.children, search]);

  const fulfilledCount = localized.prophecies.filter((p) => p.status === "Fulfilled").length;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-8" data-testid="david-page">
      <EditModeToggle />

      <div className="text-center space-y-3">
        <div className="flex justify-center">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
            <Crown className="w-7 h-7 text-primary" />
          </div>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-foreground tracking-tight" data-testid="text-david-title">
          <EditableText pageId="david" sectionId="title" defaultValue={t.david.title} />
        </h1>
        <p className="font-sans text-sm text-muted-foreground max-w-xl mx-auto leading-relaxed" data-testid="text-david-subtitle">
          <EditableText pageId="david" sectionId="subtitle" defaultValue={t.david.subtitle} />
        </p>

        <div className="flex justify-center gap-6 pt-2">
          <div className="text-center">
            <p className="font-serif text-2xl font-bold text-primary">{localized.prophecies.length}</p>
            <p className="text-[11px] font-sans text-muted-foreground">{t.david.prophecies}</p>
          </div>
          <div className="text-center">
            <p className="font-serif text-2xl font-bold text-primary">{localized.psalms.length}</p>
            <p className="text-[11px] font-sans text-muted-foreground">{t.david.psalms}</p>
          </div>
          <div className="text-center">
            <p className="font-serif text-2xl font-bold text-primary">{localized.children.length}</p>
            <p className="text-[11px] font-sans text-muted-foreground">{t.david.children}</p>
          </div>
        </div>

        <blockquote className="font-serif text-sm italic text-muted-foreground max-w-lg mx-auto border-l-2 border-primary/30 pl-3 text-left" data-testid="text-david-quote">
          <EditableText pageId="david" sectionId="quote" defaultValue={t.david.quote} />
          <span className="block text-[11px] not-italic mt-1 text-muted-foreground/70">— Acts 13:22</span>
        </blockquote>
      </div>

      <div className="flex rounded-xl bg-muted/50 p-1 gap-1" data-testid="david-section-tabs">
        {SECTION_TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              data-testid={`david-tab-${tab.id}`}
              onClick={() => { setSection(tab.id); setSearch(""); }}
              className={cn(
                "flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-sans font-medium transition-colors",
                section === tab.id
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="w-4 h-4" />
              <span className="hidden sm:inline">{sectionLabels[tab.id]}</span>
            </button>
          );
        })}
      </div>

      {(section === "prophecies" || section === "psalms") && (
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              data-testid="david-search"
              placeholder={t.david.searchPlaceholder.replace("{section}", sectionLabels[section])}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 font-sans text-sm"
            />
          </div>

          {section === "prophecies" && (
            <div className="flex gap-2 flex-wrap">
              {["All", "Fulfilled", "Unfulfilled", "Messianic", "Suffering", "Kingdom", "Covenant", "Judgment"].map((f) => (
                <button
                  key={f}
                  data-testid={`david-prophecy-filter-${f}`}
                  onClick={() => setProphecyFilter(f)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-sans font-medium transition-colors border",
                    prophecyFilter === f
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-card border-border/50 text-muted-foreground hover:text-foreground"
                  )}
                >
                  {f === "All" ? t.david.all : (prophecyStatusLabels[f] || prophecyCategoryLabels[f] || f)}
                </button>
              ))}
            </div>
          )}

          {section === "psalms" && (
            <div className="flex gap-2 flex-wrap">
              {["All", "Praise", "Lament", "Thanksgiving", "Royal", "Wisdom", "Penitential", "Messianic", "Imprecatory"].map((f) => (
                <button
                  key={f}
                  data-testid={`david-psalm-filter-${f}`}
                  onClick={() => setPsalmFilter(f)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-sans font-medium transition-colors border",
                    psalmFilter === f
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-card border-border/50 text-muted-foreground hover:text-foreground"
                  )}
                >
                  {f === "All" ? t.david.all : (psalmCategoryLabels[f] || f)}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {section === "children" && search === "" && null}
      {section === "children" && (
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            data-testid="david-search-children"
            placeholder={t.david.searchPlaceholder.replace("{section}", sectionLabels[section])}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 font-sans text-sm"
          />
        </div>
      )}

      {section === "prophecies" && (
        <div className="space-y-3">
          <p className="text-xs font-sans text-muted-foreground">
            {t.david.showing} {filteredProphecies.length} {t.david.ofTotal} {localized.prophecies.length} — {fulfilledCount} {t.david.fulfilled.toLowerCase()}
          </p>
          {filteredProphecies.map((p, i) => (
            <ProphecyCard key={i} prophecy={p} />
          ))}
          {filteredProphecies.length === 0 && (
            <p className="text-center text-sm text-muted-foreground py-8">{t.david.noResults}</p>
          )}
        </div>
      )}

      {section === "psalms" && (
        <div className="space-y-3">
          <p className="text-xs font-sans text-muted-foreground">
            {t.david.showing} {filteredPsalms.length} {t.david.ofTotal} {localized.psalms.length}
          </p>
          {filteredPsalms.map((p) => (
            <PsalmCard key={p.number} psalm={p} />
          ))}
          {filteredPsalms.length === 0 && (
            <p className="text-center text-sm text-muted-foreground py-8">{t.david.noResults}</p>
          )}
        </div>
      )}

      {section === "children" && (
        <div className="space-y-3">
          <div className="flex gap-3">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm bg-amber-500/30 border border-amber-500/50" />
              <span className="text-[11px] font-sans text-muted-foreground">{t.david.bornInHebron}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm bg-blue-500/30 border border-blue-500/50" />
              <span className="text-[11px] font-sans text-muted-foreground">{t.david.bornInJerusalem}</span>
            </div>
          </div>
          {filteredChildren.map((c, i) => (
            <ChildCard key={i} child={c} index={i} />
          ))}
          {filteredChildren.length === 0 && (
            <p className="text-center text-sm text-muted-foreground py-8">{t.david.noResults}</p>
          )}
        </div>
      )}
    </div>
  );
}
