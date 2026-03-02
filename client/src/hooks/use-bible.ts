import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useVersion } from "@/lib/version-context";

export function useBooks() {
  return useQuery({
    queryKey: [api.books.list.path],
    queryFn: async () => {
      const res = await fetch(api.books.list.path);
      if (!res.ok) throw new Error("Failed to fetch books");
      return api.books.list.responses[200].parse(await res.json());
    },
    staleTime: Infinity,
  });
}

export function useChapter(bookId?: number, chapter?: number) {
  const { version, sacredNameStyle, customSacredNames } = useVersion();
  const customKey = sacredNameStyle === "custom" ? JSON.stringify(customSacredNames) : "";
  return useQuery({
    queryKey: ['chapter', bookId, chapter, version, sacredNameStyle, customKey],
    queryFn: async () => {
      if (!bookId || !chapter) return [];
      let url = buildUrl(api.verses.list.path, { bookId, chapter }) + `?version=${version}`;
      if (sacredNameStyle !== "yahawah") {
        url += `&nameStyle=${sacredNameStyle}`;
      }
      if (sacredNameStyle === "custom") {
        if (customSacredNames.god) url += `&cGod=${encodeURIComponent(customSacredNames.god)}`;
        if (customSacredNames.messiah) url += `&cMessiah=${encodeURIComponent(customSacredNames.messiah)}`;
        if (customSacredNames.elohim) url += `&cElohim=${encodeURIComponent(customSacredNames.elohim)}`;
        if (customSacredNames.israel) url += `&cIsrael=${encodeURIComponent(customSacredNames.israel)}`;
      }
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch chapter");
      return api.verses.list.responses[200].parse(await res.json());
    },
    enabled: !!bookId && !!chapter,
  });
}

export function useSearchVerses(query: string) {
  return useQuery({
    queryKey: [api.verses.search.path, query],
    queryFn: async () => {
      if (!query.trim()) return [];
      const url = `${api.verses.search.path}?query=${encodeURIComponent(query)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to search verses");
      return api.verses.search.responses[200].parse(await res.json());
    },
    enabled: query.trim().length > 2,
  });
}
