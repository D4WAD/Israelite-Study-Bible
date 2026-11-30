import { useAuth as useClerkAuth, useClerk, useUser } from "@clerk/react";
import { useQuery } from "@tanstack/react-query";
import type { User } from "@shared/models/auth";
import { customFetch } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { clearAccountState } from "@/lib/clear-account-state";
import { useToast } from "@/hooks/use-toast";

// This is app authorization, not a second authentication/session layer.
// Clerk identity must finish loading before the server account is requested.
export function useAuth() {
  const { isLoaded, isSignedIn, userId } = useClerkAuth();
  const { user: identity } = useUser();
  const { signOut } = useClerk();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const profile = useQuery<User | null>({
    queryKey: ["/api/account", userId],
    enabled: isLoaded && !!isSignedIn,
    queryFn: () => customFetch<User>("/api/account", { credentials: "include", responseType: "json" }),
    retry: false, staleTime: 30_000,
  });
  const account = isSignedIn ? profile.data : null;
  const user = account ? { ...account,
    firstName: identity?.firstName ?? account.firstName,
    lastName: identity?.lastName ?? account.lastName,
    email: identity?.primaryEmailAddress?.emailAddress ?? account.email,
    profileImageUrl: identity?.imageUrl ?? null,
  } : null;
  return {
    user, isLoading: !isLoaded || (!!isSignedIn && profile.isPending),
    isAuthenticated: !!user, isLoggingOut: false,
    accessDenied: !!isSignedIn && profile.isError,
    authError: profile.error, retryAccount: profile.refetch,
    login: () => navigate("/sign-in"),
    logout: () => { void (async () => {
      if (user) await clearAccountState(user.id);
      await signOut({ redirectUrl: import.meta.env.BASE_URL });
    })().catch(error => toast({ title: "Sign-out", description: error.message, variant: "destructive" })); },
  };
}
