import { useState } from "react";
import { ChevronDown, ChevronUp, BookOpen, CalendarDays, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { FEASTS, type Feast } from "@/lib/feasts-data";
import { ScriptureLink } from "@/components/scripture-link";

function TypeBadge({ type }: { type: Feast["type"] }) {
  const styles = {
    sabbath: "bg-violet-500/15 text-violet-700 dark:text-violet-400 border-violet-500/30",
    spring: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
    fall: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
    other: "bg-sky-500/15 text-sky-700 dark:text-sky-400 border-sky-500/30",
  };
  const labels = { sabbath: "Weekly", spring: "Spring Feast", fall: "Fall Feast", other: "Appointed Time" };

  return (
    <Badge
      variant="outline"
      data-testid={`feast-type-${type}`}
      className={cn("text-[10px] font-sans font-bold uppercase tracking-wider", styles[type])}
    >
      {labels[type]}
    </Badge>
  );
}

function FeastCard({ feast, index }: { feast: Feast; index: number }) {
  const [expanded, setExpanded] = useState(false);

  const typeColors = {
    sabbath: "border-l-violet-500",
    spring: "border-l-emerald-500",
    fall: "border-l-amber-500",
    other: "border-l-sky-500",
  };

  const iconColors = {
    sabbath: "bg-violet-500/15 text-violet-600 dark:text-violet-400",
    spring: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
    fall: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
    other: "bg-sky-500/15 text-sky-600 dark:text-sky-400",
  };

  return (
    <div
      data-testid={`feast-card-${index}`}
      className={cn(
        "bg-card border border-border/50 rounded-xl overflow-hidden border-l-4 transition-all hover:shadow-md",
        typeColors[feast.type]
      )}
    >
      <button
        data-testid={`feast-toggle-${index}`}
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left p-4 sm:p-5 flex items-start gap-3 sm:gap-4"
      >
        <div className="flex-shrink-0 mt-0.5">
          <div className={cn("w-9 h-9 rounded-full flex items-center justify-center", iconColors[feast.type])}>
            <CalendarDays className="w-4 h-4" />
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h3 className="font-serif text-lg font-bold text-foreground leading-tight">
              {feast.name}
            </h3>
            <TypeBadge type={feast.type} />
          </div>
          <div className="flex items-center gap-3 text-xs font-sans text-muted-foreground flex-wrap">
            <span className="italic">{feast.hebrewName}</span>
            <span className="text-border">|</span>
            <span>{feast.date}</span>
          </div>
        </div>

        <div className="flex-shrink-0 mt-1 text-muted-foreground">
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {expanded && (
        <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-0 space-y-4 animate-in fade-in slide-in-from-top-1 duration-200">
          <p className="font-sans text-sm text-foreground/80 leading-relaxed">
            {feast.description}
          </p>

          <div className="flex items-center gap-2 text-xs font-sans text-muted-foreground">
            <CalendarDays className="w-3.5 h-3.5" />
            <span><strong>Duration:</strong> {feast.duration}</span>
          </div>

          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <span className="text-xs font-sans font-semibold uppercase tracking-widest text-muted-foreground">
                Observance
              </span>
            </div>
            <ul className="space-y-1.5 pl-4">
              {feast.observance.map((item, i) => (
                <li key={i} className="font-sans text-sm text-foreground/75 leading-relaxed list-disc">
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {feast.prophetic && (
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <span className="text-xs font-sans font-semibold uppercase tracking-widest text-muted-foreground">
                  Prophetic Significance
                </span>
              </div>
              <p className="font-sans text-sm text-foreground/70 italic border-l-2 border-primary/30 pl-3">
                {feast.prophetic}
              </p>
            </div>
          )}

          {feast.notes && (
            <p className="font-sans text-sm text-foreground/60 italic border-l-2 border-muted-foreground/20 pl-3">
              {feast.notes}
            </p>
          )}

          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <BookOpen className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-xs font-sans font-semibold uppercase tracking-widest text-muted-foreground">
                Scriptures
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {feast.scriptures.map((ref) => (
                <ScriptureLink key={ref} reference={ref} />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function FeastsPage() {
  const [search, setSearch] = useState("");

  const filtered = FEASTS.filter((feast) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      feast.name.toLowerCase().includes(q) ||
      feast.hebrewName.toLowerCase().includes(q) ||
      feast.description.toLowerCase().includes(q) ||
      feast.date.toLowerCase().includes(q) ||
      feast.scriptures.some((s) => s.toLowerCase().includes(q))
    );
  });

  const springFeasts = filtered.filter((f) => f.type === "spring");
  const fallFeasts = filtered.filter((f) => f.type === "fall");
  const sabbath = filtered.filter((f) => f.type === "sabbath");
  const other = filtered.filter((f) => f.type === "other");

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 sm:py-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-foreground mb-2" data-testid="text-feasts-title">
          Feast Days
        </h1>
        <p className="font-sans text-sm text-muted-foreground leading-relaxed" data-testid="text-feasts-subtitle">
          The appointed feasts and holy days of Yahawah — from Leviticus 23 and throughout Scripture
        </p>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          data-testid="input-feast-search"
          placeholder="Search feasts..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 font-sans"
        />
      </div>

      <div className="space-y-8">
        {sabbath.length > 0 && (
          <section>
            <h2 className="font-serif text-xl font-bold text-foreground mb-4 flex items-center gap-2" data-testid="text-section-sabbath">
              <div className="w-2 h-2 rounded-full bg-violet-500" />
              The Weekly Sabbath
            </h2>
            <div className="space-y-3">
              {sabbath.map((feast, i) => (
                <FeastCard key={feast.id} feast={feast} index={FEASTS.indexOf(feast)} />
              ))}
            </div>
          </section>
        )}

        {springFeasts.length > 0 && (
          <section>
            <h2 className="font-serif text-xl font-bold text-foreground mb-4 flex items-center gap-2" data-testid="text-section-spring">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              Spring Feasts
            </h2>
            <div className="space-y-3">
              {springFeasts.map((feast) => (
                <FeastCard key={feast.id} feast={feast} index={FEASTS.indexOf(feast)} />
              ))}
            </div>
          </section>
        )}

        {fallFeasts.length > 0 && (
          <section>
            <h2 className="font-serif text-xl font-bold text-foreground mb-4 flex items-center gap-2" data-testid="text-section-fall">
              <div className="w-2 h-2 rounded-full bg-amber-500" />
              Fall Feasts
            </h2>
            <div className="space-y-3">
              {fallFeasts.map((feast) => (
                <FeastCard key={feast.id} feast={feast} index={FEASTS.indexOf(feast)} />
              ))}
            </div>
          </section>
        )}

        {other.length > 0 && (
          <section>
            <h2 className="font-serif text-xl font-bold text-foreground mb-4 flex items-center gap-2" data-testid="text-section-other">
              <div className="w-2 h-2 rounded-full bg-sky-500" />
              Other Appointed Times
            </h2>
            <div className="space-y-3">
              {other.map((feast) => (
                <FeastCard key={feast.id} feast={feast} index={FEASTS.indexOf(feast)} />
              ))}
            </div>
          </section>
        )}

        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground font-sans">
            No feasts found matching "{search}"
          </div>
        )}
      </div>
    </div>
  );
}
