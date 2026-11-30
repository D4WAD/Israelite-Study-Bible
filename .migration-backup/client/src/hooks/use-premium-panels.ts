import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import {
  DEFAULT_PREMIUM_PANEL_IDS,
  PREMIUM_PANEL_IDS,
  type PremiumPanelId,
} from "@shared/premium-panels";

interface PremiumPanelsResponse {
  panelIds: PremiumPanelId[];
}

export function usePremiumPanels() {
  const { user, isLoading: authLoading } = useAuth();
  const {
    data,
    isLoading: settingsLoading,
    isError: settingsError,
  } = useQuery<PremiumPanelsResponse>({
    queryKey: ["/api/premium-panels"],
    staleTime: 15_000,
    refetchInterval: 15_000,
    refetchOnWindowFocus: true,
  });
  const panelIds = data?.panelIds ?? DEFAULT_PREMIUM_PANEL_IDS;
  const premiumSet = new Set<string>(panelIds);
  const settingsUnavailable = settingsLoading || settingsError || !data;

  const isPremiumPanel = (panelId: string) =>
    panelId === "bible-ai" ? false : settingsUnavailable ? PREMIUM_PANEL_IDS.has(panelId) : premiumSet.has(panelId);
  const canAccessPanel = (panelId: string) =>
    panelId === "bible-ai" ||
    !!user?.isAdmin ||
    !!user?.isPremium ||
    (!settingsUnavailable && !isPremiumPanel(panelId));

  return {
    panelIds,
    isPremiumPanel,
    canAccessPanel,
    isLoading: settingsLoading || authLoading,
  };
}