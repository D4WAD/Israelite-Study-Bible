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
