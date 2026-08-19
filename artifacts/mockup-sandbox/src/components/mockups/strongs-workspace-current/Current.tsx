/**
 * Current Strong's Workspace — faithful baseline extraction
 * Source: client/src/pages/strongs.tsx + client/src/components/strongs-study-layout.tsx
 *         + client/src/components/scholarly-reference-section.tsx
 *
 * All API/router/auth/global-state dependencies are stubbed with static H347 data.
 * Do NOT import from the main app at runtime.
 */
import "./_group.css";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Search,
  Hash,
  BookText,
  BookOpen,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  AlertTriangle,
} from "lucide-react";

// ─── Static H347 (אִיּוֹב — Job) data ───────────────────────────────────────

const H347_ENTRY = {
  strongsNumber: "H347",
  originalWord: "אִיּוֹב",
  definition:
    "Iyowb; from H340; persecuted; Ijob, the patriarch\nKJV: Job.",
  gloss: "Job",
  partOfSpeech: "Proper noun - masculine",
  pronunciation: "ee-yobe",
  etymology: "from H340 (אָיַב — to be an enemy)",
  language: "Hebrew",
  definitionSource: "Strong's Exhaustive Concordance",
  definitionSourceVersion: "1890 public domain",
};

const H347_OCCURRENCE_COUNT = 52;

// 12 representative verses (shown initially; expand reveals remainder)
const H347_VERSES = [
  { id: 1, ref: "Job 1:1", text: "There was a man in the land of Uz, whose name was Job; and that man was perfect and upright…" },
  { id: 2, ref: "Job 1:8", text: "And the LORD said unto Satan, Hast thou considered my servant Job, that there is none like him…" },
  { id: 3, ref: "Job 2:3", text: "And the LORD said unto Satan, Hast thou considered my servant Job, that there is none like him in the earth…" },
  { id: 4, ref: "Job 3:1", text: "After this opened Job his mouth, and cursed his day." },
  { id: 5, ref: "Job 9:1", text: "Then Job answered and said…" },
  { id: 6, ref: "Job 19:25", text: "For I know that my redeemer liveth, and that he shall stand at the latter day upon the earth." },
  { id: 7, ref: "Job 38:1", text: "Then the LORD answered Job out of the whirlwind, and said…" },
  { id: 8, ref: "Job 40:6", text: "Then answered the LORD unto Job out of the whirlwind, and said…" },
  { id: 9, ref: "Job 42:7", text: "…my servant Job hath spoken of me the thing that is right, unlike you." },
  { id: 10, ref: "Job 42:10", text: "And the LORD turned the captivity of Job, when he prayed for his friends…" },
  { id: 11, ref: "Ezek 14:14", text: "Though these three men, Noah, Daniel, and Job, were in it, they should deliver but their own souls…" },
  { id: 12, ref: "Ezek 14:20", text: "Though Noah, Daniel, and Job, were in it, as I live, saith the Lord GOD, they shall deliver neither son nor daughter…" },
];

// Static scholarly reference stubs ──────────────────────────────────────────

const GESENIUS_STUB = {
  sourceId: "gesenius",
  sourceTitle: "Gesenius' Hebrew-Chaldee Lexicon to the Old Testament",
  edition: "1857 (tr. Samuel P. Tregelles) · Public Domain",
  license: "Public Domain",
  licenseUrl: "https://archive.org/about/terms.php",
  sourceUrl:
    "https://archive.org/details/hebrewchaldeelex00geseuoft",
  pageUrl:
    "https://archive.org/details/hebrewchaldeelex00geseuoft/page/33",
  matchKind: "headword-occurrence" as const,
  verification: "ocr-draft" as const,
  status: "ocr-draft",
  warning:
    "OCR draft: machine-read from scanned page. Verify against the linked scan before citing.",
  content:
    "אִיּוֹב m. (from the root אָיַב No. II, i.q. אָיֵב to be hostile, to persecute) persecuted one; hence Job, a patriarch remarkable for his piety and his patient endurance of affliction. Job i. 1 sqq.; Ezek. xiv. 14, 20. Sept. Ἰώβ. Vulg. Job.",
};

// ─── Inlined helpers from strongs-utils ─────────────────────────────────────

function parseDefinition(definition: string) {
  const markerPattern = /(?:^|\n)(KJV|Derivation):\s*/gi;
  const markers = Array.from(definition.matchAll(markerPattern)).map((match) => ({
    name: match[1].toLowerCase(),
    markerStart: match.index ?? 0,
    contentStart: (match.index ?? 0) + match[0].length,
  }));
  const readSection = (name: string): string | null => {
    const markerIndex = markers.findIndex((marker) => marker.name === name);
    if (markerIndex < 0) return null;
    const marker = markers[markerIndex];
    const nextMarker = markers
      .slice(markerIndex + 1)
      .find((candidate) => candidate.markerStart > marker.markerStart);
    const value = definition.slice(marker.contentStart, nextMarker?.markerStart).trim();
    return value || null;
  };
  const firstMarker = markers.reduce(
    (earliest, marker) => Math.min(earliest, marker.markerStart),
    definition.length,
  );
  const gloss = definition.slice(0, firstMarker).trim();
  return {
    gloss,
    englishUsage: readSection("kjv"),
    derivation: readSection("derivation"),
  };
}

type OriginalLanguage = "Hebrew" | "Aramaic" | "Greek";

const LANG_STYLES: Record<OriginalLanguage, { heroBg: string; badge: string }> = {
  Hebrew: {
    heroBg: "bg-amber-50/60 dark:bg-amber-950/20",
    badge: "border-amber-600/40 text-amber-700 bg-amber-50/80",
  },
  Aramaic: {
    heroBg: "bg-violet-50/60",
    badge: "border-violet-600/40 text-violet-700 bg-violet-50/80",
  },
  Greek: {
    heroBg: "bg-blue-50/60",
    badge: "border-blue-600/40 text-blue-700 bg-blue-50/80",
  },
};

// ─── Inlined transliteration (Hebrew only, H347 specific) ───────────────────

function transliterate(word: string, strongsNumber: string): string {
  if (!word) return "";
  // H347 specific: known transliteration
  if (strongsNumber === "H347") return "ʾIyyôb";
  return "";
}

// ─── Labels (English) ────────────────────────────────────────────────────────

const LABELS = {
  originalLanguage: "Original language",
  transliteration: "Transliteration",
  pronunciation: "Pronunciation",
  partOfSpeech: "Part of speech",
  rootOrigin: "Root / origin",
  occurrence: "occurrence",
  occurrences: "occurrences",
  overview: "Overview",
  overviewDescription: "Meaning, usage, and origin from the Strong's entry.",
  sources: "Lexicon sources",
  sourcesDescription: "Auditable text, edition, rights, and source links.",
  occurrencesTitle: "Occurrences",
  occurrencesDescription: "Verses linked to this exact Strong's number.",
  referenceDesk: "Reference desk / original languages",
  auditMode: "Audit mode",
  sourcesVisible: "Sources visible",
  studyWorkflow: "Study workflow",
  workflowSteps: [
    "Start with the exact Strong's number.",
    "Read the original script and gloss before commentary.",
    "Audit every scholarly source and scan link.",
    "Follow occurrences back into the reader.",
  ],
  emptyPrompt: "Enter a Strong's number or English gloss",
};

// ─── StudySection ─────────────────────────────────────────────────────────────

function StudySection({
  id,
  title,
  description,
  icon = "overview",
  compact = false,
  className,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  icon?: "overview" | "sources" | "occurrences";
  compact?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const Icon = icon === "sources" ? BookText : icon === "occurrences" ? BookOpen : Hash;

  return (
    <section
      id={id}
      className={cn(
        "overflow-hidden rounded-xl border border-border/70 bg-card shadow-sm",
        className,
      )}
    >
      <div
        className={cn(
          "flex items-start gap-3 border-b border-border/60 bg-muted/45",
          compact ? "px-3 py-2.5" : "px-4 py-3",
        )}
      >
        <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h3
            className={cn(
              "font-sans font-semibold text-foreground",
              compact ? "text-xs" : "text-sm",
            )}
          >
            {title}
          </h3>
          {description && (
            <p
              className={cn(
                "mt-0.5 font-sans leading-snug text-muted-foreground",
                compact ? "text-[10px]" : "text-xs",
              )}
            >
              {description}
            </p>
          )}
        </div>
      </div>
      <div className={compact ? "p-3" : "p-4 md:p-5"}>{children}</div>
    </section>
  );
}

// ─── StrongsWordSummary ───────────────────────────────────────────────────────

function StrongsWordSummary({
  entry,
  occurrenceCount,
  rootText,
  compact = false,
  sectionIds,
}: {
  entry: typeof H347_ENTRY;
  occurrenceCount?: number;
  rootText?: string | null;
  compact?: boolean;
  sectionIds?: { overview: string; sources: string; occurrences: string };
}) {
  const originalLanguage: OriginalLanguage = "Hebrew";
  const style = LANG_STYLES[originalLanguage];
  const transliteration = transliterate(entry.originalWord, entry.strongsNumber);
  const pronunciation = entry.pronunciation || "—";
  const countLabel =
    occurrenceCount === undefined
      ? "—"
      : `${occurrenceCount} ${occurrenceCount === 1 ? LABELS.occurrence : LABELS.occurrences}`;

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-border/70 bg-card shadow-sm",
        style.heroBg,
      )}
    >
      <div className="flex items-center justify-between gap-3 border-b border-border/50 px-5 py-3 font-mono text-[9px] uppercase tracking-[.16em] text-muted-foreground">
        <span>{LABELS.originalLanguage}</span>
        <span className="inline-flex items-center gap-1.5 font-semibold text-primary">
          <Hash className="h-3 w-3" aria-hidden="true" />
          {entry.strongsNumber}
        </span>
      </div>

      <div className="grid items-center gap-5 px-5 py-6 md:grid-cols-[minmax(180px,.72fr)_minmax(0,1.28fr)]">
        <div className="text-center md:border-r md:border-border/50 md:pr-5">
          <p
            className="font-serif text-5xl leading-none text-foreground md:text-6xl"
            dir="rtl"
          >
            {entry.originalWord}
          </p>
          {transliteration && (
            <p className="mt-2 font-sans text-base italic text-primary">{transliteration}</p>
          )}
          <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
            <Badge variant="outline" className={cn("font-sans text-xs", style.badge)}>
              {originalLanguage}
            </Badge>
            {entry.partOfSpeech && (
              <Badge variant="outline" className="border-border/70 font-sans text-xs text-muted-foreground">
                {entry.partOfSpeech}
              </Badge>
            )}
            <Badge variant="outline" className="border-primary/30 bg-primary/5 font-mono text-xs text-primary">
              <BookOpen className="mr-1 h-3 w-3" aria-hidden="true" />
              {countLabel}
            </Badge>
          </div>
        </div>

        {!compact && (
          <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-border/60 bg-border/60 sm:grid-cols-2">
            {[
              [LABELS.transliteration, transliteration || "—"],
              [LABELS.pronunciation, pronunciation === "—" ? pronunciation : `/${pronunciation}/`],
              [LABELS.partOfSpeech, entry.partOfSpeech || "—"],
              [LABELS.rootOrigin, rootText || entry.etymology || "—"],
            ].map(([label, value]) => (
              <div key={label} className="min-w-0 bg-background/75 px-3 py-2.5">
                <dt className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                  {label}
                </dt>
                <dd className="mt-1 break-words font-sans text-xs font-medium text-foreground" title={value}>
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      {sectionIds && (
        <nav
          aria-label={LABELS.studyWorkflow}
          className="grid grid-cols-3 border-t border-border/50 bg-background/65"
        >
          {[
            [sectionIds.overview, LABELS.overview],
            [sectionIds.sources, LABELS.sources],
            [sectionIds.occurrences, LABELS.occurrencesTitle],
          ].map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className="border-r border-border/50 px-2 py-2.5 text-center font-sans text-[10px] font-semibold text-muted-foreground transition-colors last:border-r-0 hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
            >
              {label}
            </a>
          ))}
        </nav>
      )}
    </div>
  );
}

// ─── ReferenceCard (Gesenius) ─────────────────────────────────────────────────

function GeseniusCard({ defaultExpanded = true }: { defaultExpanded?: boolean }) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const ref = GESENIUS_STUB;
  const pad = "px-4 py-3";
  const textSize = "text-sm";
  const contentId = "gesenius-content-h347";

  if (!expanded) {
    return (
      <div className="overflow-hidden rounded-lg border border-amber-200/60 bg-amber-50/60">
        <button
          onClick={() => setExpanded(true)}
          type="button"
          aria-expanded={false}
          aria-controls={contentId}
          className={`w-full flex items-center gap-2 ${pad} text-left hover:bg-amber-100/80 transition-colors group`}
        >
          <BookText className="w-4 h-4 text-amber-600 shrink-0" />
          <span className={`min-w-0 font-sans ${textSize} font-semibold text-amber-800 group-hover:underline`}>
            Gesenius' Hebrew-Chaldee Lexicon
          </span>
          {ref.verification === "ocr-draft" && (
            <span className="shrink-0 rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] font-semibold text-amber-800">
              OCR
            </span>
          )}
          <ChevronDown className="w-3.5 h-3.5 shrink-0 text-amber-600/60 ml-auto" />
        </button>
        <div className="border-t border-amber-200/40 px-3 py-2 font-sans text-[10px] text-muted-foreground">
          <div className="space-y-2">
            {ref.matchKind === "headword-occurrence" && (
              <span className="inline-flex rounded-full border border-amber-300/60 bg-amber-100/70 px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-wide text-amber-900">
                Exact headword occurrence
              </span>
            )}
            <div>
              <p className="font-medium text-foreground/80">{ref.sourceTitle}</p>
              <p>{ref.edition} · {ref.license}</p>
            </div>
            <div className="flex flex-wrap gap-x-3 gap-y-1">
              <a
                href={ref.pageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
              >
                Verify scan <ExternalLink className="h-2.5 w-2.5" />
              </a>
              <a
                href={ref.licenseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary hover:underline"
              >
                Rights
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-amber-200/60 bg-amber-50/50 overflow-hidden">
      <button
        onClick={() => setExpanded(false)}
        type="button"
        aria-expanded={true}
        aria-controls={contentId}
        className={`w-full flex items-center gap-2 ${pad} border-b border-amber-200/40 hover:bg-amber-100/60 transition-colors`}
      >
        <BookText className="w-4 h-4 text-amber-600 shrink-0" />
        <span className={`font-sans ${textSize} font-semibold text-amber-800`}>
          Gesenius' Hebrew-Chaldee Lexicon
        </span>
        {ref.verification === "ocr-draft" && (
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
            OCR draft
          </span>
        )}
        <ChevronUp className="w-3.5 h-3.5 text-amber-600/60 ml-auto" />
      </button>
      <div id={contentId} className={pad}>
        <div className="space-y-3">
          {ref.matchKind === "headword-occurrence" && (
            <div className="inline-flex rounded-full border border-amber-300/60 bg-amber-100/70 px-2 py-1 font-sans text-[10px] font-semibold uppercase tracking-wide text-amber-900">
              Exact headword occurrence
            </div>
          )}
          {ref.warning && (
            <div className={`flex gap-2 rounded-md border border-amber-300/60 bg-amber-100/70 p-2 font-sans ${textSize} text-amber-900`}>
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{ref.warning}</span>
            </div>
          )}
          {ref.content && (
            <p
              className={`font-serif ${textSize} text-foreground/85 leading-relaxed whitespace-pre-line`}
            >
              {ref.content}
            </p>
          )}
          <div className={`border-t border-amber-200/50 pt-2 font-sans text-xs text-muted-foreground`}>
            <p className="font-medium text-foreground/80">{ref.sourceTitle}</p>
            <p>{ref.edition} · {ref.license}</p>
            <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
              <a
                href={ref.pageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
              >
                Verify on scanned page <ExternalLink className="h-3 w-3" />
              </a>
              <a
                href={ref.licenseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary hover:underline"
              >
                Rights information
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── VerseList ────────────────────────────────────────────────────────────────

function VerseList({ limit = 8 }: { limit?: number }) {
  const [expanded, setExpanded] = useState(false);
  const verses = H347_VERSES;
  const shown = expanded ? verses : verses.slice(0, limit);

  return (
    <div className="pt-2">
      <p className="text-xs font-sans font-semibold uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-1.5">
        <BookOpen className="w-3.5 h-3.5" />
        Verses{" "}
        <span className="font-mono text-primary">{H347_OCCURRENCE_COUNT}</span>
      </p>
      <div className="space-y-2">
        {shown.map((v) => (
          <div
            key={v.id}
            className="w-full text-left rounded-lg bg-background border border-border/50 hover:border-primary/40 hover:bg-primary/5 transition-colors px-3 py-2.5 group cursor-default"
          >
            <span className="block text-xs font-sans font-semibold text-primary mb-0.5">
              {v.ref}
            </span>
            <span className="font-serif text-sm text-foreground/85 leading-snug italic line-clamp-2">
              {v.text}
            </span>
          </div>
        ))}
      </div>
      {verses.length > limit && (
        <button
          onClick={() => setExpanded((v) => !v)}
          className="mt-2 text-xs font-sans text-primary hover:underline flex items-center gap-1"
        >
          {expanded ? (
            <>
              <ChevronUp className="w-3 h-3" /> Show fewer
            </>
          ) : (
            <>
              <ChevronDown className="w-3 h-3" /> Show all {H347_OCCURRENCE_COUNT} verses
            </>
          )}
        </button>
      )}
    </div>
  );
}

// ─── StrongsCard (article) ────────────────────────────────────────────────────

function StrongsCard() {
  const entry = H347_ENTRY;
  const { englishUsage, derivation } = parseDefinition(entry.definition);
  const primaryGloss = entry.gloss || parseDefinition(entry.definition).gloss;
  const displayGloss = primaryGloss;
  const displayUsage = englishUsage;
  const displayEtymology = entry.etymology || derivation;

  const sectionPrefix = `strongs-${entry.strongsNumber.toLowerCase()}`;
  const sectionIds = {
    overview: `${sectionPrefix}-overview`,
    sources: `${sectionPrefix}-sources`,
    occurrences: `${sectionPrefix}-occurrences`,
  };

  return (
    <article
      className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300"
    >
      <StrongsWordSummary
        entry={entry}
        occurrenceCount={H347_OCCURRENCE_COUNT}
        rootText={displayEtymology}
        sectionIds={sectionIds}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(300px,.85fr)] lg:items-start">
        {/* Overview section */}
        <StudySection
          id={sectionIds.overview}
          title={LABELS.overview}
          description={LABELS.overviewDescription}
          className="lg:col-start-1 lg:row-start-1"
        >
          <div className="space-y-4">
            {displayUsage && (
              <div className="rounded-lg bg-primary/10 border border-primary/20 px-4 py-3">
                <p className="text-xs font-sans font-semibold uppercase tracking-widest text-primary/70 mb-1">
                  English
                </p>
                <p className="font-sans text-base font-medium text-foreground">{displayUsage}</p>
              </div>
            )}
            {displayGloss && (
              <div>
                <p className="text-xs font-sans font-semibold uppercase tracking-widest text-muted-foreground mb-1">
                  Definition
                </p>
                <p className="font-sans text-sm text-foreground/90 leading-relaxed">{displayGloss}</p>
              </div>
            )}
            {displayEtymology && (
              <div>
                <p className="text-xs font-sans font-semibold uppercase tracking-widest text-muted-foreground mb-1">
                  Etymology
                </p>
                <p className="font-sans text-sm text-muted-foreground leading-relaxed">{displayEtymology}</p>
              </div>
            )}
            <p className="border-t border-border/50 pt-3 text-[10px] font-sans text-muted-foreground italic">
              Source: {entry.definitionSource}
              {entry.definitionSourceVersion ? ` · ${entry.definitionSourceVersion}` : ""}
            </p>
          </div>
        </StudySection>

        {/* Sources section — right column, spans both rows */}
        <StudySection
          id={sectionIds.sources}
          title={LABELS.sources}
          description={LABELS.sourcesDescription}
          icon="sources"
          className="lg:col-start-2 lg:row-start-1 lg:row-span-2"
        >
          <GeseniusCard defaultExpanded />
        </StudySection>

        {/* Occurrences section */}
        <StudySection
          id={sectionIds.occurrences}
          title={LABELS.occurrencesTitle}
          description={LABELS.occurrencesDescription}
          icon="occurrences"
          className="lg:col-start-1 lg:row-start-2"
        >
          <VerseList />
        </StudySection>
      </div>
    </article>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

function isStrongsNumber(val: string) {
  return /^[HhGg]\d+$/.test(val.trim());
}

export function Current() {
  const [inputVal, setInputVal] = useState("H347");
  const [committed, setCommitted] = useState("H347");

  const looksLikeNumber = isStrongsNumber(inputVal);
  const hasQuery = committed.trim().length > 0;
  const searchIsNumber = hasQuery && isStrongsNumber(committed);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const val = inputVal.trim();
    if (!val) return;
    setCommitted(val);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background w-full" style={{ fontFamily: "var(--font-sans)" }}>
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <header className="border-b border-border/70 bg-card/70">
        <div className="max-w-6xl mx-auto px-5 md:px-10 pt-8 pb-6">
          <div className="flex items-start justify-between gap-6 mb-6">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[.22em] text-primary mb-2">
                {LABELS.referenceDesk}
              </p>
              <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground flex items-center gap-3">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-primary text-primary-foreground">
                  <Hash className="w-5 h-5" />
                </span>
                Strong's Concordance
              </h1>
              <p className="font-sans text-muted-foreground text-sm mt-2 max-w-2xl">
                Search by number (e.g. H7225, G2316) or by English word (e.g. love, grace).
              </p>
            </div>
            <div className="hidden md:block text-right font-mono text-[10px] text-muted-foreground uppercase tracking-widest leading-loose">
              <div>{LABELS.auditMode}</div>
              <div className="text-primary">{LABELS.sourcesVisible}</div>
            </div>
          </div>

          <form onSubmit={handleSearch} className="flex gap-2 max-w-3xl">
            <div className="relative flex-1">
              <Input
                type="text"
                placeholder="Search by number or word..."
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                className="font-mono text-sm py-6 pr-10 bg-background border-border focus-visible:ring-primary shadow-inner"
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
              className="py-6 px-6 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-md transition-all active:scale-95"
            >
              <Search className="w-5 h-5 mr-2" /> Search
            </Button>
          </form>
        </div>
      </header>

      {/* ── Main ───────────────────────────────────────────────────────────── */}
      <main className="flex-1 max-w-6xl mx-auto px-5 md:px-10 py-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_240px] gap-8">
          <div>
            {hasQuery && searchIsNumber ? (
              /* For the sandbox, always show H347 regardless of committed value */
              <StrongsCard />
            ) : hasQuery ? (
              <div className="bg-card/50 border border-border/50 rounded-2xl p-8 text-center">
                <p className="text-lg font-sans text-muted-foreground">
                  Word search results would appear here for{" "}
                  <strong className="text-foreground">"{committed}"</strong>.
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center gap-4 border border-dashed border-border rounded-xl py-24 text-muted-foreground/60">
                <Hash className="w-16 h-16" />
                <p className="font-mono text-xs uppercase tracking-widest text-center px-4">
                  {LABELS.emptyPrompt}
                </p>
              </div>
            )}
          </div>

          {/* ── Study sidebar ── */}
          <aside className="hidden lg:block border-l border-border/60 pl-6 h-fit sticky top-6">
            <p className="font-mono text-[10px] uppercase tracking-[.2em] text-primary mb-3">
              {LABELS.studyWorkflow}
            </p>
            <ol className="space-y-4 text-xs text-muted-foreground leading-relaxed">
              {LABELS.workflowSteps.map((step, index) => (
                <li key={step}>
                  <span className="font-mono text-primary mr-2">{String(index + 1).padStart(2, "0")}</span>
                  {step}
                </li>
              ))}
            </ol>
          </aside>
        </div>
      </main>
    </div>
  );
}
