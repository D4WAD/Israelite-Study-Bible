import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import type { User } from "@shared/models/auth";
import { Shield, Crown, UserX, Star, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { useLocation } from "wouter";

function UserRow({ u, currentUserId }: { u: User; currentUserId: string }) {
  const { toast } = useToast();

  const togglePremium = useMutation({
    mutationFn: () =>
      apiRequest("PATCH", `/api/admin/users/${u.id}/premium`, {
        isPremium: !u.isPremium,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({
        title: u.isPremium
          ? `Removed premium from ${u.firstName || u.email || "user"}`
          : `${u.firstName || u.email || "User"} is now premium`,
      });
    },
    onError: () => {
      toast({ title: "Failed to update user", variant: "destructive" });
    },
  });

  const displayName = [u.firstName, u.lastName].filter(Boolean).join(" ") || u.email || "Unknown User";
  const isCurrentUser = u.id === currentUserId;

  return (
    <div
      data-testid={`row-user-${u.id}`}
      className="flex items-center justify-between gap-3 p-3 rounded-lg border border-border/50 bg-card"
    >
      <div className="flex items-center gap-3 min-w-0">
        {u.profileImageUrl ? (
          <img
            src={u.profileImageUrl}
            alt={displayName}
            className="w-10 h-10 rounded-full border border-border/50 object-cover shrink-0"
            data-testid={`img-admin-avatar-${u.id}`}
          />
        ) : (
          <div
            className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0"
            data-testid={`img-admin-avatar-${u.id}`}
          >
            {displayName[0]?.toUpperCase() || "?"}
          </div>
        )}

        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <p className="font-sans text-sm font-medium text-foreground truncate" data-testid={`text-admin-name-${u.id}`}>
              {displayName}
            </p>
            {u.isAdmin && (
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
            )}
            {u.isPremium && (
              <Crown className="w-3.5 h-3.5 text-primary shrink-0" />
            )}
          </div>
          <p className="text-xs text-muted-foreground truncate">
            {u.email || "No email"}
            {u.isAdmin ? " · Admin" : ""}
            {u.isPremium ? " · Premium" : ""}
          </p>
        </div>
      </div>

      {!isCurrentUser && !u.isAdmin && (
        <Button
          data-testid={`button-toggle-premium-${u.id}`}
          variant={u.isPremium ? "destructive" : "default"}
          size="sm"
          onClick={() => togglePremium.mutate()}
          disabled={togglePremium.isPending}
          className="shrink-0 gap-1.5"
        >
          {u.isPremium ? (
            <>
              <UserX className="w-3.5 h-3.5" />
              {togglePremium.isPending ? "Removing..." : "Remove Premium"}
            </>
          ) : (
            <>
              <Crown className="w-3.5 h-3.5" />
              {togglePremium.isPending ? "Adding..." : "Make Premium"}
            </>
          )}
        </Button>
      )}
    </div>
  );
}

export default function AdminPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");

  const { data: users = [], isLoading: usersLoading } = useQuery<User[]>({
    queryKey: ["/api/admin/users"],
    enabled: !!user?.isAdmin,
  });

  if (authLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user?.isAdmin) {
    return (
      <div className="max-w-2xl mx-auto p-4 text-center py-20">
        <Shield className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
        <h1 className="font-serif text-2xl font-bold text-foreground mb-2" data-testid="text-access-denied">
          Access Denied
        </h1>
        <p className="font-sans text-muted-foreground mb-4">
          This page is only available to administrators.
        </p>
        <Button onClick={() => navigate("/")} data-testid="button-go-home">
          Go Home
        </Button>
      </div>
    );
  }

  const filtered = users.filter((u) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const name = [u.firstName, u.lastName].filter(Boolean).join(" ").toLowerCase();
    return name.includes(q) || (u.email?.toLowerCase().includes(q) ?? false);
  });

  const premiumUsers = filtered.filter((u) => u.isPremium);
  const regularUsers = filtered.filter((u) => !u.isPremium && !u.isAdmin);
  const adminUsers = filtered.filter((u) => u.isAdmin);

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Shield className="w-6 h-6 text-primary" />
          <h1 className="font-serif text-2xl font-bold text-foreground" data-testid="text-admin-title">
            Admin Panel
          </h1>
        </div>
        <p className="font-sans text-sm text-muted-foreground">
          Manage premium users and user access
        </p>
      </div>

      <div className="flex items-center gap-4 text-sm font-sans">
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary">
          <span className="font-semibold" data-testid="text-total-users">{users.length}</span>
          <span>Total Users</span>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400">
          <Crown className="w-3.5 h-3.5" />
          <span className="font-semibold" data-testid="text-premium-count">{users.filter(u => u.isPremium).length}</span>
          <span>Premium</span>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          data-testid="input-search-users"
          placeholder="Search users by name or email..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 bg-background"
        />
      </div>

      {usersLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 rounded-lg bg-muted animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-5">
          {adminUsers.length > 0 && (
            <div className="space-y-2">
              <h2 className="font-serif text-lg font-semibold text-foreground flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                Administrators
              </h2>
              <div className="space-y-2">
                {adminUsers.map((u) => (
                  <UserRow key={u.id} u={u} currentUserId={user.id} />
                ))}
              </div>
            </div>
          )}

          {premiumUsers.length > 0 && (
            <div className="space-y-2">
              <h2 className="font-serif text-lg font-semibold text-foreground flex items-center gap-2">
                <Crown className="w-4 h-4 text-primary" />
                Premium Users ({premiumUsers.length})
              </h2>
              <div className="space-y-2">
                {premiumUsers.map((u) => (
                  <UserRow key={u.id} u={u} currentUserId={user.id} />
                ))}
              </div>
            </div>
          )}

          {regularUsers.length > 0 && (
            <div className="space-y-2">
              <h2 className="font-serif text-lg font-semibold text-foreground">
                Regular Users ({regularUsers.length})
              </h2>
              <div className="space-y-2">
                {regularUsers.map((u) => (
                  <UserRow key={u.id} u={u} currentUserId={user.id} />
                ))}
              </div>
            </div>
          )}

          {filtered.length === 0 && (
            <div className="text-center py-8">
              <p className="font-sans text-muted-foreground">
                {searchQuery ? "No users match your search" : "No users found"}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
