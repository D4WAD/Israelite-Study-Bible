import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { User } from "@shared/models/auth";
import { signOut, startSignIn } from "@/lib/native-auth";
import { useToast } from "@/hooks/use-toast";

async function fetchUser(): Promise<User | null> {
  const response = await fetch("/api/auth/user", {
    credentials: "include",
  });

  if (response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`${response.status}: ${response.statusText}`);
  }

  return response.json();
}

async function logout(): Promise<void> {
  await signOut();
}

export function useAuth() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: user, isLoading } = useQuery<User | null>({
    queryKey: ["/api/auth/user"],
    queryFn: fetchUser,
    retry: false,
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: "always",
  });

  const logoutMutation = useMutation({
    mutationFn: logout,
    onError: (error: Error) => toast({ title: "Sign-out", description: error.message, variant: "destructive" }),
    onSuccess: () => {
      queryClient.setQueryData(["/api/auth/user"], null);
    },
  });

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    login: () => { void startSignIn(); },
    logout: logoutMutation.mutate,
    isLoggingOut: logoutMutation.isPending,
  };
}
