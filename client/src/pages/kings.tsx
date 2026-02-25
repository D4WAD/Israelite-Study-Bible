import { useState } from "react";
import { Crown, ChevronDown, ChevronUp, BookOpen, Shield, Scroll } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Link, useLocation } from "wouter";
import {
  UNITED_KINGDOM,
  KINGS_OF_JUDAH,
  KINGS_OF_ISRAEL,
  type King,
} from "@/lib/kings-data";

const BOOK_NAME_TO_ID: Record<string, number> = {
  "Genesis": 1, "Exodus": 2, "Leviticus": 3, "Numbers": 4, "Deuteronomy": 5,
  "Joshua": 6, "Judges": 7, "Ruth": 8, "1 Samuel": 9, "2 Samuel": 10,
  "1 Kings": 11, "2 Kings": 12, "1 Chronicles": 13, "2 Chronicles": 14,
  "Ezra": 15, "Nehemiah": 16, "Esther": 17, "Job": 18, "Psalms": 19,
  "Proverbs": 20, "Ecclesiastes": 21, "Isaiah": 22, "Jeremiah": 23,
  "Lamentations": 24, "Ezekiel": 25, "Daniel": 26, "Hosea": 27,
  "Joel": 28, "Amos": 29, "Obadiah": 30, "Jonah": 31, "Micah": 32,
  "Nahum": 33, "Habakkuk": 34, "Zephaniah": 35, "Haggai": 36,
  "Zechariah": 37, "Malachi": 38, "Matthew": 39, "Mark": 40,
  "Luke": 41, "John": 42, "Acts": 43, "Romans": 44,
};

function parseScriptureRef(ref: string): { bookId: number; chapter: number; verse?: number } | null {
  const firstPart = ref.split(";")[0].trim();

  const match = firstPart.match(/^(\d?\s?[A-Za-z]+(?:\s[A-Za-z]+)?)\s+(\d+)(?::(\d+))?/);
  if (!match) return null;

  const bookName = match[1].trim();
  const chapter = parseInt(match[2], 10);
  const verse = match[3] ? parseInt(match[3], 10) : undefined;

  const bookId = BOOK_NAME_TO_ID[bookName];
  if (!bookId) return null;

  return { bookId, chapter, verse };
}

function CharacterBadge({ character }: { character: King["character"] }) {
  const styles = {
    good: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
    evil: "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30",
    mixed: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
  };
  const labels = { good: "Righteous", evil: "Wicked", mixed: "Mixed" };

  return (
    <Badge variant="outline" className={cn("text-[10px] font-sans font-bold uppercase tracking-wider", styles[character])}>
      {labels[character]}
    </Badge>
  );
}

function ScriptureLink({ reference }: { reference: string }) {
  const [, navigate] = useLocation();
  const parsed = parseScriptureRef(reference);

  const handleClick = () => {
    if (parsed) {
      const params = new URLSearchParams();
      params.set("book", String(parsed.bookId));
      params.set("chapter", String(parsed.chapter));
      if (parsed.verse) params.set("verse", String(parsed.verse));
      navigate(`/?${params.toString()}`);
    }
  };

  return (
    <button
      data-testid={`scripture-ref-${reference}`}
      onClick={parsed ? handleClick : undefined}
      className={cn(
        "inline-block text-xs font-sans bg-primary/5 border border-primary/15 rounded-md px-2 py-0.5 transition-colors",
        parsed
          ? "text-primary hover:underline hover:bg-primary/10 cursor-pointer"
          : "text-muted-foreground cursor-default"
      )}
    >
      {reference}
    </button>
  );
}

function KingCard({ king, index }: { king: King; index: number }) {
  const [expanded, setExpanded] = useState(false);

  const kingdomColors = {
    United: "border-l-amber-500",
    Judah: "border-l-blue-500",
    Israel: "border-l-emerald-500",
  };

  return (
    <div
      data-testid={`king-card-${index}`}
      className={cn(
        "bg-card border border-border/50 rounded-xl overflow-hidden border-l-4 transition-all hover:shadow-md",
        kingdomColors[king.kingdom]
      )}
    >
      <button
        data-testid={`king-toggle-${index}`}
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
              {king.name}
            </h3>
            <CharacterBadge character={king.character} />
          </div>
          <div className="flex items-center gap-3 text-xs font-sans text-muted-foreground flex-wrap">
            <span>{king.reignYears}</span>
            <span className="text-border">|</span>
            <span>{king.reignLength}</span>
          </div>
        </div>

        <div className="flex-shrink-0 mt-1 text-muted-foreground">
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {expanded && (
        <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-0 space-y-4 animate-in fade-in slide-in-from-top-1 duration-200">
          {king.notes && (
            <p className="font-sans text-sm text-foreground/80 italic border-l-2 border-primary/30 pl-3">
              {king.notes}
            </p>
          )}

          {king.prophets.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <Scroll className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-xs font-sans font-semibold uppercase tracking-widest text-muted-foreground">
                  Prophets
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
                  Priests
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
                Scriptures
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
  kings: King[];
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
        {kings.map((king, i) => (
          <KingCard key={king.name} king={king} index={i} />
        ))}
      </div>
    </section>
  );
}

export default function KingsPage() {
  const [activeSection, setActiveSection] = useState<"all" | "united" | "judah" | "israel">("all");

  const totalKings = UNITED_KINGDOM.length + KINGS_OF_JUDAH.length + KINGS_OF_ISRAEL.length;
  const goodKings = [...UNITED_KINGDOM, ...KINGS_OF_JUDAH, ...KINGS_OF_ISRAEL].filter(k => k.character === "good").length;
  const evilKings = [...UNITED_KINGDOM, ...KINGS_OF_JUDAH, ...KINGS_OF_ISRAEL].filter(k => k.character === "evil").length;

  return (
    <div className="flex flex-col min-h-full bg-background p-5 md:p-10 max-w-4xl mx-auto w-full">
      <div className="mb-8 animate-in fade-in slide-in-from-top-4 duration-500">
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-foreground mb-3 flex items-center gap-3">
          <Crown className="w-8 h-8 text-primary" />
          Kings of Israel & Judah
        </h1>
        <p className="font-sans text-muted-foreground leading-relaxed max-w-2xl">
          A chronological listing of every king from the United Monarchy through the fall of Jerusalem,
          with their reign years, prophets who served during their time, and scripture references.
        </p>

        <div className="flex gap-4 mt-5 flex-wrap">
          <div className="flex items-center gap-2 bg-card border border-border/50 rounded-lg px-3 py-2">
            <Crown className="w-4 h-4 text-primary" />
            <span className="text-sm font-sans font-medium text-foreground">{totalKings} Kings</span>
          </div>
          <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2">
            <span className="text-sm font-sans font-medium text-emerald-700 dark:text-emerald-400">{goodKings} Righteous</span>
          </div>
          <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
            <span className="text-sm font-sans font-medium text-red-700 dark:text-red-400">{evilKings} Wicked</span>
          </div>
        </div>
      </div>

      <div className="flex gap-2 mb-8 flex-wrap">
        {[
          { key: "all" as const, label: "All" },
          { key: "united" as const, label: "United Kingdom" },
          { key: "judah" as const, label: "Judah" },
          { key: "israel" as const, label: "Israel" },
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
          title="United Kingdom"
          subtitle="Before the kingdom divided — c. 1050–931 BC"
          kings={UNITED_KINGDOM}
          color="text-amber-500"
          icon={Crown}
        />
      )}

      {(activeSection === "all" || activeSection === "judah") && (
        <KingdomSection
          title="Kingdom of Judah"
          subtitle="Southern kingdom (tribes of Judah & Benjamin) — c. 931–586 BC"
          kings={KINGS_OF_JUDAH}
          color="text-blue-500"
          icon={Shield}
        />
      )}

      {(activeSection === "all" || activeSection === "israel") && (
        <KingdomSection
          title="Kingdom of Israel"
          subtitle="Northern kingdom (ten tribes) — c. 931–722 BC"
          kings={KINGS_OF_ISRAEL}
          color="text-emerald-500"
          icon={Crown}
        />
      )}

      <div className="h-16" />
    </div>
  );
}
