import { useState, useEffect, type ReactNode } from "react";
import {
  useStrongs,
  useSearchStrongs,
  useStrongsVerses,
  useGeseniusReference,
  useThayerReference,
  useHatchRedpathReference,
  type ScholarlyReferenceResponse,
} from "@/hooks/use-reference";
import { useVersion } from "@/lib/version-context";
import { useLanguage } from "@/lib/i18n";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Search,
  Hash,
  BookText,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Loader2,
} from "lucide-react";
import { parseDefinition } from "@/lib/strongs-utils";
import { getLanguage, LANG_STYLES } from "@/lib/strongs-utils";
import { transliterate, PRONUNCIATION_GUIDES } from "@/lib/transliterate";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { getStrongsStudyLabels } from "@/components/strongs-study-layout";
import "./strongs-console.css";

// ── helpers ──────────────────────────────────────────────────────────────────

function isStrongsNumber(val: string) {
  return /^[HhGg]\d+$/.test(val.trim());
}

// ── Badge ─────────────────────────────────────────────────────────────────────

function ConsoleBadge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "verified" | "warning" | "source";
}) {
  return (
    <span className={`src-badge${tone !== "neutral" ? ` src-badge--${tone}` : ""}`}>
      {children}
    </span>
  );
}

// ── Section band ─────────────────────────────────────────────────────────────

function Band({ id, title, caption }: { id: string; title: string; caption?: string }) {
  return (
    <div className="src-band">
      <h2 id={id} className="src-band-title">{title}</h2>
      {caption && <span className="src-band-caption">{caption}</span>}
    </div>
  );
}

// ── Scholarly reference card ──────────────────────────────────────────────────

function ScholarlyCard({
  reference,
  isLoading,
  isError,
  title,
  loadingLabel,
  unavailableLabel,
  testId,
  defaultExpanded = true,
}: {
  reference: ScholarlyReferenceResponse | null | undefined;
  isLoading: boolean;
  isError: boolean;
  title: string;
  loadingLabel: string;
  unavailableLabel: string;
  testId: string;
  defaultExpanded?: boolean;
}) {
  const [open, setOpen] = useState(defaultExpanded);
  const contentId = `${testId}-content`;

  // verification label
  const verificationLabel = reference?.verification === "verified-transcription"
    ? "Verified transcription"
    : reference?.verification === "ocr-draft"
      ? "OCR draft"
      : null;

  const verificationTone: "verified" | "warning" | "neutral" =
    reference?.verification === "verified-transcription"
      ? "verified"
      : reference?.verification === "ocr-draft"
        ? "warning"
        : "neutral";

  return (
    <div className="src-panel" data-testid={testId}>
      {/* collapsed header */}
      <button
        type="button"
        aria-expanded={open}
        aria-controls={contentId}
        data-testid={`button-${testId}`}
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center gap-2 px-3 py-2.5 text-left hover:bg-primary/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
        <BookText className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
        <span className="flex-1 font-sans text-sm font-semibold text-foreground min-w-0 truncate">
          {reference?.sourceTitle || title}
        </span>
        {reference?.status === "source_only" && (
          <ConsoleBadge>Source only</ConsoleBadge>
        )}
        {reference?.status === "unavailable" && (
          <ConsoleBadge tone="warning">Unavailable</ConsoleBadge>
        )}
        {verificationLabel && (
          <ConsoleBadge tone={verificationTone}>{verificationLabel}</ConsoleBadge>
        )}
        {open ? (
          <ChevronUp className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />
        ) : (
          <ChevronDown className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />
        )}
      </button>

      {open && (
        <div id={contentId} className="src-panel-body border-t border-border">
          {isLoading ? (
            <div className="flex items-center gap-2 py-2">
              <Loader2 className="w-4 h-4 animate-spin text-primary" aria-hidden="true" />
              <span className="font-sans text-sm text-muted-foreground">{loadingLabel}</span>
            </div>
          ) : isError || !reference ? (
            <p className="font-sans text-sm text-muted-foreground italic">{unavailableLabel}</p>
          ) : (
            <>
              {/* source header */}
              <div className="src-source-header">
                <div className="src-source-title-group">
                  <span className="src-source-eyebrow">Scholarly reference record</span>
                  <p className="src-source-title">{reference.sourceTitle}</p>
                </div>
              </div>

              {/* matchKind tag */}
              {reference.matchKind === "headword-occurrence" && (
                <ConsoleBadge tone="warning">Exact headword occurrence</ConsoleBadge>
              )}
              {reference.matchKind === "verified-scan-page" && (
                <ConsoleBadge tone="verified">Verified scan page</ConsoleBadge>
              )}
              {reference.matchKind === "entry-heading" && (
                <ConsoleBadge tone="verified">Entry heading match</ConsoleBadge>
              )}

              {/* warning */}
              {(reference.warning || reference.matchKind === "headword-occurrence") && (
                <div className="src-audit-notice" role="note">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    {reference.matchKind === "headword-occurrence" && (
                      <span className="src-audit-notice-title">No standalone article is claimed</span>
                    )}
                    <span>
                      {reference.warning ||
                        "This record is an exact occurrence of the headword in the source scan, not a standalone lexicon article."}
                    </span>
                  </div>
                </div>
              )}

              {/* Hatch–Redpath note */}
              {reference.sourceId === "hatch-redpath" && (
                <p className="font-sans text-xs text-muted-foreground border-l-2 border-primary/40 pl-2">
                  Hatch–Redpath records Septuagint (LXX) occurrences; it is an occurrence concordance,
                  not a dictionary definition.
                </p>
              )}

              {/* source metadata cells */}
              <div className="src-source-meta">
                <div className="src-source-meta-cell">
                  <span>Record status</span>
                  <strong>
                    {reference.status === "available"
                      ? "Available"
                      : reference.status === "source_only"
                        ? "Source only"
                        : "Unavailable"}
                  </strong>
                </div>
                <div className="src-source-meta-cell">
                  <span>Match / verification</span>
                  <strong>
                    {reference.matchKind === "headword-occurrence"
                      ? "Exact headword occurrence"
                      : reference.matchKind === "verified-scan-page"
                        ? "Verified scan page"
                        : reference.matchKind === "entry-heading"
                          ? "Entry heading"
                          : "—"}
                    {reference.verification ? ` / ${reference.verification === "verified-transcription" ? "Verified transcription" : "OCR draft"}` : ""}
                  </strong>
                </div>
                <div className="src-source-meta-cell">
                  <span>Edition</span>
                  <strong>{reference.edition || "—"}</strong>
                </div>
                <div className="src-source-meta-cell">
                  <span>Rights / license</span>
                  <strong>{reference.license || "—"}</strong>
                </div>
                <div className="src-source-meta-cell">
                  <span>Record scope</span>
                  <strong>
                    {reference.matchKind === "headword-occurrence"
                      ? `${reference.headword || ""} headword occurrence`
                      : reference.headword
                        ? `${reference.headword} entry`
                        : "—"}
                  </strong>
                </div>
              </div>

              {/* links */}
              <div className="src-source-links">
                {(reference.pageUrl || reference.sourceUrl) && (
                  <a
                    href={reference.pageUrl || reference.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {reference.pageUrl ? "Verify on scanned page" : "Open source volume"}
                    {" ↗"}
                  </a>
                )}
                {reference.licenseUrl && (
                  <a href={reference.licenseUrl} target="_blank" rel="noopener noreferrer">
                    Rights information ↗
                  </a>
                )}
                {reference.sourceUrl && reference.pageUrl && (
                  <a href={reference.sourceUrl} target="_blank" rel="noopener noreferrer">
                    Source volume ↗
                  </a>
                )}
              </div>

              {/* transcription content — only when supplied */}
              {reference.status === "source_only" ? (
                <p className="font-sans text-sm text-muted-foreground italic">
                  Source-only record — no OCR transcription is available. Verify via the scan link above.
                </p>
              ) : reference.content ? (
                <section className="src-transcription" aria-labelledby={`${contentId}-transcription`}>
                  <h3 id={`${contentId}-transcription`} className="src-transcription-title">
                    {reference.sourceId === "hatch-redpath"
                      ? "LXX occurrence concordance excerpt"
                      : "Lexicon transcription"}
                  </h3>
                  <p
                    className="src-source-text"
                    data-testid={`text-${testId}`}
                  >
                    {reference.content}
                  </p>
                </section>
              ) : (
                <p className="font-sans text-sm text-muted-foreground italic">{unavailableLabel}</p>
              )}

              {/* footer metadata */}
              <div className="src-source-footer">
                <strong>{reference.sourceTitle}</strong>
                {reference.edition} · {reference.license}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ── Scholarly references section ──────────────────────────────────────────────

function LexiconSources({ strongsNumber }: { strongsNumber: string }) {
  const isHebrew = strongsNumber.startsWith("H");
  const isGreek = strongsNumber.startsWith("G");
  const gesenius = useGeseniusReference(isHebrew ? strongsNumber : undefined);
  const thayer = useThayerReference(isGreek ? strongsNumber : undefined);
  const hatchRedpath = useHatchRedpathReference(isGreek ? strongsNumber : undefined);

  if (!isHebrew && !isGreek) return null;

  if (isHebrew) {
    return (
      <ScholarlyCard
        reference={gesenius.data}
        isLoading={gesenius.isLoading}
        isError={gesenius.isError}
        title="Gesenius' Hebrew-Chaldee Lexicon to the Old Testament"
        loadingLabel="Loading the Gesenius source entry…"
        unavailableLabel="No Gesenius OCR match is available for this Hebrew headword."
        testId={`lexicon-${strongsNumber}`}
        defaultExpanded
      />
    );
  }

  return (
    <div className="space-y-3">
      <ScholarlyCard
        reference={thayer.data}
        isLoading={thayer.isLoading}
        isError={thayer.isError}
        title="Thayer's Greek-English Lexicon"
        loadingLabel="Loading the verified Thayer entry…"
        unavailableLabel="No Thayer entry is available for this Greek Strong's number."
        testId={`lexicon-${strongsNumber}`}
        defaultExpanded
      />
      <ScholarlyCard
        reference={hatchRedpath.data}
        isLoading={hatchRedpath.isLoading}
        isError={hatchRedpath.isError}
        title="Hatch–Redpath · Septuagint Occurrences"
        loadingLabel="Searching the public-domain Hatch–Redpath concordance…"
        unavailableLabel="No dependable Hatch–Redpath OCR match was found. The source volume is linked below."
        testId={`hatch-redpath-${strongsNumber}`}
        defaultExpanded
      />
    </div>
  );
}

// ── Occurrence table ──────────────────────────────────────────────────────────

function OccurrenceTable({
  strongsNumber,
  word,
}: {
  strongsNumber: string;
  word?: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const [, navigate] = useLocation();
  const { data: verses, isLoading } = useStrongsVerses(strongsNumber);
  const { displayBookName } = useVersion();
  const { t } = useLanguage();

  const INITIAL_LIMIT = 6;

  if (isLoading) {
    return (
      <div className="space-y-1">
        {[1, 2, 3].map((i) => (
          <div key={i} className="src-skeleton h-8 w-full" />
        ))}
      </div>
    );
  }

  if (!verses || verses.length === 0) {
    return (
      <p className="font-sans text-sm text-muted-foreground italic">
        No occurrence mappings found for {strongsNumber}.
      </p>
    );
  }

  const shown = expanded ? verses : verses.slice(0, INITIAL_LIMIT);
  const total = verses.length;

  return (
    <>
      <div className="src-table-wrap">
        <table className="src-table" aria-label={`Occurrences of ${strongsNumber}`}>
          <caption className="sr-only">Strong's number {strongsNumber} occurrences</caption>
          <thead>
            <tr>
              <th scope="col">Reference</th>
              <th scope="col">Verse text</th>
            </tr>
          </thead>
          <tbody>
            {shown.map(({ verse, book }) => {
              const refLabel = `${displayBookName(book.name)} ${verse.chapter}:${verse.verse}`;
              const readerHref =
                `/?book=${verse.bookId}&chapter=${verse.chapter}&verse=${verse.verse}` +
                (word ? `&word=${encodeURIComponent(word)}` : "");
              return (
                <tr key={verse.id}>
                  <td colSpan={2} className="src-table-row-cell">
                    <a
                      href={readerHref}
                      data-testid={`verse-result-${verse.id}`}
                      className="src-table-row-link"
                      onClick={(event) => {
                        event.preventDefault();
                        navigate(readerHref);
                      }}
                    >
                      <span className="src-table-ref">{refLabel}</span>
                      <span className="src-table-context">
                        {verse.text.replace(/^#\s*/, "").replace(/\[([^\]]+)\]/g, "$1")}
                      </span>
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="src-occ-footer" data-testid={`strongs-occurrences-${strongsNumber}`}>
        <div>
          Exact {strongsNumber} mappings · <b>{shown.length}</b> of <b>{total}</b> shown
        </div>
        {total > INITIAL_LIMIT && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-widest text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {expanded ? (
              <>
                <ChevronUp className="w-3 h-3" />
                {t.common.showFewer}
              </>
            ) : (
              <>
                <ChevronDown className="w-3 h-3" />
                {t.common.showAll} {total} {t.common.verses?.toLowerCase() ?? "verses"}
              </>
            )}
          </button>
        )}
      </div>
    </>
  );
}

// ── Entry article ─────────────────────────────────────────────────────────────

type EntryData = {
  strongsNumber: string;
  originalWord: string;
  definition: string;
  gloss?: string | null;
  partOfSpeech?: string | null;
  pronunciation?: string | null;
  etymology?: string | null;
  language?: string | null;
  definitionSource?: string | null;
  definitionSourceVersion?: string | null;
};

function EntryArticle({ entry }: { entry: EntryData }) {
  const { t, language } = useLanguage();
  const labels = getStrongsStudyLabels(language);
  const { englishUsage, derivation } = parseDefinition(entry.definition);
  const primaryGloss = entry.gloss || parseDefinition(entry.definition).gloss;

  const originalLanguage = getLanguage(entry.strongsNumber, entry.definition, entry.language);
  const style = LANG_STYLES[originalLanguage];
  const isRTL = originalLanguage === "Hebrew" || originalLanguage === "Aramaic";
  const transliteration = transliterate(entry.originalWord, entry.strongsNumber);
  const pronunciation =
    PRONUNCIATION_GUIDES[entry.strongsNumber] || entry.pronunciation || null;

  // Spanish translation
  const [translated, setTranslated] = useState<{
    definition: string;
    gloss: string;
    etymology: string;
  } | null>(null);
  const [translating, setTranslating] = useState(false);

  useEffect(() => {
    if (language !== "es") {
      setTranslated(null);
      return;
    }
    let cancelled = false;
    (async () => {
      setTranslating(true);
      try {
        const res = await apiRequest("POST", "/api/strongs/translate", {
          strongsNumber: entry.strongsNumber,
          definition: primaryGloss || "",
          gloss: englishUsage || "",
          etymology: entry.etymology || derivation || "",
          targetLanguage: "Spanish",
        });
        const data = await res.json();
        if (!cancelled) setTranslated(data);
      } catch {
        if (!cancelled) setTranslated(null);
      } finally {
        if (!cancelled) setTranslating(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [language, entry.strongsNumber]);

  const displayGloss = translated?.definition || primaryGloss;
  const displayUsage = translated?.gloss || englishUsage;
  const displayEtymology = translated?.etymology || entry.etymology || derivation;

  const occurrences = useStrongsVerses(entry.strongsNumber);
  const occurrenceCount = occurrences.data?.length;
  const occurrenceLoading = occurrences.isLoading;
  const countLabel = occurrenceLoading
    ? "…"
    : occurrenceCount === undefined
      ? "—"
      : `${occurrenceCount} ${occurrenceCount === 1 ? labels.occurrence : labels.occurrences}`;

  const sectionPrefix = `strongs-${entry.strongsNumber.toLowerCase()}`;
  const sectionIds = {
    overview: `${sectionPrefix}-overview`,
    sources: `${sectionPrefix}-sources`,
    occurrences: `${sectionPrefix}-occurrences`,
  };

  return (
    <article
      className="animate-in fade-in slide-in-from-bottom-2 duration-300"
      data-testid={`strongs-entry-${entry.strongsNumber}`}
    >
      {/* ── Hero panel ─────────────────────────────────────────────────────── */}
      <div
        className={`src-panel overflow-hidden ${style.heroBg}`}
        data-testid={`strongs-summary-${entry.strongsNumber}`}
      >
        {/* top label row */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-border/60 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
          <span>{labels.originalLanguage}</span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-primary">
            <Hash className="w-3 h-3" aria-hidden="true" />
            {entry.strongsNumber}
          </span>
        </div>

        {/* word hero */}
        <div className="src-hero">
          <div className="src-hero-word">
            <span className="src-hero-script" dir={isRTL ? "rtl" : "ltr"}>
              {entry.originalWord}
            </span>
            {transliteration && (
              <span className="src-hero-translit">{transliteration}</span>
            )}
            <div className="src-hero-badges">
              <ConsoleBadge tone="source">{originalLanguage}</ConsoleBadge>
              {entry.partOfSpeech && (
                <ConsoleBadge>{entry.partOfSpeech}</ConsoleBadge>
              )}
              <ConsoleBadge tone="verified">{countLabel}</ConsoleBadge>
            </div>
          </div>
          <div className="src-hero-details">
            <p className="src-hero-number">Original language entry</p>
            {primaryGloss && (
              <p className="src-hero-definition">{primaryGloss}</p>
            )}
            {/* metadata grid inside hero */}
            <dl className="src-meta-grid">
              {[
                [labels.transliteration, transliteration || "—"],
                [labels.pronunciation, pronunciation ? `/${pronunciation}/` : "—"],
                [labels.partOfSpeech, entry.partOfSpeech || "—"],
                [labels.rootOrigin, displayEtymology || entry.etymology || "—"],
              ].map(([label, value]) => (
                <div key={label} className="src-meta-cell">
                  <dt className="src-meta-label">{label}</dt>
                  <dd className="src-meta-value">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* section nav */}
        <nav aria-label={labels.studyWorkflow} className="src-section-nav">
          {[
            [sectionIds.overview, labels.overview],
            [sectionIds.sources, labels.sources],
            [sectionIds.occurrences, labels.occurrencesTitle],
          ].map(([id, label]) => (
            <a key={id} href={`#${id}`}>
              {label}
            </a>
          ))}
        </nav>
      </div>

      {/* ── Overview panel ─────────────────────────────────────────────────── */}
      <section
        id={sectionIds.overview}
        className="src-panel"
        aria-labelledby={`${sectionIds.overview}-title`}
        data-testid={`study-section-${sectionIds.overview}`}
      >
        <Band
          id={`${sectionIds.overview}-title`}
          title={labels.overview}
          caption={labels.overviewDescription}
        />
        <div className="src-panel-body">
          {/* translating indicator */}
          {language === "es" && translating && (
            <div className="src-translating">
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              {t.strongs.translating}
            </div>
          )}

          {/* gloss / usage */}
          {(displayUsage || englishUsage) && (
            <div className="src-gloss-grid">
              <div className="src-gloss-cell">
                <span className="src-gloss-label">
                  {translated ? t.strongs.spanish : t.strongs.english} gloss
                </span>
                <strong className="src-gloss-value">{displayUsage}</strong>
              </div>
              <div className="src-gloss-cell">
                <span className="src-gloss-label">Reader note</span>
                <p className="src-gloss-note">
                  The occurrence count reflects exact Strong's number mappings, not inferred
                  English-word matches.
                </p>
              </div>
            </div>
          )}

          {/* definition */}
          {displayGloss && (
            <dl className="src-meta-grid" style={{ gridTemplateColumns: "1fr" }}>
              <div className="src-meta-cell">
                <dt className="src-meta-label">{t.strongs.definition}</dt>
                <dd className="src-meta-value font-normal text-sm">{displayGloss}</dd>
              </div>
            </dl>
          )}

          {/* etymology */}
          {displayEtymology && (
            <dl className="src-meta-grid" style={{ gridTemplateColumns: "1fr" }}>
              <div className="src-meta-cell">
                <dt className="src-meta-label">{t.strongs.etymology}</dt>
                <dd className="src-meta-value font-normal text-sm">{displayEtymology}</dd>
              </div>
            </dl>
          )}

          {/* definition source footer */}
          <p className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground pt-1">
            {t.strongs.source}: {entry.definitionSource || "Strong's Exhaustive Concordance"}
            {entry.definitionSourceVersion ? ` · ${entry.definitionSourceVersion}` : ""}
          </p>
        </div>
      </section>

      {/* ── Lexicon sources panel ─────────────────────────────────────────── */}
      <section
        id={sectionIds.sources}
        className="src-panel"
        aria-labelledby={`${sectionIds.sources}-title`}
        data-testid={`study-section-${sectionIds.sources}`}
      >
        <Band
          id={`${sectionIds.sources}-title`}
          title={labels.sources}
          caption={labels.sourcesDescription}
        />
        <div className="src-panel-body">
          <LexiconSources strongsNumber={entry.strongsNumber} />
        </div>
      </section>

      {/* ── Occurrences panel ────────────────────────────────────────────── */}
      <section
        id={sectionIds.occurrences}
        className="src-panel"
        aria-labelledby={`${sectionIds.occurrences}-title`}
        data-testid={`study-section-${sectionIds.occurrences}`}
      >
        <Band
          id={`${sectionIds.occurrences}-title`}
          title={labels.occurrencesTitle}
          caption={labels.occurrencesDescription}
        />
        <div className="src-panel-body">
          <OccurrenceTable
            strongsNumber={entry.strongsNumber}
            word={englishUsage || entry.gloss || ""}
          />
        </div>
      </section>
    </article>
  );
}

// ── Loading skeleton ───────────────────────────────────────────────────────────

function LoadingSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="src-panel p-0 overflow-hidden">
          <div className="src-band">
            <div className="src-skeleton h-3 w-32" />
          </div>
          <div className="src-panel-body">
            <div className="src-skeleton h-24 w-full" />
            <div className="src-skeleton h-4 w-3/4" />
            <div className="src-skeleton h-4 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Number lookup ─────────────────────────────────────────────────────────────

function NumberLookup({ query }: { query: string }) {
  const { t } = useLanguage();
  const normalized = query.toUpperCase();
  const { data: entry, isLoading, isError } = useStrongs(normalized);

  if (isLoading) return <LoadingSkeleton />;
  if (isError || !entry) {
    return (
      <div className="src-not-found">
        <p className="font-sans text-base text-muted-foreground">
          {t.strongs.noEntryFound}{" "}
          <strong className="text-foreground">{normalized}</strong>.
        </p>
      </div>
    );
  }
  return <EntryArticle entry={entry} />;
}

// ── Word search ───────────────────────────────────────────────────────────────

function WordSearch({ query }: { query: string }) {
  const { t } = useLanguage();
  const { data: results, isLoading } = useSearchStrongs(query);

  if (isLoading) return <LoadingSkeleton />;
  if (!results || results.length === 0) {
    return (
      <div className="src-not-found">
        <p className="font-sans text-base text-muted-foreground">
          {t.strongs.noEntriesFound}{" "}
          <strong className="text-foreground">"{query}"</strong>.
        </p>
      </div>
    );
  }
  return (
    <div>
      <div className="src-status-rule mb-3">
        <span>
          <b>{results.length}</b> {results.length === 1 ? t.common.result : t.common.results}{" "}
          {t.common.resultsFor} &ldquo;{query}&rdquo;
        </span>
      </div>
      <div className="space-y-6">
        {results.map((entry) => (
          <EntryArticle key={entry.strongsNumber} entry={entry} />
        ))}
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function StrongsPage() {
  const { t, language } = useLanguage();
  const labels = getStrongsStudyLabels(language);

  const searchParams = new URLSearchParams(window.location.search);
  const urlVal = searchParams.get("id") || searchParams.get("q") || "";
  const initialVal = urlVal || sessionStorage.getItem("lumina_strongs_query") || "";

  const [inputVal, setInputVal] = useState(initialVal);
  const [committed, setCommitted] = useState(initialVal);

  const looksLikeNumber = isStrongsNumber(inputVal);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const val = inputVal.trim();
    if (!val) return;
    setCommitted(val);
    sessionStorage.setItem("lumina_strongs_query", val);
    const param = isStrongsNumber(val)
      ? `id=${val.toUpperCase()}`
      : `q=${encodeURIComponent(val)}`;
    window.history.pushState({}, "", `/strongs?${param}`);
  };

  const hasQuery = committed.trim().length > 0;
  const searchIsNumber = hasQuery && isStrongsNumber(committed);

  return (
    <div className="flex flex-col min-h-full bg-background w-full src-console">
      {/* ── Page header ─────────────────────────────────────────────────────── */}
      <header className="src-page-header">
        <div className="src-page-header-inner">
          <div className="src-header-row">
            <div>
              <p className="src-kicker">{labels.referenceDesk}</p>
              <h1 className="src-title">
                <span className="src-title-icon" aria-hidden="true">
                  <Hash className="w-5 h-5" />
                </span>
                {t.strongs.title}
              </h1>
              <p className="src-subtitle">{t.strongs.subtitle}</p>
            </div>
            <div className="src-mode-badge" aria-label="Workspace status">
              <span>{labels.auditMode}</span>
              <strong>{labels.sourcesVisible}</strong>
              <span>Corpus</span>
              <strong>Hebrew / Greek</strong>
            </div>
          </div>

          {/* search form */}
          <form
            onSubmit={handleSearch}
            className="src-search-form"
            data-testid="strongs-search-form"
          >
            <label
              htmlFor="strongs-query"
              className="src-kicker"
              style={{ marginBottom: 0 }}
            >
              {t.strongs.lookup ?? "Lookup"}
            </label>
            <div className="src-search-controls">
              <div className="relative flex-1">
                <Input
                  id="strongs-query"
                  type="text"
                  placeholder={t.strongs.searchPlaceholder}
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  data-testid="input-strongs-search"
                  aria-describedby="strongs-lookup-help"
                  className="font-mono text-sm py-5 pr-10 bg-background border-border focus-visible:ring-primary"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">
                  {looksLikeNumber ? (
                    <Hash className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <BookText className="w-4 h-4" aria-hidden="true" />
                  )}
                </div>
              </div>
              <Button
                type="submit"
                size="default"
                className="py-5 px-5 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold whitespace-nowrap"
                data-testid="button-strongs-search"
              >
                <Search className="w-4 h-4 mr-2" aria-hidden="true" />
                {t.common.search}
              </Button>
            </div>
            <span id="strongs-lookup-help" className="src-search-help">
              Number lookup is exact (e.g. H7225, G3056). Word lookup returns a result set.
            </span>
          </form>
        </div>
      </header>

      {/* ── Status rule ─────────────────────────────────────────────────────── */}
      {hasQuery && (
        <div className="src-status-rule">
          <span>
            Showing <b>{committed.toUpperCase()}</b>
          </span>
          <span>Source-aware · auditable</span>
        </div>
      )}

      {/* ── Main content + sidebar ───────────────────────────────────────────── */}
      <main className="flex-1 w-full">
        <div className="src-console-main">
          <div className="src-content grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_220px] gap-8">
            <div>
              {hasQuery ? (
                searchIsNumber ? (
                  <NumberLookup query={committed} />
                ) : (
                  <WordSearch query={committed} />
                )
              ) : (
                <div className="src-empty" data-testid="strongs-empty-state">
                  <Hash className="w-14 h-14 src-empty-icon" aria-hidden="true" />
                  <p className="src-empty-label">{labels.emptyPrompt}</p>
                </div>
              )}
            </div>

            {/* sidebar */}
            <aside
              className="hidden lg:block src-sidebar h-fit sticky top-6"
              data-testid="strongs-study-notes"
            >
              <p className="src-sidebar-kicker">{labels.studyWorkflow}</p>
              <ol className="src-workflow-list" role="list">
                {labels.workflowSteps.map((step, index) => (
                  <li key={step}>
                    <span className="src-workflow-step" aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
}
