import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import type { StudyPlan, StudyState } from "@shared/study-plan";

export function useStudyPlan() {
  return useQuery<StudyPlan>({ queryKey: ["/api/study-plan"], staleTime: 3600_000 });
}
export function useStudyProgress() {
  const { user } = useAuth();
  return useQuery<StudyState>({
    queryKey: ["/api/study-plan/progress", user?.id],
    queryFn: async () => (await apiRequest("GET", "/api/study-plan/progress")).json(),
    enabled: !!user, staleTime: 30_000, refetchOnWindowFocus: true,
    refetchInterval: 60_000,
  });
}
export type StudyUpdate =
  | { action: "checkin"; completed: boolean }
  | { action: "session"; sessionId: string; completed: boolean }
  | { action: "skip"; sessionId: string | null }
  | { action: "preferences"; timezone?: string; remindersEnabled?: boolean };

export function useUpdateStudyProgress() {
  const client = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (update: StudyUpdate): Promise<StudyState> =>
      (await apiRequest("POST", "/api/study-plan/progress", update)).json(),
    onSuccess: state => {
      client.setQueryData(["/api/study-plan/progress", user?.id], state);
      client.invalidateQueries({ queryKey: ["/api/notifications"] });
    },
  });
}

// Register local time for every signed-in user, not just visitors to the plan.
// Existing manual choices are preserved; no geolocation or permission prompt.
export function useStudyTimezoneRegistration() {
  const { user } = useAuth();
  const client = useQueryClient();
  useEffect(() => {
    if (!user) return;
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!timezone) return;
    let cancelled = false;
    apiRequest("GET", "/api/study-plan/progress").then(r => r.json()).then((state: StudyState) => {
      if (!cancelled && !state.timezone) {
        return apiRequest("POST", "/api/study-plan/progress", { action: "preferences", timezone })
          .then(r => r.json()).then(saved => {
            if (!cancelled) client.setQueryData(["/api/study-plan/progress", user.id], saved);
          });
      }
    }).catch(() => console.warn("Study reminder timezone could not be registered; retry on next sign-in."));
    return () => { cancelled = true; };
  }, [user?.id, client]);
}
