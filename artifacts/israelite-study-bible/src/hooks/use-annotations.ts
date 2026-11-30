import { customResponseFetch as fetch } from "@workspace/api-client-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { buildUrl } from "@shared/routes";
import type { Highlight, Note } from "@shared/schema";

export function useHighlights(bookId?: number, chapter?: number) {
  return useQuery<Highlight[]>({
    queryKey: ['/api/highlights', bookId, chapter],
    queryFn: async () => {
      if (!bookId || !chapter) return [];
      const res = await fetch(`/api/highlights/${bookId}/${chapter}`);
      if (!res.ok) throw new Error("Failed to fetch highlights");
      return res.json();
    },
    enabled: !!bookId && !!chapter,
  });
}

export function useSetHighlight() {
  return useMutation({
    mutationFn: async (data: { bookId: number; chapter: number; verse: number; color: string }) => {
      const res = await apiRequest("POST", "/api/highlights", data);
      return res.json();
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/highlights', variables.bookId, variables.chapter] });
    },
  });
}

export function useRemoveHighlight() {
  return useMutation({
    mutationFn: async (data: { bookId: number; chapter: number; verse: number }) => {
      await apiRequest("DELETE", `/api/highlights/${data.bookId}/${data.chapter}/${data.verse}`);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/highlights', variables.bookId, variables.chapter] });
    },
  });
}

export function useNotes(bookId?: number, chapter?: number) {
  return useQuery<Note[]>({
    queryKey: ['/api/notes', bookId, chapter],
    queryFn: async () => {
      if (!bookId || !chapter) return [];
      const res = await fetch(`/api/notes/${bookId}/${chapter}`);
      if (!res.ok) throw new Error("Failed to fetch notes");
      return res.json();
    },
    enabled: !!bookId && !!chapter,
  });
}

export function useAddNote() {
  return useMutation({
    mutationFn: async (data: { bookId: number; chapter: number; verse: number; content: string }) => {
      const res = await apiRequest("POST", "/api/notes", data);
      return res.json();
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/notes', variables.bookId, variables.chapter] });
    },
  });
}

export function useUpdateNote() {
  return useMutation({
    mutationFn: async (data: { id: number; content: string; bookId: number; chapter: number }) => {
      const res = await apiRequest("PATCH", `/api/notes/${data.id}`, { content: data.content });
      return res.json();
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/notes', variables.bookId, variables.chapter] });
    },
  });
}

export function useDeleteNote() {
  return useMutation({
    mutationFn: async (data: { id: number; bookId: number; chapter: number }) => {
      await apiRequest("DELETE", `/api/notes/${data.id}`);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/notes', variables.bookId, variables.chapter] });
    },
  });
}
