import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import type { User } from "@shared/models/auth";
import { Shield, Crown, UserX, Star, Search, BarChart3, Users, Globe, MapPin, Eye, TrendingUp, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";

interface AnalyticsData {
  panelStats: { panel_id: string; views: number }[];
  totalViews: number;
  uniqueUsers: number;
  dailyViews: { date: string; views: number }[];
  countryStats: { country: string; views: number; unique_users: number }[];
  regionStats: { country: string; region: string; views: number; unique_users: number }[];
}

const PANEL_LABELS: Record<string, string> = {
  read: "Bible Reader",
  "bible-ai": "Bible AI",
  search: "Search",
  strongs: "Strong's Concordance",
  dictionary: "Bible Dictionary",
  crudens: "Cruden's Concordance",
  kings: "Kings & Rulers",
  prophets: "Prophets",
  maps: "Maps",
  feasts: "Feasts & Holy Days",
  laws: "Laws",
  lashawan: "Lashawan Qadash",
  translator: "Name Translator",
  yahawashi: "Yahawashi",
  "clean-check": "Clean or Unclean",
  music: "Truth Muzic Radio",
  community: "Community",
  bookmarks: "Bookmarks",
  notifications: "Notifications",
  customize: "Customize",
  admin: "Admin Panel",
};

function BarGraph({ items, maxValue }: { items: { label: string; value: number }[]; maxValue: number }) {
  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground w-32 truncate shrink-0 text-right" data-testid={`text-bar-label-${item.label}`}>
            {item.label}
          </span>
          <div className="flex-1 bg-muted/50 rounded-full h-5 relative overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 bg-primary/70 rounded-full transition-all duration-500"
              style={{ width: `${maxValue > 0 ? (item.value / maxValue) * 100 : 0}%` }}
            />
            <span className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold text-foreground mix-blend-difference">
              {item.value}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

function AnalyticsDashboard() {
  const { data, isLoading } = useQuery<AnalyticsData>({
    queryKey: ["/api/admin/analytics"],
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 rounded-xl bg-muted animate-pulse" />
        ))}
      </div>
    );
  }

  if (!data) {
    return <p className="text-muted-foreground text-sm text-center py-8">No analytics data yet</p>;
  }

  const panelItems = data.panelStats.map((s) => ({
    label: PANEL_LABELS[s.panel_id] || s.panel_id,
    value: s.views,
  }));
  const maxPanelViews = Math.max(...data.panelStats.map((s) => s.views), 1);

  const countryItems = data.countryStats.map((s) => ({
    label: s.country,
    value: s.views,
    uniqueUsers: s.unique_users,
  }));
  const maxCountryViews = Math.max(...data.countryStats.map((s) => s.views), 1);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-card border border-border/50 rounded-xl p-4 text-center">
          <Eye className="w-5 h-5 text-primary mx-auto mb-1" />
          <p className="text-2xl font-bold text-foreground" data-testid="text-total-views">{data.totalViews.toLocaleString()}</p>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Total Views</p>
        </div>
        <div className="bg-card border border-border/50 rounded-xl p-4 text-center">
          <Users className="w-5 h-5 text-primary mx-auto mb-1" />
          <p className="text-2xl font-bold text-foreground" data-testid="text-unique-users">{data.uniqueUsers.toLocaleString()}</p>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Unique Users</p>
        </div>
        <div className="bg-card border border-border/50 rounded-xl p-4 text-center">
          <Activity className="w-5 h-5 text-primary mx-auto mb-1" />
          <p className="text-2xl font-bold text-foreground" data-testid="text-country-count">{data.countryStats.length}</p>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Countries</p>
        </div>
      </div>

      <div className="bg-card border border-border/50 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="w-4 h-4 text-primary" />
          <h3 className="font-serif font-semibold text-foreground" data-testid="text-panel-usage-title">Panel Usage</h3>
        </div>
        {panelItems.length > 0 ? (
          <BarGraph items={panelItems} maxValue={maxPanelViews} />
        ) : (
          <p className="text-sm text-muted-foreground text-center py-4">No page view data yet. Data will appear as users navigate the app.</p>
        )}
      </div>

      {data.dailyViews.length > 0 && (
        <div className="bg-card border border-border/50 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-primary" />
            <h3 className="font-serif font-semibold text-foreground" data-testid="text-daily-usage-title">Daily Usage (Last 30 Days)</h3>
          </div>
          <div className="space-y-1.5 max-h-64 overflow-y-auto">
            {data.dailyViews.map((d) => {
              const dateStr = new Date(d.date).toLocaleDateString("en-US", { month: "short", day: "numeric", weekday: "short" });
              const maxDaily = Math.max(...data.dailyViews.map((x) => x.views), 1);
              return (
                <div key={d.date} className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground w-24 shrink-0 text-right">{dateStr}</span>
                  <div className="flex-1 bg-muted/50 rounded-full h-4 relative overflow-hidden">
                    <div
                      className="absolute inset-y-0 left-0 bg-green-500/60 rounded-full"
                      style={{ width: `${(d.views / maxDaily) * 100}%` }}
                    />
                    <span className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold text-foreground mix-blend-difference">
                      {d.views}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="bg-card border border-border/50 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-4">
          <Globe className="w-4 h-4 text-primary" />
          <h3 className="font-serif font-semibold text-foreground" data-testid="text-country-title">Users by Country</h3>
        </div>
        {countryItems.length > 0 ? (
          <div className="space-y-2">
            {countryItems.map((c) => (
              <div key={c.label} className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground w-32 truncate shrink-0 text-right">{c.label}</span>
                <div className="flex-1 bg-muted/50 rounded-full h-5 relative overflow-hidden">
                  <div
                    className="absolute inset-y-0 left-0 bg-blue-500/60 rounded-full"
                    style={{ width: `${(c.value / maxCountryViews) * 100}%` }}
                  />
                  <span className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold text-foreground mix-blend-difference">
                    {c.value} views · {c.uniqueUsers} users
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-4">No geographic data yet.</p>
        )}
      </div>

      {data.regionStats.length > 0 && (
        <div className="bg-card border border-border/50 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="w-4 h-4 text-primary" />
            <h3 className="font-serif font-semibold text-foreground" data-testid="text-region-title">Users by Region / State</h3>
          </div>
          <div className="space-y-1.5 max-h-72 overflow-y-auto">
            {data.regionStats.map((r) => {
              const maxRegion = Math.max(...data.regionStats.map((x) => x.views), 1);
              return (
                <div key={`${r.country}-${r.region}`} className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground w-36 truncate shrink-0 text-right">
                    {r.region}, {r.country}
                  </span>
                  <div className="flex-1 bg-muted/50 rounded-full h-4 relative overflow-hidden">
                    <div
                      className="absolute inset-y-0 left-0 bg-purple-500/60 rounded-full"
                      style={{ width: `${(r.views / maxRegion) * 100}%` }}
                    />
                    <span className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold text-foreground mix-blend-difference">
                      {r.views} views · {r.unique_users} users
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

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

function UsersPanel({ user }: { user: User }) {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: users = [], isLoading: usersLoading } = useQuery<User[]>({
    queryKey: ["/api/admin/users"],
    enabled: !!user?.isAdmin,
  });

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
    <div className="space-y-5">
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

export default function AdminPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const [tab, setTab] = useState<"users" | "analytics">("analytics");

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
          Manage users and view app analytics
        </p>
      </div>

      <div className="flex gap-1 p-1 bg-muted/50 rounded-lg">
        <button
          data-testid="button-tab-analytics"
          onClick={() => setTab("analytics")}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition-colors",
            tab === "analytics" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
          )}
        >
          <BarChart3 className="w-4 h-4" />
          Analytics
        </button>
        <button
          data-testid="button-tab-users"
          onClick={() => setTab("users")}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition-colors",
            tab === "users" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Users className="w-4 h-4" />
          Users
        </button>
      </div>

      {tab === "analytics" ? <AnalyticsDashboard /> : <UsersPanel user={user} />}
    </div>
  );
}
