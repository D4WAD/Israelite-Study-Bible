import { useState } from "react";
import {
  useGeseniusReference,
  useHatchRedpathReference,
  useThayerReference,
  type ScholarlyReferenceResponse,
} from "@/hooks/use-reference";
import { AlertTriangle, BookText, ChevronDown, ChevronUp, ExternalLink, Loader2 } from "lucide-react";

function ReferenceCard({
  reference,
  isLoading,
  isError,
  title,
  loadingLabel,
  unavailableLabel,
  testId,
  compact,
}: {
  reference: ScholarlyReferenceResponse | null | undefined;
  isLoading: boolean;
  isError: boolean;
  title: string;
  loadingLabel: string;
  unavailableLabel: string;
  testId: string;
  compact: boolean;
}) {
  const [expanded, setExpanded] = useState(true);
  const pad = compact ? "px-3 py-2.5" : "px-4 py-3";
  const textSize = compact ? "text-xs" : "text-sm";

  if (!expanded) {
    return (
      <button
        onClick={() => setExpanded(true)}
        data-testid={`button-${testId}`}
        className={`w-full flex items-center gap-2 rounded-lg border border-amber-200/60 dark:border-amber-700/40 bg-amber-50/60 dark:bg-amber-950/30 ${pad} text-left hover:bg-amber-100/80 dark:hover:bg-amber-900/40 transition-colors group`}
      >
        <BookText className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
        <span className={`font-sans ${textSize} font-semibold text-amber-800 dark:text-amber-300 group-hover:underline`}>
          {title}
        </span>
        <ChevronDown className="w-3.5 h-3.5 text-amber-600/60 dark:text-amber-400/60 ml-auto" />
      </button>
    );
  }

  return (
    <div className="rounded-lg border border-amber-200/60 dark:border-amber-700/40 bg-amber-50/50 dark:bg-amber-950/20 overflow-hidden">
      <button
        onClick={() => setExpanded(false)}
        className={`w-full flex items-center gap-2 ${pad} border-b border-amber-200/40 dark:border-amber-700/30 hover:bg-amber-100/60 dark:hover:bg-amber-900/30 transition-colors`}
      >
        <BookText className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
        <span className={`font-sans ${textSize} font-semibold text-amber-800 dark:text-amber-300`}>
          {title}
        </span>
        {reference?.verification === "verified-transcription" && (
          <span className="rounded-full bg-emerald-100 dark:bg-emerald-900/40 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
            Verified source
          </span>
        )}
        {reference?.verification === "ocr-draft" && (
          <span className="rounded-full bg-amber-100 dark:bg-amber-900/50 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:text-amber-300">
            OCR draft
          </span>
        )}
        <ChevronUp className="w-3.5 h-3.5 text-amber-600/60 dark:text-amber-400/60 ml-auto" />
      </button>
      <div className={pad}>
        {isLoading ? (
          <div className="flex items-center gap-2 py-2">
            <Loader2 className="w-4 h-4 animate-spin text-amber-600 dark:text-amber-400" />
            <span className={`font-sans ${textSize} text-amber-700 dark:text-amber-300`}>
              {loadingLabel}
            </span>
          </div>
        ) : isError || !reference ? (
          <p className={`font-sans ${textSize} text-muted-foreground italic py-1`}>
            {unavailableLabel}
          </p>
        ) : (
          <div className="space-y-3">
            {reference.matchKind === "headword-occurrence" && (
              <div className="inline-flex rounded-full border border-amber-300/60 dark:border-amber-700/60 bg-amber-100/70 dark:bg-amber-950/50 px-2 py-1 font-sans text-[10px] font-semibold uppercase tracking-wide text-amber-900 dark:text-amber-200">
                Exact headword occurrence
              </div>
            )}
            {reference.warning && (
              <div className={`flex gap-2 rounded-md border border-amber-300/60 dark:border-amber-700/60 bg-amber-100/70 dark:bg-amber-950/50 p-2 font-sans ${textSize} text-amber-900 dark:text-amber-200`}>
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{reference.warning}</span>
              </div>
            )}
            {reference.content ? (
              <p
                className={`font-serif ${textSize} text-foreground/85 leading-relaxed whitespace-pre-line`}
                data-testid={`text-${testId}`}
              >
                {reference.content}
              </p>
            ) : (
              <p className={`font-sans ${textSize} text-muted-foreground italic`}>
                {unavailableLabel}
              </p>
            )}
            <div className={`border-t border-amber-200/50 dark:border-amber-700/30 pt-2 font-sans ${compact ? "text-[11px]" : "text-xs"} text-muted-foreground`}>
              <p className="font-medium text-foreground/80">{reference.sourceTitle}</p>
              <p>{reference.edition} · {reference.license}</p>
              <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
                <a
                  href={reference.pageUrl || reference.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                >
                  {reference.pageUrl ? "Verify on scanned page" : "Open source volume"}
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href={reference.licenseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary hover:underline"
                >
                  Rights information
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function ScholarlyReferenceSection({
  strongsNumber,
  compact = false,
}: {
  strongsNumber: string;
  compact?: boolean;
}) {
  const isHebrew = strongsNumber.startsWith("H");
  const isGreek = strongsNumber.startsWith("G");
  const gesenius = useGeseniusReference(isHebrew ? strongsNumber : undefined);
  const thayer = useThayerReference(isGreek ? strongsNumber : undefined);
  const hatchRedpath = useHatchRedpathReference(isGreek ? strongsNumber : undefined);

  if (!isHebrew && !isGreek) return null;
  if (isHebrew) {
    return (
      <ReferenceCard
        reference={gesenius.data}
        isLoading={gesenius.isLoading}
        isError={gesenius.isError}
        title="Gesenius' Hebrew-Chaldee Lexicon"
        loadingLabel="Loading the Gesenius source entry..."
        unavailableLabel="No Gesenius OCR match is available for this Hebrew headword."
        testId={`lexicon-${strongsNumber}`}
        compact={compact}
      />
    );
  }

  return (
    <div className="space-y-2">
      <ReferenceCard
        reference={thayer.data}
        isLoading={thayer.isLoading}
        isError={thayer.isError}
        title="Thayer's Greek-English Lexicon"
        loadingLabel="Loading the verified Thayer entry..."
        unavailableLabel="No Thayer entry is available for this Greek Strong's number."
        testId={`lexicon-${strongsNumber}`}
        compact={compact}
      />
      <ReferenceCard
        reference={hatchRedpath.data}
        isLoading={hatchRedpath.isLoading}
        isError={hatchRedpath.isError}
        title="Hatch–Redpath Septuagint Concordance"
        loadingLabel="Searching the public-domain Hatch–Redpath source..."
        unavailableLabel="No dependable Hatch–Redpath OCR match was found. The source volume is linked below."
        testId={`hatch-redpath-${strongsNumber}`}
        compact={compact}
      />
    </div>
  );
}