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
  const { version, sacredNameStyle } = useVersion();
  return useQuery({
    queryKey: ['chapter', bookId, chapter, version, sacredNameStyle],
    queryFn: async () => {
      if (!bookId || !chapter) return [];
      let url = buildUrl(api.verses.list.path, { bookId, chapter }) + `?version=${version}`;
      if (sacredNameStyle !== "yahawah") {
        url += `&nameStyle=${sacredNameStyle}`;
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
