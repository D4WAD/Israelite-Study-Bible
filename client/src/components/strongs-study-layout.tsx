import type { ReactNode } from "react";
import type { Language } from "@/lib/i18n";
import { Badge } from "@/components/ui/badge";
import { BookOpen, BookText, Hash } from "lucide-react";
import { cn } from "@/lib/utils";
import { getLanguage, LANG_STYLES } from "@/lib/strongs-utils";
import { PRONUNCIATION_GUIDES, transliterate } from "@/lib/transliterate";

export type StrongsStudyEntry = {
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

export function getStrongsStudyLabels(language: Language) {
  if (language === "es") {
    return {
      originalLanguage: "Idioma original",
      transliteration: "Transliteración",
      pronunciation: "Pronunciación",
      partOfSpeech: "Categoría gramatical",
      rootOrigin: "Raíz / origen",
      occurrence: "aparición",
      occurrences: "apariciones",
      overview: "Resumen",
      overviewDescription: "Significado, uso y origen según la entrada de Strong.",
      sources: "Fuentes del léxico",
      sourcesDescription: "Texto verificable, edición, derechos y enlaces a la fuente.",
      sourceStatus: "Estado de las fuentes",
      occurrencesTitle: "Apariciones",
      occurrencesDescription: "Versículos vinculados a este número exacto de Strong.",
      referenceDesk: "Mesa de referencia / idiomas originales",
      auditMode: "Modo de auditoría",
      sourcesVisible: "Fuentes visibles",
      studyWorkflow: "Ruta de estudio",
      workflowSteps: [
        "Comience con el número exacto de Strong.",
        "Lea la escritura original y el significado antes de los comentarios.",
        "Verifique cada fuente académica y enlace al escaneo.",
        "Siga las apariciones de vuelta al lector.",
      ],
      emptyPrompt: "Ingrese un número de Strong o significado en español o inglés",
      inThisVerse: "En este versículo",
      fullStudy: "Abrir estudio completo",
      contextualLookup: "Consulta contextual · fuentes verificables",
    };
  }

  return {
    originalLanguage: "Original language",
    transliteration: "Transliteration",
    pronunciation: "Pronunciation",
    partOfSpeech: "Part of speech",
    rootOrigin: "Root / origin",
    occurrence: "occurrence",
    occurrences: "occurrences",
    overview: "Overview",
    overviewDescription: "Meaning, usage, and origin from the Strong’s entry.",
    sources: "Lexicon sources",
    sourcesDescription: "Auditable text, edition, rights, and source links.",
    sourceStatus: "Source status",
    occurrencesTitle: "Occurrences",
    occurrencesDescription: "Verses linked to this exact Strong’s number.",
    referenceDesk: "Reference desk / original languages",
    auditMode: "Audit mode",
    sourcesVisible: "Sources visible",
    studyWorkflow: "Study workflow",
    workflowSteps: [
      "Start with the exact Strong’s number.",
      "Read the original script and gloss before commentary.",
      "Audit every scholarly source and scan link.",
      "Follow occurrences back into the reader.",
    ],
    emptyPrompt: "Enter a Strong’s number or English gloss",
    inThisVerse: "In this verse",
    fullStudy: "Open full word study",
    contextualLookup: "Contextual lookup · auditable sources",
  };
}

export function StudySection({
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
  children: ReactNode;
}) {
  const Icon = icon === "sources" ? BookText : icon === "occurrences" ? BookOpen : Hash;

  return (
    <section
      id={id}
      data-testid={`study-section-${id}`}
      className={cn("overflow-hidden rounded-xl border border-border/70 bg-card shadow-sm", className)}
    >
      <div className={cn("flex items-start gap-3 border-b border-border/60 bg-muted/45", compact ? "px-3 py-2.5" : "px-4 py-3")}>
        <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h3 className={cn("font-sans font-semibold text-foreground", compact ? "text-xs" : "text-sm")}>{title}</h3>
          {description && (
            <p className={cn("mt-0.5 font-sans leading-snug text-muted-foreground", compact ? "text-[10px]" : "text-xs")}>
              {description}
            </p>
          )}
        </div>
      </div>
      <div className={compact ? "p-3" : "p-4 md:p-5"}>{children}</div>
    </section>
  );
}

export function StrongsWordSummary({
  entry,
  language,
  occurrenceCount,
  occurrenceLoading = false,
  rootText,
  compact = false,
  sectionIds,
}: {
  entry: StrongsStudyEntry;
  language: Language;
  occurrenceCount?: number;
  occurrenceLoading?: boolean;
  rootText?: string | null;
  compact?: boolean;
  sectionIds?: {
    overview: string;
    sources: string;
    occurrences: string;
  };
}) {
  const labels = getStrongsStudyLabels(language);
  const originalLanguage = getLanguage(entry.strongsNumber, entry.definition, entry.language);
  const style = LANG_STYLES[originalLanguage];
  const isRTL = originalLanguage === "Hebrew" || originalLanguage === "Aramaic";
  const transliteration = transliterate(entry.originalWord, entry.strongsNumber);
  const pronunciation = PRONUNCIATION_GUIDES[entry.strongsNumber]
    || entry.pronunciation
    || "—";
  const countLabel = occurrenceLoading
    ? "…"
    : occurrenceCount === undefined
      ? "—"
      : `${occurrenceCount} ${occurrenceCount === 1 ? labels.occurrence : labels.occurrences}`;

  return (
    <div
      data-testid={`strongs-summary-${entry.strongsNumber}`}
      className={cn("overflow-hidden rounded-xl border border-border/70 bg-card shadow-sm", style.heroBg)}
    >
      <div className={cn("flex items-center justify-between gap-3 border-b border-border/50 font-mono uppercase tracking-[.16em] text-muted-foreground", compact ? "px-3 py-2 text-[8px]" : "px-5 py-3 text-[9px]")}>
        <span>{labels.originalLanguage}</span>
        <span className="inline-flex items-center gap-1.5 font-semibold text-primary">
          <Hash className="h-3 w-3" aria-hidden="true" />
          {entry.strongsNumber}
        </span>
      </div>

      <div className={cn("grid items-center", compact ? "gap-2 px-3 py-3" : "gap-5 px-5 py-6 md:grid-cols-[minmax(180px,.72fr)_minmax(0,1.28fr)]")}>
        <div className={compact ? "text-center" : "text-center md:border-r md:border-border/50 md:pr-5"}>
          <p
            className={cn("font-serif leading-none text-foreground", compact ? "text-3xl" : "text-5xl md:text-6xl")}
            dir={isRTL ? "rtl" : "ltr"}
          >
            {entry.originalWord}
          </p>
          {transliteration && (
            <p className={cn("mt-2 font-sans italic text-primary", compact ? "text-xs" : "text-base")}>
              {transliteration}
            </p>
          )}
          <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
            <Badge variant="outline" className={cn("font-sans", compact ? "text-[9px]" : "text-xs", style.badge)}>
              {originalLanguage}
            </Badge>
            {entry.partOfSpeech && (
              <Badge variant="outline" className={cn("border-border/70 font-sans text-muted-foreground", compact ? "text-[9px]" : "text-xs")}>
                {entry.partOfSpeech}
              </Badge>
            )}
            <Badge variant="outline" className={cn("border-primary/30 bg-primary/5 font-mono text-primary", compact ? "text-[9px]" : "text-xs")}>
              <BookOpen className="mr-1 h-3 w-3" aria-hidden="true" />
              {countLabel}
            </Badge>
          </div>
        </div>

        {!compact && (
          <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-border/60 bg-border/60 sm:grid-cols-2">
            {[
              [labels.transliteration, transliteration || "—"],
              [labels.pronunciation, pronunciation === "—" ? pronunciation : `/${pronunciation}/`],
              [labels.partOfSpeech, entry.partOfSpeech || "—"],
              [labels.rootOrigin, rootText || entry.etymology || "—"],
            ].map(([label, value]) => (
              <div key={label} className="min-w-0 bg-background/75 px-3 py-2.5">
                <dt className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">{label}</dt>
                <dd className="mt-1 break-words font-sans text-xs font-medium text-foreground" title={value}>
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      {sectionIds && (
        <nav aria-label={labels.studyWorkflow} className="grid grid-cols-3 border-t border-border/50 bg-background/65">
          {[
            [sectionIds.overview, labels.overview],
            [sectionIds.sources, labels.sources],
            [sectionIds.occurrences, labels.occurrencesTitle],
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