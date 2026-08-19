const THAYER_COMMIT = "a31ff38c40a681ef1029dcc51eb7e7ee3f2ea409";
const THAYER_SOURCE_URL = "https://github.com/EveryPromiseBible/Every-Promise-Thayers";
const THAYER_LICENSE_URL = "https://github.com/EveryPromiseBible/Every-Promise-Thayers/blob/a31ff38c40a681ef1029dcc51eb7e7ee3f2ea409/LICENSE";

const THAYER_FILES = [
  [1, 224, "01-G1-G224.md"],
  [225, 499, "02-G225-G499.md"],
  [500, 745, "03-G500-G745.md"],
  [746, 986, "04-G746-G986.md"],
  [987, 1188, "05-G987-G1188.md"],
  [1189, 1383, "06-G1189-G1383.md"],
  [1384, 1514, "07-G1384-G1514.md"],
  [1515, 1706, "08-G1515-G1706.md"],
  [1707, 1908, "09-G1707-G1908.md"],
  [1909, 2097, "10-G1909-G2097.md"],
  [2098, 2288, "11-G2098-G2288.md"],
  [2289, 2482, "12-G2289-G2482.md"],
  [2483, 2670, "13-G2483-G2670.md"],
  [2671, 2918, "14-G2671-G2918.md"],
  [2919, 3096, "15-G2919-G3096.md"],
  [3097, 3367, "16-G3097-G3367.md"],
  [3368, 3597, "17-G3368-G3597.md"],
  [3598, 3766, "18-G3598-G3766.md"],
  [3767, 3937, "19-G3767-G3937.md"],
  [3938, 4121, "20-G3938-G4121.md"],
  [4122, 4313, "21-G4122-G4313.md"],
  [4314, 4533, "22-G4314-G4533.md"],
  [4534, 4782, "23-G4534-G4782.md"],
  [4783, 5045, "24-G4783-G5045.md"],
  [5046, 5277, "25-G5046-G5277.md"],
  [5278, 5524, "26-G5278-G5524.md"],
  [5525, 5624, "27-G5525-G5624.md"],
] as const;

const GESENIUS_SOURCE = {
  id: "hebrewenglishlex00gese",
  title: "Gesenius' Hebrew and Chaldee Lexicon to the Old Testament Scriptures",
  edition: "Tregelles English translation, 1854",
  sourceUrl: "https://archive.org/details/hebrewenglishlex00gese",
  license: "Public domain (1854 edition), Library of Congress scan",
  licenseUrl: "https://www.loc.gov/free-to-use/",
};

const HATCH_REDPATH_SOURCES = {
  volume1: {
    id: "HatchRedpath1",
    title: "Hatch–Redpath Concordance to the Septuagint, Volume I",
    edition: "Oxford, 1897",
    sourceUrl: "https://archive.org/details/HatchRedpath1",
    license: "Public Domain Mark 1.0",
    licenseUrl: "https://creativecommons.org/publicdomain/mark/1.0/",
  },
  volume2: {
    id: "HatchRedpath2",
    title: "Hatch–Redpath Concordance to the Septuagint, Volume II",
    edition: "Oxford, 1897",
    sourceUrl: "https://archive.org/details/HatchRedpath2",
    license: "Public Domain Mark 1.0",
    licenseUrl: "https://creativecommons.org/publicdomain/mark/1.0/",
  },
} as const;

// These scan leaves were checked against the original page images because OCR
// damaged the printed Hebrew heading and cannot identify it as a heading.
const VERIFIED_GESENIUS_SCAN_PAGES: Record<string, number> = {
  H3027: 391,
  H3068: 400,
};

type ArchiveSource = {
  id: string;
  title: string;
  edition: string;
  sourceUrl: string;
  license: string;
  licenseUrl: string;
};

type ArchiveMatch = {
  text?: string;
  par?: Array<{ page?: number }>;
};

export type ScholarlyReference = {
  status: "available" | "unavailable" | "source_only";
  sourceId: "thayer" | "gesenius" | "hatch-redpath";
  sourceTitle: string;
  edition: string;
  content: string | null;
  headword: string;
  sourceUrl: string;
  pageUrl: string | null;
  pageIndex: number | null;
  license: string;
  licenseUrl: string;
  verification: "verified-transcription" | "ocr-draft";
  matchKind: "entry-heading" | "verified-scan-page" | "headword-occurrence" | null;
  warning: string | null;
};

const thayerFileCache = new Map<string, Promise<Map<string, { headword: string; content: string }>>>();
const archiveLocationCache = new Map<string, Promise<{ host: string; path: string }>>();
const archiveSearchCache = new Map<string, Promise<ArchiveMatch[]>>();
const MAX_ARCHIVE_SEARCH_CACHE_ENTRIES = 50;

function plainMarkdown(value: string): string {
  return value
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/(\*\*|__)(.*?)\1/g, "$2")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^>\s?/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function parseThayerMarkdown(markdown: string): Map<string, { headword: string; content: string }> {
  const entries = new Map<string, { headword: string; content: string }>();
  for (const section of markdown.split(/^---\s*$/gm)) {
    const header = section.match(/^###\s+(.+?)\s*$\n`Strong's (G\d+)`\s*\n/m);
    if (!header || header.index === undefined) continue;
    const content = section.slice(header.index + header[0].length);
    entries.set(header[2], {
      headword: plainMarkdown(header[1]),
      content: plainMarkdown(content),
    });
  }
  return entries;
}

async function loadThayerFile(fileName: string): Promise<Map<string, { headword: string; content: string }>> {
  const cached = thayerFileCache.get(fileName);
  if (cached) return cached;

  const loading = (async () => {
    const url = `https://raw.githubusercontent.com/EveryPromiseBible/Every-Promise-Thayers/${THAYER_COMMIT}/book/${fileName}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
    if (!response.ok) {
      throw new Error(`Thayer source returned HTTP ${response.status}`);
    }
    const entries = parseThayerMarkdown(await response.text());
    if (entries.size < 50) {
      throw new Error(`Thayer source validation failed for ${fileName}`);
    }
    return entries;
  })();
  thayerFileCache.set(fileName, loading);
  return loading;
}

export async function getThayerReference(strongsNumber: string): Promise<ScholarlyReference> {
  const number = Number(strongsNumber.slice(1));
  const range = THAYER_FILES.find(([start, end]) => number >= start && number <= end);
  const unavailable: ScholarlyReference = {
    status: "unavailable",
    sourceId: "thayer",
    sourceTitle: "Thayer's Greek-English Lexicon",
    edition: "Original 1889 edition",
    content: null,
    headword: "",
    sourceUrl: THAYER_SOURCE_URL,
    pageUrl: null,
    pageIndex: null,
    license: "CC0 1.0",
    licenseUrl: THAYER_LICENSE_URL,
    verification: "verified-transcription",
    matchKind: null,
    warning: null,
  };
  if (!range) return unavailable;

  const entries = await loadThayerFile(range[2]);
  const entry = entries.get(`G${number}`);
  if (!entry) return unavailable;
  return {
    ...unavailable,
    status: "available",
    content: entry.content,
    headword: entry.headword,
    matchKind: "entry-heading",
  };
}

function normalizeScriptWord(value: string, script: "hebrew" | "greek"): string {
  const decomposed = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f\u0591-\u05c7\u1ab0-\u1aff\u1dc0-\u1dff\ufe20-\ufe2f]/g, "");
  if (script === "hebrew") {
    return decomposed.replace(/[^\u05D0-\u05EA]/g, "");
  }
  return decomposed
    .toLowerCase()
    .replace(/ς/g, "σ")
    .replace(/[^\u03B1-\u03C9]/g, "");
}

async function getArchiveLocation(itemId: string): Promise<{ host: string; path: string }> {
  const cached = archiveLocationCache.get(itemId);
  if (cached) return cached;
  const loading = (async () => {
    const response = await fetch(`https://archive.org/metadata/${itemId}`, {
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) throw new Error(`Internet Archive metadata returned HTTP ${response.status}`);
    const metadata = await response.json() as { d1?: string; d2?: string; dir?: string };
    const host = metadata.d1 || metadata.d2;
    if (!host || !metadata.dir) throw new Error("Internet Archive item location is incomplete");
    return { host, path: metadata.dir };
  })();
  archiveLocationCache.set(itemId, loading);
  void loading.catch(() => archiveLocationCache.delete(itemId));
  return loading;
}

async function searchArchive(source: ArchiveSource, query: string): Promise<ArchiveMatch[]> {
  const cacheKey = `${source.id}:${query}`;
  const cached = archiveSearchCache.get(cacheKey);
  if (cached) return cached;
  const loading = (async () => {
    const location = await getArchiveLocation(source.id);
    const url = new URL(`https://${location.host}/fulltext/inside.php`);
    url.searchParams.set("item_id", source.id);
    url.searchParams.set("doc", source.id);
    url.searchParams.set("path", location.path);
    url.searchParams.set("q", query);
    const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
    if (!response.ok) throw new Error(`Internet Archive full-text search returned HTTP ${response.status}`);
    const contentLength = Number(response.headers.get("content-length") || 0);
    if (contentLength > 5_000_000) {
      throw new Error("Internet Archive full-text response exceeded the safe size limit");
    }
    const responseText = await response.text();
    if (responseText.length > 5_000_000) {
      throw new Error("Internet Archive full-text response exceeded the safe size limit");
    }
    const data = JSON.parse(responseText) as { matches?: ArchiveMatch[] };
    return Array.isArray(data.matches) ? data.matches : [];
  })();
  if (archiveSearchCache.size >= MAX_ARCHIVE_SEARCH_CACHE_ENTRIES) {
    const oldest = archiveSearchCache.keys().next().value;
    if (oldest) archiveSearchCache.delete(oldest);
  }
  archiveSearchCache.set(cacheKey, loading);
  void loading.catch(() => archiveSearchCache.delete(cacheKey));
  return loading;
}

function cleanArchiveText(value: string): string {
  return value
    .replace(/<\/?IA_FTS_MATCH>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function choosePage(
  matches: ArchiveMatch[],
  query: string,
  script: "hebrew" | "greek",
  options: {
    preferredPage?: number;
    allowMatchedTokenNearStart?: boolean;
    allowAnyExactOccurrence?: boolean;
  } = {},
): {
  page: number;
  content: string;
  matchKind: "entry-heading" | "verified-scan-page" | "headword-occurrence";
} | null {
  const candidates = matches.flatMap((match) => {
    const page = match.par?.find((paragraph) => Number.isInteger(paragraph.page))?.page;
    const sourceText = match.text || "";
    const exactTokenMatches = Array.from(sourceText.matchAll(/<IA_FTS_MATCH>([\s\S]*?)<\/IA_FTS_MATCH>/g))
      .filter((tokenMatch) => normalizeScriptWord(tokenMatch[1], script) === query);
    if (exactTokenMatches.length === 0) return [];
    const text = cleanArchiveText(sourceText);
    if (page === undefined || !text) return [];
    const firstScriptToken = script === "hebrew"
      ? text.match(/[\u05D0-\u05EA][\u0591-\u05F4]*/)
      : text.match(/[\u0370-\u03FF][\u0300-\u036F\u0370-\u03FF]*/);
    const startsWithHeadword = Boolean(
      firstScriptToken
      && (firstScriptToken.index || 0) < 12
      && text.length > 40
      && normalizeScriptWord(firstScriptToken[0], script) === query,
    );
    const matchedTokenNearStart = Boolean(
      options.allowMatchedTokenNearStart
      && exactTokenMatches.some((tokenMatch) => (tokenMatch.index || 0) < 80),
    );
    const isDerivativeReference = /^deriv(?:ative)?\.?\s/i.test(text);
    const isVerifiedPage = page === options.preferredPage;
    if (
      !startsWithHeadword
      && !matchedTokenNearStart
      && !isVerifiedPage
      && !options.allowAnyExactOccurrence
    ) return [];
    return [{
      page,
      text,
      startsWithHeadword,
      matchedTokenNearStart,
      isDerivativeReference,
      isVerifiedPage,
    }];
  });
  if (candidates.length === 0) return null;

  const pages = new Map<number, {
    totalLength: number;
    startsWithHeadword: boolean;
    matchedTokenNearStart: boolean;
    isDerivativeReference: boolean;
    isVerifiedPage: boolean;
  }>();
  for (const candidate of candidates) {
    const page = pages.get(candidate.page) || {
      totalLength: 0,
      startsWithHeadword: false,
      matchedTokenNearStart: false,
      isDerivativeReference: false,
      isVerifiedPage: false,
    };
    page.totalLength += candidate.text.length;
    page.startsWithHeadword ||= candidate.startsWithHeadword;
    page.matchedTokenNearStart ||= candidate.matchedTokenNearStart;
    page.isDerivativeReference ||= candidate.isDerivativeReference;
    page.isVerifiedPage ||= candidate.isVerifiedPage;
    pages.set(candidate.page, page);
  }
  const rankedPages = Array.from(pages.entries()).map(([page, summary]) => ({
    page,
    score:
      (summary.isVerifiedPage ? -2_000_000 : 0)
      + (summary.startsWithHeadword ? -1_000_000 : 0)
      + (summary.isDerivativeReference ? -750_000 : 0)
      + (summary.matchedTokenNearStart ? -500_000 : 0)
      - Math.min(summary.totalLength, 10_000),
  }));
  rankedPages.sort((a, b) => a.score - b.score || a.page - b.page);
  const selectedPage = rankedPages[0].page;
  const paragraphs = candidates
    .filter((candidate) => candidate.page === selectedPage)
    .sort((a, b) => a.page - b.page)
    .map((candidate) => candidate.text)
    .filter((text, index, all) => all.indexOf(text) === index)
    .slice(0, 4);
  const selectedSummary = pages.get(selectedPage)!;
  const matchKind = selectedSummary.isVerifiedPage
    ? "verified-scan-page"
    : selectedSummary.startsWithHeadword
      ? "entry-heading"
      : "headword-occurrence";
  return { page: selectedPage, content: paragraphs.join("\n\n"), matchKind };
}

function ocrUnavailable(sourceId: "gesenius" | "hatch-redpath", source: ArchiveSource, headword: string): ScholarlyReference {
  return {
    status: "unavailable",
    sourceId,
    sourceTitle: source.title,
    edition: source.edition,
    content: null,
    headword,
    sourceUrl: source.sourceUrl,
    pageUrl: null,
    pageIndex: null,
    license: source.license,
    licenseUrl: source.licenseUrl,
    verification: "ocr-draft",
    matchKind: null,
    warning: "The source scan is public domain, but no reliable OCR match was found for this headword.",
  };
}

export async function getGeseniusReference(
  strongsNumber: string,
  originalWord: string,
): Promise<ScholarlyReference> {
  const headword = normalizeScriptWord(originalWord, "hebrew");
  const number = Number(strongsNumber.slice(1));
  if (!headword || !Number.isFinite(number)) {
    return ocrUnavailable("gesenius", GESENIUS_SOURCE, originalWord);
  }

  const matches = await searchArchive(GESENIUS_SOURCE, headword);
  const selected = choosePage(matches, headword, "hebrew", {
    preferredPage: VERIFIED_GESENIUS_SCAN_PAGES[strongsNumber],
    allowMatchedTokenNearStart: true,
    allowAnyExactOccurrence: true,
  });
  if (!selected) return ocrUnavailable("gesenius", GESENIUS_SOURCE, originalWord);

  return {
    status: "available",
    sourceId: "gesenius",
    sourceTitle: GESENIUS_SOURCE.title,
    edition: GESENIUS_SOURCE.edition,
    content: selected.content,
    headword: originalWord,
    sourceUrl: GESENIUS_SOURCE.sourceUrl,
    pageUrl: `${GESENIUS_SOURCE.sourceUrl}/page/n${selected.page}/mode/1up`,
    pageIndex: selected.page,
    license: GESENIUS_SOURCE.license,
    licenseUrl: GESENIUS_SOURCE.licenseUrl,
    verification: "ocr-draft",
    matchKind: selected.matchKind,
    warning: selected.matchKind === "headword-occurrence"
      ? "Internet Archive OCR found this exact Hebrew headword on the linked scan page, but not as a standalone article heading. Gesenius may list it as a derivative or cross-reference; verify the surrounding entry on the scan."
      : "OCR excerpt from the original public-domain scan. Hebrew and Greek characters may contain recognition errors, and the entry may continue on adjacent pages; verify wording on the linked scan page.",
  };
}

function getHatchRedpathVolume(originalWord: string): ArchiveSource {
  const headword = normalizeScriptWord(originalWord, "greek");
  const first = headword.codePointAt(0) || 0;
  return first > 0 && first < "κ".codePointAt(0)!
    ? HATCH_REDPATH_SOURCES.volume1
    : HATCH_REDPATH_SOURCES.volume2;
}

export async function getHatchRedpathReference(
  strongsNumber: string,
  originalWord: string,
): Promise<ScholarlyReference> {
  const source = getHatchRedpathVolume(originalWord);
  const headword = normalizeScriptWord(originalWord, "greek");
  const number = Number(strongsNumber.slice(1));
  if (!headword || !Number.isFinite(number)) {
    return ocrUnavailable("hatch-redpath", source, originalWord);
  }

  const matches = await searchArchive(source, headword);
  const selected = choosePage(matches, headword, "greek", {
    allowMatchedTokenNearStart: true,
  });
  if (!selected) {
    return {
      ...ocrUnavailable("hatch-redpath", source, originalWord),
      status: "source_only",
      warning: "The public-domain source volume is available, but its Greek OCR did not produce a dependable headword match. Use the linked scan rather than treating an English gloss as an LXX alignment.",
    };
  }

  return {
    status: "available",
    sourceId: "hatch-redpath",
    sourceTitle: source.title,
    edition: source.edition,
    content: selected.content,
    headword: originalWord,
    sourceUrl: source.sourceUrl,
    pageUrl: `${source.sourceUrl}/page/n${selected.page}/mode/1up`,
    pageIndex: selected.page,
    license: source.license,
    licenseUrl: source.licenseUrl,
    verification: "ocr-draft",
    matchKind: selected.matchKind,
    warning: "OCR excerpt from the original public-domain concordance. This is an LXX occurrence record, not a dictionary definition, and it may continue on adjacent pages; verify references on the linked scan page.",
  };
}