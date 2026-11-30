import { customResponseFetch as fetch } from "@workspace/api-client-react";
import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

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

export function useStrongsUsage(strongsNumber?: string) {
  return useQuery({
    queryKey: [api.strongs.usage.path, strongsNumber],
    queryFn: async () => {
      if (!strongsNumber) return null;
      const url = buildUrl(api.strongs.usage.path, { strongsNumber });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch Strong's usage");
      return api.strongs.usage.responses[200].parse(await res.json());
    },
    enabled: !!strongsNumber,
    staleTime: Infinity,
  });
}

export type LexiconStudyReference = {
  work: "gesenius" | "thayer" | "hatch-redpath";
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

export function useLexiconStudySummaries(strongsNumber?: string) {
  const isSupported = /^[HG]\d+$/i.test(strongsNumber || "");
  return useQuery({
    queryKey: ["/api/strongs/study-summaries", strongsNumber],
    queryFn: async () => {
      if (!strongsNumber) return null;
      const res = await fetch(
        `/api/strongs/${encodeURIComponent(strongsNumber)}/study-summaries`,
      );
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch sourced lexicon summaries");
      return (await res.json()) as LexiconStudyResponse;
    },
    enabled: !!strongsNumber && isSupported,
    staleTime: Infinity,
  });
}

export function useGeseniusDefinition(strongsNumber?: string) {
  const isHebrew = strongsNumber?.startsWith("H");
  return useQuery({
    queryKey: ['/api/strongs/gesenius', strongsNumber],
    queryFn: async () => {
      if (!strongsNumber) return null;
      const res = await fetch(`/api/strongs/${strongsNumber}/gesenius`);
      if (!res.ok) return null;
      const data = await res.json();
      return data.geseniusDefinition as string | null;
    },
    enabled: !!strongsNumber && !!isHebrew,
    staleTime: Infinity,
  });
}

export function useGreekLexiconDefinition(strongsNumber?: string) {
  const isGreek = strongsNumber?.startsWith("G");
  return useQuery({
    queryKey: ['/api/strongs/greek-lexicon', strongsNumber],
    queryFn: async () => {
      if (!strongsNumber) return null;
      const res = await fetch(`/api/strongs/${strongsNumber}/greek-lexicon`);
      if (!res.ok) return null;
      const data = await res.json();
      return data.greekLexiconDefinition as string | null;
    },
    enabled: !!strongsNumber && !!isGreek,
    staleTime: Infinity,
  });
}

export function useLexiconDefinition(strongsNumber?: string) {
  const isHebrew = strongsNumber?.startsWith("H");
  const isGreek = strongsNumber?.startsWith("G");
  const gesenius = useGeseniusDefinition(isHebrew ? strongsNumber : undefined);
  const greek = useGreekLexiconDefinition(isGreek ? strongsNumber : undefined);
  if (isHebrew) return gesenius;
  if (isGreek) return greek;
  return { data: null, isLoading: false, isError: false } as const;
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
    queryKey: [api.verses.search.path, "preview", query],
    queryFn: async () => {
      if (!query.trim()) return [];
      const params = new URLSearchParams({ query, limit: "50", offset: "0" });
      const url = `${api.verses.search.path}?${params}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to search verses");
      return api.verses.search.responses[200].parse(await res.json()).results;
    },
    enabled: enabled && query.trim().length > 1,
  });
}
