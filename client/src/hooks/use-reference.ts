import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

export type ScholarlyReferenceResponse = {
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

export function useStrongs(strongsNumber?: string) {
  return useQuery({
    queryKey: [api.strongs.get.path, strongsNumber],
    queryFn: async () => {
      if (!strongsNumber) return null;
      const url = buildUrl(api.strongs.get.path, { strongsNumber });
      const res = await fetch(url);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch strongs entry");
      return api.strongs.get.responses[200].parse(await res.json());
    },
    enabled: !!strongsNumber,
  });
}

export function useSearchStrongs(query: string) {
  return useQuery({
    queryKey: [api.strongs.search.path, query],
    queryFn: async () => {
      if (!query.trim()) return [];
      const url = `${api.strongs.search.path}?query=${encodeURIComponent(query)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to search strongs");
      return api.strongs.search.responses[200].parse(await res.json());
    },
    enabled: query.trim().length > 1,
  });
}

export function useStrongsVerses(strongsNumber?: string) {
  return useQuery({
    queryKey: ['/api/strongs/verses', strongsNumber],
    queryFn: async () => {
      if (!strongsNumber) return [];
      const url = buildUrl(api.strongs.verses.path, { strongsNumber });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch strongs verses");
      return api.strongs.verses.responses[200].parse(await res.json());
    },
    enabled: !!strongsNumber,
  });
}

async function fetchScholarlyReference(url: string): Promise<ScholarlyReferenceResponse | null> {
  const res = await fetch(url);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Failed to fetch scholarly reference");
  return await res.json() as ScholarlyReferenceResponse;
}

export function useGeseniusReference(strongsNumber?: string) {
  const isHebrew = strongsNumber?.startsWith("H");
  return useQuery({
    queryKey: ['/api/scholarly-references/gesenius', strongsNumber],
    queryFn: async () => {
      if (!strongsNumber) return null;
      return fetchScholarlyReference(`/api/strongs/${strongsNumber}/gesenius`);
    },
    enabled: !!strongsNumber && !!isHebrew,
    staleTime: 24 * 60 * 60 * 1000,
  });
}

export function useThayerReference(strongsNumber?: string) {
  const isGreek = strongsNumber?.startsWith("G");
  return useQuery({
    queryKey: ['/api/scholarly-references/thayer', strongsNumber],
    queryFn: async () => {
      if (!strongsNumber) return null;
      return fetchScholarlyReference(`/api/strongs/${strongsNumber}/greek-lexicon`);
    },
    enabled: !!strongsNumber && !!isGreek,
    staleTime: 24 * 60 * 60 * 1000,
  });
}

export function useHatchRedpathReference(strongsNumber?: string) {
  const isGreek = strongsNumber?.startsWith("G");
  return useQuery({
    queryKey: ['/api/scholarly-references/hatch-redpath', strongsNumber],
    queryFn: async () => {
      if (!strongsNumber) return null;
      return fetchScholarlyReference(`/api/strongs/${strongsNumber}/hatch-redpath`);
    },
    enabled: !!strongsNumber && !!isGreek,
    staleTime: 24 * 60 * 60 * 1000,
  });
}

export function useDictionary(word?: string) {
  return useQuery({
    queryKey: [api.dictionary.get.path, word],
    queryFn: async () => {
      if (!word) return null;
      const url = buildUrl(api.dictionary.get.path, { word });
      const res = await fetch(url);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch dictionary entry");
      return api.dictionary.get.responses[200].parse(await res.json());
    },
    enabled: !!word,
  });
}

export function useSearchDictionary(query: string) {
  return useQuery({
    queryKey: [api.dictionary.search.path, query],
    queryFn: async () => {
      if (!query.trim()) return [];
      const url = `${api.dictionary.search.path}?query=${encodeURIComponent(query)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to search dictionary");
      return api.dictionary.search.responses[200].parse(await res.json());
    },
    enabled: query.trim().length > 1,
  });
}

export function useVerseSearch(query: string, enabled = true) {
  return useQuery({
    queryKey: [api.verses.search.path, query],
    queryFn: async () => {
      if (!query.trim()) return [];
      const url = `${api.verses.search.path}?query=${encodeURIComponent(query)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to search verses");
      return api.verses.search.responses[200].parse(await res.json());
    },
    enabled: enabled && query.trim().length > 1,
  });
}
