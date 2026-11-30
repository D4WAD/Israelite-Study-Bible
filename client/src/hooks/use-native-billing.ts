import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "./use-auth";
import { isNativeIOS, startSignIn } from "@/lib/native-auth";
import { annualOffering, manageAppleSubscriptions, purchaseAnnual, restoreAnnual } from "@/lib/native-purchases";

export function useNativeBilling() {
  const { user, isLoading } = useAuth();
  const client = useQueryClient();
  const native = isNativeIOS();
  const verificationUnavailable = (user as { billingStatus?: string } | null)?.billingStatus === "unavailable";
  const offering = useQuery({
    queryKey: ["native-annual-offering", user?.id],
    queryFn: annualOffering, enabled: native && !!user, retry: false, staleTime: 60_000,
  });
  const invalidate = async () => { await client.invalidateQueries({ queryKey: ["/api/auth/user"] }); };
  const purchase = useMutation({ mutationFn: purchaseAnnual, onSuccess: invalidate });
  const restore = useMutation({ mutationFn: restoreAnnual, onSuccess: invalidate });
  const manage = useMutation({ mutationFn: manageAppleSubscriptions });
  return {
    user, isLoading, native, verificationUnavailable, isPremium: !!(user?.isAdmin || user?.isPremium),
    price: offering.data?.product.priceString ?? null,
    productTitle: offering.data?.product.title ?? null,
    offeringLoading: offering.isFetching,
    offeringError: offering.error?.message ?? null,
    retryOffering: () => { void offering.refetch(); },
    canPurchase: native && !!user && !!offering.data && !verificationUnavailable && !user.isAdmin && !user.isPremium,
    busy: purchase.isPending || restore.isPending || manage.isPending,
    purchase: () => { restore.reset(); manage.reset(); purchase.mutate(); },
    restore: () => { purchase.reset(); manage.reset(); restore.mutate(); },
    manage: () => { purchase.reset(); restore.reset(); manage.mutate(); },
    error: (purchase.error as any)?.userCancelled ? null : purchase.error ?? restore.error ?? manage.error,
    success: purchase.isSuccess || restore.isSuccess,
    signIn: () => { void startSignIn(); },
  };
}
