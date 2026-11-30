import { customResponseFetch as fetch } from "@workspace/api-client-react";
import { createContext, useContext, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";

export const EditModeContext = createContext<{
  editMode: boolean;
  setEditMode: (v: boolean) => void;
}>({ editMode: false, setEditMode: () => {} });

export function useEditMode() {
  return useContext(EditModeContext);
}

export function useEditModeState() {
  const [editMode, setEditMode] = useState(false);
  return { editMode, setEditMode };
}

export function usePageContent(pageId: string) {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const { data: overrides = {}, isLoading } = useQuery<Record<string, string>>({
    queryKey: ["/api/page-content", pageId],
    queryFn: async () => {
      try {
        const res = await fetch(`/api/page-content/${pageId}`, { credentials: "include" });
        if (res.ok) return res.json();
      } catch {}
      // The explicit offline package only stores global public overrides.
      // Personal/premium overrides are never placed in shared Cache Storage.
      try {
        const publicRes = await fetch(`/api/page-content-public/${pageId}`);
        if (publicRes.ok) return publicRes.json();
      } catch {}
      return {};
    },
    staleTime: 1000 * 60 * 5,
  });

  const saveMutation = useMutation({
    mutationFn: async ({ sectionId, content }: { sectionId: string; content: string }) => {
      await apiRequest("PUT", `/api/page-content/${pageId}/${sectionId}`, { content });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/page-content", pageId] });
    },
  });

  const resetMutation = useMutation({
    mutationFn: async ({ sectionId }: { sectionId: string }) => {
      await apiRequest("DELETE", `/api/page-content/${pageId}/${sectionId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/page-content", pageId] });
    },
  });

  function getContent(sectionId: string, defaultValue: string): string {
    return overrides[sectionId] ?? defaultValue;
  }

  const canEdit = !!(user?.isAdmin || user?.isPremium);

  return {
    overrides,
    isLoading,
    getContent,
    saveContent: saveMutation.mutateAsync,
    resetContent: resetMutation.mutateAsync,
    isSaving: saveMutation.isPending,
    canEdit,
    isAdmin: !!user?.isAdmin,
    isPremium: !!user?.isPremium,
  };
}
