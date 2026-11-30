import OpenAI from "openai";
import { pool } from "./db";

const STUDY_MODEL = "gpt-5-mini";
const PROMPT_VERSION = "sourced-lexicon-v3-usage-outline";
const SOURCE_FETCH_TIMEOUT_MS = 60_000;
const MAX_SOURCE_BYTES = 16 * 1024 * 1024;
const MAX_CANDIDATES = 8;
const DAILY_GENERATION_LIMIT = 20;
const NEGATIVE_CACHE_TTL_MS = 5 * 60 * 1_000;
const GENERATION_SLOT_WAIT_MS = 30_000;
const GENERATION_ADVISORY_LOCKS = [7_430_211, 7_430_212];

export type LexiconWorkId = "gesenius" | "thayer" | "hatch-redpath";

type StrongsEntryForStudy = {
  strongsNumber: string;
  originalWord: string;
  definition: string;
  gloss: string | null;
  partOfSpeech: string | null;
  pronunciation: string | null;
  etymology: string | null;
  language: string;
};

type SourcePart = {
  label: string;
  textUrl: string;
  detailsUrl: string;
  maxBytes?: number;
};

type ReferenceWork = {
  id: LexiconWorkId;
  title: string;
  edition: string;
  publicationYear: number;
  sourceVersion: string;
  rights: string;
  summaryKind: "lexicon" | "concordance";
  parts: SourcePart[];
};

type SourceDocument = {
  part: SourcePart;
  lines: string[];
  normalizedLines: string[];
  normalizedText: string;
};

type SourceCandidate = {
  sourcePart: SourcePart;
  excerpt: string;
  lineStart: number;
  lineEnd: number;
  score: number;
};

export type LexiconStudyReference = {
  work: LexiconWorkId;
  title: string;
  edition: string;
  publicationYear: number;
  sourceVersion: string;
  sourceUrl: string;
  rights: string;
  status: "available" | "unavailable";
  aiSummary: string | null;
  biblicalUsageOutline: string[] | null;
  sourceExcerpt: string | null;
  sourcePart: string | null;
  sourceLineStart: number | null;
  sourceLineEnd: number | null;
  confidence: "high" | "medium" | "low" | null;
  generatedAt: string | null;
  model: string | null;
  notice: string;
  unavailableReason: string | null;
};

export type LexiconStudyResponse = {
  strongsNumber: string;
  originalWord: string;
  references: LexiconStudyReference[];
};

const REFERENCE_WORKS: Record<LexiconWorkId, ReferenceWork> = {
  gesenius: {
    id: "gesenius",
    title: "Gesenius's Hebrew and Chaldee Lexicon to the Old Testament Scriptures",
    edition: "Public-domain 1894 edition",
    publicationYear: 1894,
    sourceVersion: "internet-archive-gesenius-1894-djvu-ocr",
    rights: "Public Domain Mark 1.0",
    summaryKind: "lexicon",
    parts: [
      {
        label: "1894 edition",
        detailsUrl:
          "https://archive.org/details/gesenius-a-hebrew-and-english-lexicon-of-the-old-testament-1894",
        textUrl:
          "https://archive.org/download/gesenius-a-hebrew-and-english-lexicon-of-the-old-testament-1894/Gesenius%2C%20A%20Hebrew%20and%20English%20Lexicon%20of%20the%20Old%20Testament%20%281894%29_djvu.txt",
      },
    ],
  },
  thayer: {
    id: "thayer",
    title: "Thayer's Greek-English Lexicon of the New Testament",
    edition: "Original public-domain 1889 edition",
    publicationYear: 1889,
    sourceVersion: "internet-archive-thayer-1889-djvu-ocr",
    rights: "Public domain work (published 1889)",
    summaryKind: "lexicon",
    parts: [
      {
        label: "1889 edition",
        detailsUrl: "https://archive.org/details/greekenglishlexi00grimuoft",
        textUrl:
          "https://archive.org/download/greekenglishlexi00grimuoft/greekenglishlexi00grimuoft_djvu.txt",
      },
    ],
  },
  "hatch-redpath": {
    id: "hatch-redpath",
    title: "Hatch and Redpath Concordance to the Septuagint",
    edition: "1897 volumes with 1906 supplement",
    publicationYear: 1897,
    sourceVersion: "internet-archive-hatch-redpath-1897-1906-djvu-ocr",
    rights: "Public Domain Mark 1.0",
    summaryKind: "concordance",
    parts: [
      {
        label: "Volume 1 (1897)",
        detailsUrl: "https://archive.org/details/HatchRedpath1",
        textUrl:
          "https://archive.org/download/HatchRedpath1/HatchRedpath1_djvu.txt",
      },
      {
        label: "Volume 2 (1897)",
        detailsUrl: "https://archive.org/details/HatchRedpath2",
        textUrl:
          "https://archive.org/download/HatchRedpath2/HatchRedpath2_djvu.txt",
      },
      {
        label: "Supplement (1906)",
        detailsUrl: "https://archive.org/details/HatchRedpath3",
        textUrl:
          "https://archive.org/download/HatchRedpath3/HatchRedpath3_djvu.txt",
      },
    ],
  },
};

const sourceDocumentCache = new Map<string, Promise<SourceDocument>>();
const generatedReferenceCache = new Map<string, Promise<LexiconStudyReference>>();
let ensureCacheTablePromise: Promise<void> | null = null;

const ENGLISH_STOP_WORDS = new Set([
  "about",
  "after",
  "again",
  "against",
  "also",
  "among",
  "another",
  "because",
  "before",
  "being",
  "between",
  "both",
  "could",
  "definition",
  "especially",
  "from",
  "have",
  "into",
  "more",
  "most",
  "other",
  "properly",
  "same",
  "something",
  "that",
  "their",
  "there",
  "these",
  "they",
  "this",
  "through",
  "used",
  "which",
  "with",
  "would",
]);

function normalizeForSearch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/ς/g, "σ")
    .replace(/[“”‘’`´]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function compactScript(value: string): string {
  return normalizeForSearch(value).replace(/[^\p{L}\p{N}]+/gu, "");
}

function transliterateGreek(value: string): string {
  const map: Record<string, string> = {
    α: "a",
    β: "b",
    γ: "g",
    δ: "d",
    ε: "e",
    ζ: "z",
    η: "e",
    θ: "th",
    ι: "i",
    κ: "k",
    λ: "l",
    μ: "m",
    ν: "n",
    ξ: "x",
    ο: "o",
    π: "p",
    ρ: "r",
    σ: "s",
    τ: "t",
    υ: "u",
    φ: "ph",
    χ: "ch",
    ψ: "ps",
    ω: "o",
  };
  return Array.from(normalizeForSearch(value))
    .map((character) => map[character] ?? character)
    .join("")
    .replace(/[^a-z]/g, "");
}

function greekOcrShape(value: string): string {
  const map: Record<string, string> = {
    α: "a",
    β: "b",
    γ: "y",
    δ: "d",
    ε: "e",
    ζ: "z",
    η: "n",
    θ: "o",
    ι: "i",
    κ: "k",
    λ: "a",
    μ: "m",
    ν: "v",
    ξ: "x",
    ο: "o",
    π: "r",
    ρ: "p",
    σ: "s",
    τ: "t",
    υ: "v",
    φ: "f",
    χ: "x",
    ψ: "y",
    ω: "w",
  };
  return Array.from(normalizeForSearch(value))
    .map((character) => map[character] ?? character)
    .join("")
    .replace(/[^a-z]/g, "");
}

function getSearchKeys(entry: StrongsEntryForStudy): string[] {
  const keys = new Set<string>();
  const compactOriginal = compactScript(entry.originalWord);
  if (compactOriginal.length >= 2) keys.add(compactOriginal);

  if (entry.strongsNumber.startsWith("G")) {
    const transliteration = transliterateGreek(entry.originalWord);
    const ocrShape = greekOcrShape(entry.originalWord);
    if (transliteration.length >= 3) keys.add(transliteration);
    if (ocrShape.length >= 3) keys.add(ocrShape);
    if (ocrShape.startsWith("r") && ocrShape.length >= 3) {
      keys.add(`t${ocrShape.slice(1).replace("a", "o")}`);
    }
  }

  return Array.from(keys);
}

function getEnglishTerms(entry: StrongsEntryForStudy): string[] {
  const source = [
    entry.definition,
    entry.gloss,
    entry.partOfSpeech,
    entry.etymology,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const terms = source.match(/[a-z][a-z'-]{3,}/g) ?? [];
  const unique = Array.from(new Set(terms))
    .map((term) => term.replace(/^['-]+|['-]+$/g, ""))
    .filter(
      (term) =>
        term.length >= 4 &&
        !ENGLISH_STOP_WORDS.has(term) &&
        !/^(hebrew|greek|aramaic|chaldee|strong)$/.test(term),
    )
    .sort((a, b) => b.length - a.length);

  return unique.slice(0, 24);
}

async function readResponseWithLimit(
  response: Response,
  maxBytes: number,
): Promise<string> {
  if (!response.body) throw new Error("Source response had no body");
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    totalBytes += value.byteLength;
    if (totalBytes > maxBytes) {
      await reader.cancel();
      throw new Error(`Source exceeded the ${maxBytes}-byte safety limit`);
    }
    chunks.push(value);
  }

  const combined = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder("utf-8").decode(combined);
}

function getSourceDocument(part: SourcePart): Promise<SourceDocument> {
  const cached = sourceDocumentCache.get(part.textUrl);
  if (cached) return cached;

  const pending = (async () => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), SOURCE_FETCH_TIMEOUT_MS);
    try {
      const response = await fetch(part.textUrl, {
        signal: controller.signal,
        headers: {
          Accept: "text/plain",
          "User-Agent": "IsraeliteStudyBible/1.0 sourced-lexicon-reader",
        },
      });
      if (!response.ok) {
        throw new Error(`Source request returned HTTP ${response.status}`);
      }
      const text = await readResponseWithLimit(
        response,
        part.maxBytes ?? MAX_SOURCE_BYTES,
      );
      const lines = text.replace(/\r\n?/g, "\n").split("\n");
      const normalizedLines = lines.map(normalizeForSearch);
      return {
        part,
        lines,
        normalizedLines,
        normalizedText: normalizedLines.join("\n"),
      };
    } finally {
      clearTimeout(timeout);
    }
  })().catch((error) => {
    sourceDocumentCache.delete(part.textUrl);
    throw error;
  });

  sourceDocumentCache.set(part.textUrl, pending);
  return pending;
}

function scoreExcerpt(
  normalizedExcerpt: string,
  searchKeys: string[],
  englishTerms: string[],
  document: SourceDocument,
): number {
  let score = 0;
  for (const key of searchKeys) {
    if (normalizedExcerpt.replace(/[^\p{L}\p{N}]+/gu, "").includes(key)) {
      score += 110;
    } else if (normalizedExcerpt.includes(key)) {
      score += 70;
    }
  }

  for (const term of englishTerms) {
    if (!normalizedExcerpt.includes(term)) continue;
    const approximateOccurrences =
      document.normalizedText.split(term).length - 1;
    const rarityWeight =
      approximateOccurrences <= 12 ? 4 : approximateOccurrences <= 60 ? 2 : 1;
    score += Math.min(term.length, 12) * rarityWeight;
  }

  if (/\b(lex\.|root|proper name|pr\. n\.|verb|noun|adjective|adverb)\b/.test(normalizedExcerpt)) {
    score += 8;
  }
  return score;
}

export function findSourceCandidates(
  document: SourceDocument,
  entry: StrongsEntryForStudy,
): SourceCandidate[] {
  const searchKeys = getSearchKeys(entry);
  const englishTerms = getEnglishTerms(entry);
  const centers = new Map<number, number>();

  for (let index = 0; index < document.normalizedLines.length; index += 1) {
    const normalizedLine = document.normalizedLines[index];
    const compactLine = normalizedLine.replace(/[^\p{L}\p{N}]+/gu, "");
    const lineTokens = new Set(normalizedLine.match(/[\p{L}\p{N}]+/gu) ?? []);
    const exactHeadword = searchKeys.some((key) => lineTokens.has(key));
    const containsHeadword = searchKeys.some(
      (key) => compactLine.includes(key) || normalizedLine.includes(key),
    );
    if (containsHeadword) {
      const looksLikePrintedPageHeader =
        normalizedLine.length < 28 &&
        Array.from(lineTokens).some((token) => /^\d+$/.test(token));
      const lexicalHeading =
        exactHeadword &&
        !looksLikePrintedPageHeader &&
        (/\b(constr|suf|plur|dual|masc|fem|root|verb|noun|adj|gen|fen|dat|acc|nom)\b/.test(
          normalizedLine,
        ) ||
          /^[\p{L}\p{N}' -]{2,32}$/u.test(normalizedLine));
      centers.set(index, lexicalHeading ? 1_500 : exactHeadword ? 180 : 0);
      continue;
    }
    let termHits = 0;
    for (const term of englishTerms.slice(0, 16)) {
      if (normalizedLine.includes(term)) termHits += 1;
    }
    if (termHits >= 2) centers.set(index, termHits * 4);
  }

  if (centers.size === 0) {
    for (let index = 0; index < document.normalizedLines.length; index += 1) {
      if (
        englishTerms
          .slice(0, 8)
          .some((term) => document.normalizedLines[index].includes(term))
      ) {
        centers.set(index, 0);
      }
    }
  }

  const candidates = Array.from(centers.entries()).map(([center, seedScore]) => {
    const lineStart = Math.max(0, center - 12);
    const lineEnd = Math.min(document.lines.length - 1, center + 55);
    const excerpt = document.lines.slice(lineStart, lineEnd + 1).join("\n").trim();
    const normalizedExcerpt = document.normalizedLines
      .slice(lineStart, lineEnd + 1)
      .join(" ");
    return {
      sourcePart: document.part,
      excerpt: excerpt.slice(0, 5_000),
      lineStart: lineStart + 1,
      lineEnd: lineEnd + 1,
      score:
        seedScore +
        scoreExcerpt(
          normalizedExcerpt,
          searchKeys,
          englishTerms,
          document,
        ),
    };
  });

  candidates.sort((a, b) => b.score - a.score);
  const selected: SourceCandidate[] = [];
  for (const candidate of candidates) {
    if (
      selected.some(
        (existing) =>
          existing.sourcePart.textUrl === candidate.sourcePart.textUrl &&
          candidate.lineStart <= existing.lineEnd + 8 &&
          candidate.lineEnd >= existing.lineStart - 8,
      )
    ) {
      continue;
    }
    selected.push(candidate);
    if (selected.length >= MAX_CANDIDATES) break;
  }
  return selected;
}

async function ensureCacheTable(): Promise<void> {
  if (!ensureCacheTablePromise) {
    ensureCacheTablePromise = pool
      .query(`
        CREATE TABLE IF NOT EXISTS lexicon_study_summaries (
          id SERIAL PRIMARY KEY,
          strongs_number TEXT NOT NULL,
          reference_work TEXT NOT NULL,
          source_version TEXT NOT NULL,
          prompt_version TEXT NOT NULL,
          source_url TEXT NOT NULL,
          source_part TEXT NOT NULL,
          source_excerpt TEXT NOT NULL,
          source_line_start INTEGER NOT NULL,
          source_line_end INTEGER NOT NULL,
          ai_summary TEXT NOT NULL,
          biblical_usage_outline JSONB NOT NULL DEFAULT '[]'::jsonb,
          confidence TEXT NOT NULL,
          model TEXT NOT NULL,
          generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          UNIQUE (strongs_number, reference_work, source_version, prompt_version)
        );
        ALTER TABLE lexicon_study_summaries
          ADD COLUMN IF NOT EXISTS biblical_usage_outline JSONB NOT NULL DEFAULT '[]'::jsonb;
        CREATE TABLE IF NOT EXISTS lexicon_study_rate_limits (
          requester_key TEXT PRIMARY KEY,
          window_start TIMESTAMPTZ NOT NULL,
          request_count INTEGER NOT NULL
        );
      `)
      .then(() => undefined)
      .catch((error) => {
        ensureCacheTablePromise = null;
        throw error;
      });
  }
  return ensureCacheTablePromise;
}

class StudyGenerationRateLimitError extends Error {}
class StudyGenerationCapacityError extends Error {}

async function consumeGenerationAllowance(requesterKey: string): Promise<void> {
  await ensureCacheTable();
  const result = await pool.query<{ request_count: number }>(
    `INSERT INTO lexicon_study_rate_limits
       (requester_key, window_start, request_count)
     VALUES ($1, date_trunc('day', NOW()), 1)
     ON CONFLICT (requester_key) DO UPDATE SET
       request_count = CASE
         WHEN lexicon_study_rate_limits.window_start < date_trunc('day', NOW())
           THEN 1
         ELSE lexicon_study_rate_limits.request_count + 1
       END,
       window_start = CASE
         WHEN lexicon_study_rate_limits.window_start < date_trunc('day', NOW())
           THEN date_trunc('day', NOW())
         ELSE lexicon_study_rate_limits.window_start
       END
     RETURNING request_count`,
    [requesterKey],
  );
  if ((result.rows[0]?.request_count ?? DAILY_GENERATION_LIMIT + 1) > DAILY_GENERATION_LIMIT) {
    throw new StudyGenerationRateLimitError();
  }
}

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function withGlobalGenerationSlot<T>(task: () => Promise<T>): Promise<T> {
  const deadline = Date.now() + GENERATION_SLOT_WAIT_MS;
  while (Date.now() < deadline) {
    const client = await pool.connect();
    let acquiredLock: number | null = null;
    try {
      for (const lockId of GENERATION_ADVISORY_LOCKS) {
        const result = await client.query<{ acquired: boolean }>(
          "SELECT pg_try_advisory_lock($1) AS acquired",
          [lockId],
        );
        if (result.rows[0]?.acquired) {
          acquiredLock = lockId;
          break;
        }
      }
      if (acquiredLock !== null) {
        try {
          return await task();
        } finally {
          await client.query("SELECT pg_advisory_unlock($1)", [acquiredLock]);
        }
      }
    } finally {
      client.release();
    }
    await wait(250);
  }
  throw new StudyGenerationCapacityError();
}

function unavailableReference(
  work: ReferenceWork,
  reason: string,
): LexiconStudyReference {
  return {
    work: work.id,
    title: work.title,
    edition: work.edition,
    publicationYear: work.publicationYear,
    sourceVersion: work.sourceVersion,
    sourceUrl: work.parts[0].detailsUrl,
    rights: work.rights,
    status: "unavailable",
    aiSummary: null,
    biblicalUsageOutline: null,
    sourceExcerpt: null,
    sourcePart: null,
    sourceLineStart: null,
    sourceLineEnd: null,
    confidence: null,
    generatedAt: null,
    model: null,
    notice:
      "No AI text is shown without a matching passage from the cited public-domain source.",
    unavailableReason: reason,
  };
}

async function readCachedReference(
  entry: StrongsEntryForStudy,
  work: ReferenceWork,
): Promise<LexiconStudyReference | null> {
  await ensureCacheTable();
  const result = await pool.query<{
    source_url: string;
    source_part: string;
    source_excerpt: string;
    source_line_start: number;
    source_line_end: number;
    ai_summary: string;
    biblical_usage_outline: unknown;
    confidence: "high" | "medium" | "low";
    model: string;
    generated_at: Date;
  }>(
    `SELECT source_url, source_part, source_excerpt, source_line_start,
            source_line_end, ai_summary, biblical_usage_outline,
            confidence, model, generated_at
       FROM lexicon_study_summaries
      WHERE strongs_number = $1
        AND reference_work = $2
        AND source_version = $3
        AND prompt_version = $4
      LIMIT 1`,
    [entry.strongsNumber, work.id, work.sourceVersion, PROMPT_VERSION],
  );
  const cached = result.rows[0];
  if (!cached) return null;

  return {
    work: work.id,
    title: work.title,
    edition: work.edition,
    publicationYear: work.publicationYear,
    sourceVersion: work.sourceVersion,
    sourceUrl: cached.source_url,
    rights: work.rights,
    status: "available",
    aiSummary: cached.ai_summary,
    biblicalUsageOutline: Array.isArray(cached.biblical_usage_outline)
      ? cached.biblical_usage_outline.filter(
          (item): item is string => typeof item === "string" && item.trim().length > 0,
        )
      : [],
    sourceExcerpt: cached.source_excerpt,
    sourcePart: cached.source_part,
    sourceLineStart: cached.source_line_start,
    sourceLineEnd: cached.source_line_end,
    confidence: cached.confidence,
    generatedAt: cached.generated_at.toISOString(),
    model: cached.model,
    notice:
      "AI-generated study summary grounded in the cited public-domain OCR passage; it is not a quotation from the reference work.",
    unavailableReason: null,
  };
}

export function parseModelJson(raw: string): {
  available: boolean;
  evidenceIndex: number | null;
  summary: string;
  biblicalUsageOutline: string[];
  confidence: "high" | "medium" | "low";
} | null {
  const match = raw.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    const parsed = JSON.parse(match[0]);
    const confidence = ["high", "medium", "low"].includes(parsed.confidence)
      ? parsed.confidence
      : "low";
    const biblicalUsageOutline = Array.isArray(parsed.biblicalUsageOutline)
      ? parsed.biblicalUsageOutline
          .filter((item: unknown): item is string => typeof item === "string")
          .map((item: string) => item.trim())
          .filter(Boolean)
          .slice(0, 6)
      : [];
    return {
      available: parsed.available === true,
      evidenceIndex: Number.isInteger(parsed.evidenceIndex)
        ? parsed.evidenceIndex
        : null,
      summary: typeof parsed.summary === "string" ? parsed.summary.trim() : "",
      biblicalUsageOutline,
      confidence,
    };
  } catch {
    return null;
  }
}

async function writeCachedReference(
  entry: StrongsEntryForStudy,
  work: ReferenceWork,
  candidate: SourceCandidate,
  summary: string,
  biblicalUsageOutline: string[],
  confidence: "high" | "medium" | "low",
): Promise<LexiconStudyReference> {
  await ensureCacheTable();
  const generatedAt = new Date();
  await pool.query(
    `INSERT INTO lexicon_study_summaries (
       strongs_number, reference_work, source_version, prompt_version,
       source_url, source_part, source_excerpt, source_line_start,
       source_line_end, ai_summary, biblical_usage_outline,
       confidence, model, generated_at
     ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
     ON CONFLICT (strongs_number, reference_work, source_version, prompt_version)
     DO UPDATE SET
       source_url = EXCLUDED.source_url,
       source_part = EXCLUDED.source_part,
       source_excerpt = EXCLUDED.source_excerpt,
       source_line_start = EXCLUDED.source_line_start,
       source_line_end = EXCLUDED.source_line_end,
       ai_summary = EXCLUDED.ai_summary,
       biblical_usage_outline = EXCLUDED.biblical_usage_outline,
       confidence = EXCLUDED.confidence,
       model = EXCLUDED.model,
       generated_at = EXCLUDED.generated_at`,
    [
      entry.strongsNumber,
      work.id,
      work.sourceVersion,
      PROMPT_VERSION,
      candidate.sourcePart.detailsUrl,
      candidate.sourcePart.label,
      candidate.excerpt,
      candidate.lineStart,
      candidate.lineEnd,
      summary,
      JSON.stringify(biblicalUsageOutline),
      confidence,
      STUDY_MODEL,
      generatedAt,
    ],
  );

  return {
    work: work.id,
    title: work.title,
    edition: work.edition,
    publicationYear: work.publicationYear,
    sourceVersion: work.sourceVersion,
    sourceUrl: candidate.sourcePart.detailsUrl,
    rights: work.rights,
    status: "available",
    aiSummary: summary,
    biblicalUsageOutline,
    sourceExcerpt: candidate.excerpt,
    sourcePart: candidate.sourcePart.label,
    sourceLineStart: candidate.lineStart,
    sourceLineEnd: candidate.lineEnd,
    confidence,
    generatedAt: generatedAt.toISOString(),
    model: STUDY_MODEL,
    notice:
      "AI-generated study summary grounded in the cited public-domain OCR passage; it is not a quotation from the reference work.",
    unavailableReason: null,
  };
}

async function generateUncachedReference(
  entry: StrongsEntryForStudy,
  work: ReferenceWork,
): Promise<LexiconStudyReference> {
  if (
    !process.env.AI_INTEGRATIONS_OPENAI_API_KEY ||
    !process.env.AI_INTEGRATIONS_OPENAI_BASE_URL
  ) {
    return unavailableReference(work, "The AI study-summary service is not configured.");
  }

  let documents: SourceDocument[];
  const sourceResults = await Promise.allSettled(work.parts.map(getSourceDocument));
  documents = sourceResults.flatMap((result) =>
    result.status === "fulfilled" ? [result.value] : [],
  );
  for (const result of sourceResults) {
    if (result.status === "rejected") {
      console.error(
        `[lexicon-study] Failed to retrieve part of ${work.id}:`,
        result.reason?.message,
      );
    }
  }
  if (documents.length === 0) {
    return unavailableReference(
      work,
      "The public-domain source could not be retrieved right now.",
    );
  }

  const candidates = documents
    .flatMap((document) => findSourceCandidates(document, entry))
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_CANDIDATES);

  if (candidates.length === 0) {
    return unavailableReference(
      work,
      "No matching passage was found in the pinned source OCR.",
    );
  }

  const evidenceText = candidates
    .map(
      (candidate, index) =>
        `[EVIDENCE ${index}]
Source part: ${candidate.sourcePart.label}
OCR lines: ${candidate.lineStart}-${candidate.lineEnd}
${candidate.excerpt}`,
    )
    .join("\n\n---\n\n");

  const sourceBehavior =
    work.summaryKind === "concordance"
      ? "This work is a concordance, not a dictionary. Summarize only the occurrence/reference information and textual notes visible in the selected evidence. Do not invent a lexical definition."
      : "Summarize the lexical senses, derivation, and usage distinctions visible in the selected evidence.";

  try {
    const openai = new OpenAI({
      apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
      baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
    });
    const completion = await openai.chat.completions.create({
      model: STUDY_MODEL,
      messages: [
        {
          role: "system",
          content: `You verify OCR passages from public-domain biblical reference works and produce grounded study summaries.

Return only JSON with this exact shape:
{"available":boolean,"evidenceIndex":number|null,"summary":string,"biblicalUsageOutline":string[],"confidence":"high"|"medium"|"low"}

Rules:
- Select evidence only if it is clearly the entry for the requested original-language headword, allowing obvious OCR corruption.
- A passing mention, cross-reference inside another entry, index hit, or merely similar English gloss is not enough.
- Base every statement in the summary on the selected evidence. Do not add theology, modern scholarship, or facts from memory.
- The supplied Strong's fields are matching aids only. Do not import details from them into the summary unless the selected source passage independently states those details.
- Never claim that the AI summary is the source's verbatim text.
- ${sourceBehavior}
- For an available entry, provide 2–5 concise biblicalUsageOutline items that distinguish the principal literal, figurative, grammatical, or contextual uses stated in the selected source passage.
- Do not put a Bible reference in the outline unless that reference is visible in the selected source passage.
- Do not infer a use from the supplied Strong's fields alone. Omit distinctions that are not supported by the selected source passage.
- If no evidence is clearly the matching entry, return available=false, evidenceIndex=null, an empty summary, and an empty biblicalUsageOutline.
- Write an available summary directly, without mentioning an evidence number, candidate, selection process, prompt, or these instructions.
- Keep an available summary between 80 and 150 words and make material OCR uncertainty explicit when relevant.`,
        },
        {
          role: "user",
          content: `Requested reference work: ${work.title}
Strong's number: ${entry.strongsNumber}
Original word: ${entry.originalWord}
Language: ${entry.language}
Existing Strong's gloss: ${entry.gloss || ""}
Existing Strong's definition: ${entry.definition}
Part of speech: ${entry.partOfSpeech || ""}
Etymology: ${entry.etymology || ""}

Candidate passages from the cited source:

${evidenceText}`,
        },
      ],
      max_completion_tokens: 1_500,
      reasoning_effort: "minimal",
    });

    const raw = completion.choices[0]?.message?.content || "";
    const decision = parseModelJson(raw);
    if (
      !decision?.available ||
      decision.evidenceIndex === null ||
      !decision.summary ||
      decision.biblicalUsageOutline.length === 0 ||
      !candidates[decision.evidenceIndex]
    ) {
      return unavailableReference(
        work,
        "The source OCR did not contain a sufficiently reliable matching entry.",
      );
    }

    return await writeCachedReference(
      entry,
      work,
      candidates[decision.evidenceIndex],
      decision.summary,
      decision.biblicalUsageOutline,
      decision.confidence,
    );
  } catch (error: any) {
    console.error(
      `[lexicon-study] Failed to generate ${work.id} summary:`,
      error?.message,
    );
    return unavailableReference(
      work,
      "The grounded AI summary could not be generated right now.",
    );
  }
}

async function generateReference(
  entry: StrongsEntryForStudy,
  work: ReferenceWork,
  requesterKey?: string,
): Promise<LexiconStudyReference> {
  const cached = await readCachedReference(entry, work);
  if (cached) return cached;
  if (!requesterKey) {
    return unavailableReference(
      work,
      "Sign in to generate a new source-grounded study summary.",
    );
  }

  try {
    return await withGlobalGenerationSlot(async () => {
      const cachedAfterWaiting = await readCachedReference(entry, work);
      if (cachedAfterWaiting) return cachedAfterWaiting;
      await consumeGenerationAllowance(requesterKey);
      return generateUncachedReference(entry, work);
    });
  } catch (error) {
    if (error instanceof StudyGenerationRateLimitError) {
      return unavailableReference(
        work,
        "The daily study-summary generation limit has been reached. Cached summaries remain available.",
      );
    }
    if (error instanceof StudyGenerationCapacityError) {
      return unavailableReference(
        work,
        "Study summaries are busy being generated. Please try this entry again shortly.",
      );
    }
    throw error;
  }
}

function getGeneratedReference(
  entry: StrongsEntryForStudy,
  work: ReferenceWork,
  requesterKey?: string,
): Promise<LexiconStudyReference> {
  const key = `${entry.strongsNumber}:${work.id}:${work.sourceVersion}:${PROMPT_VERSION}:${requesterKey || "anonymous"}`;
  const cached = generatedReferenceCache.get(key);
  if (cached) return cached;

  const pending = generateReference(entry, work, requesterKey)
    .then((reference) => {
      if (reference.status === "unavailable") {
        const timer = setTimeout(() => {
          if (generatedReferenceCache.get(key) === pending) {
            generatedReferenceCache.delete(key);
          }
        }, NEGATIVE_CACHE_TTL_MS);
        timer.unref();
      }
      return reference;
    })
    .catch((error) => {
      generatedReferenceCache.delete(key);
      throw error;
    });
  generatedReferenceCache.set(key, pending);
  return pending;
}

export async function getLexiconStudyResponse(
  entry: StrongsEntryForStudy,
  requesterKey?: string,
): Promise<LexiconStudyResponse> {
  const workIds: LexiconWorkId[] = entry.strongsNumber.startsWith("H")
    ? ["gesenius"]
    : entry.strongsNumber.startsWith("G")
      ? ["thayer", "hatch-redpath"]
      : [];

  const references = await Promise.all(
    workIds.map((workId) =>
      getGeneratedReference(entry, REFERENCE_WORKS[workId], requesterKey),
    ),
  );

  return {
    strongsNumber: entry.strongsNumber,
    originalWord: entry.originalWord,
    references,
  };
}