import { customResponseFetch as fetch } from "@workspace/api-client-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import type { User } from "@shared/models/auth";
import { setUserTimeout, type UserTimeoutInput } from "@workspace/api-client-react";
import type { FlagWithDetails } from "@shared/schema";
import { Shield, Crown, UserX, Star, Search, BarChart3, Users, Globe, MapPin, Eye, TrendingUp, Activity, Flag, CheckCircle, XCircle, Trash2, AlertTriangle, LockKeyhole, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";
import {
  PREMIUM_PANEL_OPTIONS,
  type PremiumPanelId,
} from "@shared/premium-panels";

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
  customize: "Settings",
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
  const { t, language } = useLanguage();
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
    return <p className="text-muted-foreground text-sm text-center py-8">{t.admin.noAnalytics}</p>;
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
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{t.admin.totalViews}</p>
        </div>
        <div className="bg-card border border-border/50 rounded-xl p-4 text-center">
          <Users className="w-5 h-5 text-primary mx-auto mb-1" />
          <p className="text-2xl font-bold text-foreground" data-testid="text-unique-users">{data.uniqueUsers.toLocaleString()}</p>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{t.admin.uniqueUsers}</p>
        </div>
        <div className="bg-card border border-border/50 rounded-xl p-4 text-center">
          <Activity className="w-5 h-5 text-primary mx-auto mb-1" />
          <p className="text-2xl font-bold text-foreground" data-testid="text-country-count">{data.countryStats.length}</p>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{t.admin.countries}</p>
        </div>
      </div>

      <div className="bg-card border border-border/50 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="w-4 h-4 text-primary" />
          <h3 className="font-serif font-semibold text-foreground" data-testid="text-panel-usage-title">{t.admin.panelUsage}</h3>
        </div>
        {panelItems.length > 0 ? (
          <BarGraph items={panelItems} maxValue={maxPanelViews} />
        ) : (
          <p className="text-sm text-muted-foreground text-center py-4">{t.admin.noPageViews}</p>
        )}
      </div>

      {data.dailyViews.length > 0 && (
        <div className="bg-card border border-border/50 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-primary" />
            <h3 className="font-serif font-semibold text-foreground" data-testid="text-daily-usage-title">{t.admin.dailyUsage}</h3>
          </div>
          <div className="space-y-1.5 max-h-64 overflow-y-auto">
            {data.dailyViews.map((d) => {
              const dateStr = new Date(d.date).toLocaleDateString(language === "es" ? "es-ES" : "en-US", { month: "short", day: "numeric", weekday: "short" });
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
          <h3 className="font-serif font-semibold text-foreground" data-testid="text-country-title">{t.admin.usersByCountry}</h3>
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
                    {c.value} {t.admin.views} · {c.uniqueUsers} {t.admin.users2}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-4">{t.admin.noGeoData}</p>
        )}
      </div>

      {data.regionStats.length > 0 && (
        <div className="bg-card border border-border/50 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="w-4 h-4 text-primary" />
            <h3 className="font-serif font-semibold text-foreground" data-testid="text-region-title">{t.admin.usersByRegion}</h3>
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
                      {r.views} {t.admin.views} · {r.unique_users} {t.admin.users2}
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

function UserRow({
  u,
  currentUserId,
  onOpenProfile,
}: {
  u: User;
  currentUserId: string;
  onOpenProfile: (user: User) => void;
}) {
  const { toast } = useToast();
  const { t } = useLanguage();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [timeoutMinutes, setTimeoutMinutes] = useState<UserTimeoutInput["durationMinutes"]>(60);
  const timeout = useMutation({
    mutationFn: () => setUserTimeout(u.id, { durationMinutes: timeoutMinutes }),
    onSuccess: () => { void queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] }); toast({ title: timeoutMinutes ? "Account timeout applied" : "Account timeout removed" }); },
    onError: () => toast({ title: "Could not update timeout", variant: "destructive" }),
  });

  const displayName = [u.firstName, u.lastName].filter(Boolean).join(" ") || u.email || t.admin.unknownUser;
  const isCurrentUser = u.id === currentUserId;

  const togglePremium = useMutation({
    mutationFn: () =>
      apiRequest("PATCH", `/api/admin/users/${u.id}/premium`, {
        isPremium: !u.isPremium,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({
        title: u.isPremium
          ? `${t.admin.removePremium}: ${u.firstName || u.email || t.admin.user}`
          : `${u.firstName || u.email || t.admin.userCapital} → ${t.admin.premium}`,
      });
    },
    onError: () => {
      toast({ title: t.admin.failedUpdate, variant: "destructive" });
    },
  });

  const deleteUser = useMutation({
    mutationFn: () => apiRequest("DELETE", `/api/admin/users/${u.id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: `${t.common.delete}: ${displayName}` });
      setConfirmDelete(false);
    },
    onError: () => {
      toast({ title: t.admin.failedDelete, variant: "destructive" });
      setConfirmDelete(false);
    },
  });

  return (
    <div
      data-testid={`row-user-${u.id}`}
      className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg border border-border/50 bg-card"
    >
      <button
        type="button"
        onClick={() => onOpenProfile(u)}
        className="flex items-center gap-3 min-w-0 text-left rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        aria-label={`Open ${displayName}'s profile`}
        data-testid={`button-open-profile-${u.id}`}
      >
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
            {u.email || t.admin.noEmail}
            {u.isAdmin ? ` · ${t.admin.administrators}` : ""}
            {u.isPremium ? ` · ${t.admin.premium}` : ""}
          </p>
          {u.timeoutUntil && new Date(u.timeoutUntil).getTime() > Date.now() && <p className="text-xs text-destructive">Timeout until {new Date(u.timeoutUntil).toLocaleString()}</p>}
        </div>
      </button>

      {!isCurrentUser && !u.isAdmin && (
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-xs">Timeout duration
            <select aria-label={`Timeout duration for ${displayName}`} className="block rounded border bg-background p-2" value={timeoutMinutes}
              onChange={e => setTimeoutMinutes(Number(e.target.value) as UserTimeoutInput["durationMinutes"])}>
              <option value={60}>1 hour</option><option value={1440}>24 hours</option>
              <option value={10080}>7 days</option><option value={43200}>30 days</option><option value={0}>Remove timeout</option>
            </select>
          </label>
          <Button size="sm" variant="outline" disabled={timeout.isPending} data-testid={`apply-timeout-${u.id}`}
            onClick={() => { if (window.confirm(`${timeoutMinutes ? "Block signed-in access" : "Remove timeout"} for ${displayName}? Public Bible reading remains available.`)) timeout.mutate(); }}>
            {timeout.isPending ? "Saving…" : "Apply timeout"}
          </Button>
          <Button
            data-testid={`button-toggle-premium-${u.id}`}
            variant={u.isPremium ? "destructive" : "default"}
            size="sm"
            onClick={() => togglePremium.mutate()}
            disabled={togglePremium.isPending}
            className="gap-1.5"
          >
            {u.isPremium ? (
              <>
                <UserX className="w-3.5 h-3.5" />
                {togglePremium.isPending ? t.admin.removing : t.admin.removePremium}
              </>
            ) : (
              <>
                <Crown className="w-3.5 h-3.5" />
                {togglePremium.isPending ? t.admin.adding : t.admin.makePremium}
              </>
            )}
          </Button>
          {confirmDelete ? (
            <div className="flex items-center gap-1.5">
              <p className="max-w-xs text-xs text-destructive">Permanently deletes this account and its private data, posts and media. Cannot be undone. Does not cancel store subscriptions.</p>
              <Button
                data-testid={`button-confirm-delete-user-${u.id}`}
                variant="destructive"
                size="sm"
                onClick={() => deleteUser.mutate()}
                disabled={deleteUser.isPending}
                className="gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {deleteUser.isPending ? t.admin.deleting : t.common.confirm}
              </Button>
              <Button
                data-testid={`button-cancel-delete-user-${u.id}`}
                variant="outline"
                size="sm"
                onClick={() => setConfirmDelete(false)}
              >
                {t.common.cancel}
              </Button>
            </div>
          ) : (
            <Button
              data-testid={`button-delete-user-${u.id}`}
              variant="ghost"
              size="sm"
              onClick={() => setConfirmDelete(true)}
              className="text-destructive hover:text-destructive hover:bg-destructive/10"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function UserProfileDialog({
  user,
  open,
  onOpenChange,
}: {
  user: User | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useLanguage();
  if (!user) return null;
  const displayName = [user.firstName, user.lastName].filter(Boolean).join(" ") || user.email || t.admin.unknownUser;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle data-testid="text-user-profile-name">{displayName}</DialogTitle>
          <DialogDescription>{user.email || t.admin.noEmail}</DialogDescription>
        </DialogHeader>
        <div className="rounded-xl border border-border/50 bg-muted/30 p-3">
          {user.profileImageUrl ? (
            <img
              src={user.profileImageUrl}
              alt={`${displayName}'s profile`}
              className="mx-auto max-h-[62vh] w-full rounded-lg object-contain"
              data-testid="img-user-profile-full"
            />
          ) : (
            <div
              className="mx-auto flex aspect-square max-h-72 max-w-72 items-center justify-center rounded-full bg-primary/10 text-7xl font-bold text-primary"
              data-testid="img-user-profile-placeholder"
            >
              {displayName[0]?.toUpperCase() || "?"}
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          {user.isAdmin && <span className="rounded-full bg-amber-500/10 px-2.5 py-1 font-medium text-amber-700 dark:text-amber-400">{t.admin.administrators}</span>}
          {user.isPremium && <span className="rounded-full bg-primary/10 px-2.5 py-1 font-medium text-primary">{t.admin.premium}</span>}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function UsersPanel({ user }: { user: User }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const { t } = useLanguage();

  const { data: users = [], isLoading: usersLoading } = useQuery<User[]>({
    queryKey: ["/api/admin/users"],
    enabled: !!user?.isAdmin,
    staleTime: 0,
    refetchInterval: 30000,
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
    <>
    <div className="space-y-5">
      <div className="flex items-center gap-4 text-sm font-sans">
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary">
          <span className="font-semibold" data-testid="text-total-users">{users.length}</span>
          <span>{t.admin.totalUsers}</span>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400">
          <Crown className="w-3.5 h-3.5" />
          <span className="font-semibold" data-testid="text-premium-count">{users.filter(u => u.isPremium).length}</span>
          <span>{t.admin.premium}</span>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          data-testid="input-search-users"
          placeholder={t.admin.searchUsers}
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
                {t.admin.administrators}
              </h2>
              <div className="space-y-2">
                {adminUsers.map((u) => (
                  <UserRow key={u.id} u={u} currentUserId={user.id} onOpenProfile={setSelectedUser} />
                ))}
              </div>
            </div>
          )}

          {premiumUsers.length > 0 && (
            <div className="space-y-2">
              <h2 className="font-serif text-lg font-semibold text-foreground flex items-center gap-2">
                <Crown className="w-4 h-4 text-primary" />
                {t.admin.premiumUsers} ({premiumUsers.length})
              </h2>
              <div className="space-y-2">
                {premiumUsers.map((u) => (
                  <UserRow key={u.id} u={u} currentUserId={user.id} onOpenProfile={setSelectedUser} />
                ))}
              </div>
            </div>
          )}

          {regularUsers.length > 0 && (
            <div className="space-y-2">
              <h2 className="font-serif text-lg font-semibold text-foreground">
                {t.admin.regularUsers} ({regularUsers.length})
              </h2>
              <div className="space-y-2">
                {regularUsers.map((u) => (
                  <UserRow key={u.id} u={u} currentUserId={user.id} onOpenProfile={setSelectedUser} />
                ))}
              </div>
            </div>
          )}

          {filtered.length === 0 && (
            <div className="text-center py-8">
              <p className="font-sans text-muted-foreground">
                {searchQuery ? t.admin.noUsersMatch : t.admin.noUsersFound}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
    <UserProfileDialog
      user={selectedUser}
      open={!!selectedUser}
      onOpenChange={(open) => {
        if (!open) setSelectedUser(null);
      }}
    />
    </>
  );
}

function FlagsPanel() {
  const { toast } = useToast();
  const { t } = useLanguage();
  const [filter, setFilter] = useState<"pending" | "all">("pending");

  const { data: flags = [], isLoading } = useQuery<FlagWithDetails[]>({
    queryKey: ["/api/admin/flags", filter],
    queryFn: async () => {
      const params = filter === "pending" ? "?status=pending" : "";
      const res = await fetch(`/api/admin/flags${params}`);
      if (!res.ok) throw new Error(t.admin.failed);
      return res.json();
    },
  });

  const resolveMutation = useMutation({
    mutationFn: ({ id, action }: { id: number; action: "dismissed" | "removed" }) =>
      apiRequest("PATCH", `/api/admin/flags/${id}`, { action }),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/flags"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/flags/count"] });
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts"] });
      toast({ title: vars.action === "removed" ? t.admin.contentRemoved : t.admin.reportDismissed });
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin w-5 h-5 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-4" data-testid="flags-panel">
      <div className="flex items-center gap-2">
        <button
          onClick={() => setFilter("pending")}
          className={cn(
            "text-xs px-3 py-1.5 rounded-full font-medium transition-colors",
            filter === "pending" ? "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400" : "bg-muted text-muted-foreground"
          )}
          data-testid="button-filter-pending"
        >
          {t.admin.pending}
        </button>
        <button
          onClick={() => setFilter("all")}
          className={cn(
            "text-xs px-3 py-1.5 rounded-full font-medium transition-colors",
            filter === "all" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
          )}
          data-testid="button-filter-all"
        >
          {t.admin.allReports}
        </button>
      </div>

      {flags.length === 0 ? (
        <div className="text-center py-8">
          <CheckCircle className="w-10 h-10 text-green-500/30 mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">
            {filter === "pending" ? t.admin.noPending : t.admin.noReports}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {flags.map((flag) => (
            <div
              key={flag.id}
              className={cn(
                "border rounded-xl p-3 space-y-2",
                flag.status === "pending" ? "border-orange-200 dark:border-orange-800/50 bg-orange-50/50 dark:bg-orange-900/10" : "border-border/50 bg-card"
              )}
              data-testid={`flag-card-${flag.id}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  {flag.reporterImage ? (
                    <img src={flag.reporterImage} alt="" className="w-6 h-6 rounded-full shrink-0" />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-bold shrink-0">
                      {flag.reporterName?.[0]?.toUpperCase() || "?"}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-foreground truncate">
                      {flag.reporterName} {t.admin.reported} <span className="font-semibold">{flag.targetType === "post" ? t.admin.post : t.admin.comment}</span>
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {new Date(flag.createdAt!).toLocaleDateString()} · {flag.reason}
                    </p>
                  </div>
                </div>
                {flag.status !== "pending" && (
                  <span className={cn(
                    "text-[10px] px-2 py-0.5 rounded-full font-medium shrink-0",
                    flag.status === "removed" ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" : "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                  )}>
                    {flag.status === "removed" ? t.admin.removeContent : t.admin.dismiss}
                  </span>
                )}
              </div>

              {flag.details && (
                <p className="text-xs text-muted-foreground italic pl-8">"{flag.details}"</p>
              )}

              {flag.targetContent && (
                <div className="bg-background/80 border border-border/30 rounded-lg p-2 ml-8">
                  <p className="text-[10px] text-muted-foreground mb-0.5">
                    {flag.targetType === "post" ? t.admin.post : t.admin.comment} {t.admin.by} {flag.targetUserName || t.admin.unknown}:
                  </p>
                  <p className="text-xs text-foreground/80 line-clamp-3">{flag.targetContent}</p>
                </div>
              )}

              {!flag.targetContent && flag.status === "pending" && (
                <p className="text-xs text-muted-foreground/60 italic pl-8">{t.admin.contentDeleted}</p>
              )}

              {flag.status === "pending" && (
                <div className="flex gap-2 pl-8 pt-1">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs gap-1"
                    onClick={() => resolveMutation.mutate({ id: flag.id, action: "dismissed" })}
                    disabled={resolveMutation.isPending}
                    data-testid={`button-dismiss-flag-${flag.id}`}
                  >
                    <XCircle className="w-3 h-3" />
                    {t.admin.dismiss}
                  </Button>
                  <Button
                    size="sm"
                    className="h-7 text-xs gap-1 bg-red-600 hover:bg-red-700 text-white"
                    onClick={() => resolveMutation.mutate({ id: flag.id, action: "removed" })}
                    disabled={resolveMutation.isPending}
                    data-testid={`button-remove-flag-${flag.id}`}
                  >
                    <Trash2 className="w-3 h-3" />
                    {t.admin.removeContent}
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function PremiumPanelsPanel() {
  const { language } = useLanguage();
  const { toast } = useToast();
  const es = language === "es";
  const { data, isLoading } = useQuery<{ panelIds: PremiumPanelId[] }>({
    queryKey: ["/api/premium-panels"],
  });
  const [selected, setSelected] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (data) setSelected(new Set(data.panelIds));
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("PUT", "/api/admin/premium-panels", {
        panelIds: Array.from(selected),
      });
      return response.json();
    },
    onSuccess: (result) => {
      queryClient.setQueryData(["/api/premium-panels"], result);
      toast({
        title: es ? "Acceso guardado" : "Access saved",
        description: es
          ? "Los permisos de los paneles se actualizaron."
          : "Panel access permissions have been updated.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: es ? "No se pudo guardar" : "Could not save",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const toggle = (panelId: string) => {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(panelId)) next.delete(panelId);
      else next.add(panelId);
      return next;
    });
  };

  if (isLoading) {
    return <div className="h-48 rounded-xl bg-muted animate-pulse" />;
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border/50 bg-card p-4">
        <div className="flex items-start gap-3 mb-4">
          <LockKeyhole className="w-5 h-5 text-primary mt-0.5" />
          <div>
            <h2 className="font-semibold">
              {es ? "Paneles exclusivos Premium" : "Premium-only panels"}
            </h2>
            <p className="text-sm text-muted-foreground">
              {es
                ? "Marca los paneles que solo podrán abrir los miembros premium y los administradores."
                : "Select the panels that only premium members and administrators may open."}
            </p>
          </div>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {PREMIUM_PANEL_OPTIONS.map((panel) => {
            const checked = selected.has(panel.id);
            return (
              <label
                key={panel.id}
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors",
                  checked ? "border-primary bg-primary/5" : "border-border/50 hover:bg-muted/50",
                )}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggle(panel.id)}
                  className="h-4 w-4 accent-primary"
                  data-testid={`checkbox-premium-panel-${panel.id}`}
                />
                <span className="text-sm font-medium">
                  {es ? panel.titleEs : panel.title}
                </span>
                {checked && <Crown className="ml-auto h-4 w-4 text-primary" />}
              </label>
            );
          })}
        </div>
      </div>
      <Button
        onClick={() => saveMutation.mutate()}
        disabled={saveMutation.isPending}
        className="w-full gap-2"
        data-testid="button-save-premium-panels"
      >
        <Save className="h-4 w-4" />
        {saveMutation.isPending
          ? (es ? "Guardando..." : "Saving...")
          : (es ? "Guardar acceso a paneles" : "Save panel access")}
      </Button>
    </div>
  );
}

type AdminTab = "users" | "analytics" | "flags" | "premium-panels";

function FlagCountTabs({ tab, setTab }: { tab: string; setTab: (t: AdminTab) => void }) {
  const { t, language } = useLanguage();
  const { data: flagData } = useQuery<{ count: number }>({
    queryKey: ["/api/admin/flags/count"],
    queryFn: async () => {
      const res = await fetch("/api/admin/flags/count");
      if (!res.ok) return { count: 0 };
      return res.json();
    },
    refetchInterval: 30000,
  });
  const pendingCount = flagData?.count || 0;

  return (
    <div className="flex gap-1 p-1 bg-muted/50 rounded-lg">
      <button
        data-testid="button-tab-premium-panels"
        onClick={() => setTab("premium-panels")}
        className={cn(
          "flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition-colors",
          tab === "premium-panels" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
        )}
      >
        <LockKeyhole className="w-4 h-4" />
        <span className="hidden sm:inline">{language === "es" ? "Premium" : "Premium"}</span>
      </button>
      <button
        data-testid="button-tab-analytics"
        onClick={() => setTab("analytics")}
        className={cn(
          "flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition-colors",
          tab === "analytics" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
        )}
      >
        <BarChart3 className="w-4 h-4" />
        {t.admin.analytics}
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
        {t.admin.users}
      </button>
      <button
        data-testid="button-tab-flags"
        onClick={() => setTab("flags")}
        className={cn(
          "flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition-colors relative",
          tab === "flags" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
        )}
      >
        <Flag className="w-4 h-4" />
        {t.admin.reports}
        {pendingCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold rounded-full w-4.5 h-4.5 min-w-[18px] min-h-[18px] flex items-center justify-center" data-testid="badge-flag-count">
            {pendingCount}
          </span>
        )}
      </button>
    </div>
  );
}

export default function AdminPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const [tab, setTab] = useState<AdminTab>("analytics");
  const { t } = useLanguage();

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
          {t.admin.accessDenied}
        </h1>
        <p className="font-sans text-muted-foreground mb-4">
          {t.admin.adminOnly}
        </p>
        <Button onClick={() => navigate("/")} data-testid="button-go-home">
          {t.admin.goHome}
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
            {t.admin.title}
          </h1>
        </div>
        <p className="font-sans text-sm text-muted-foreground">
          {t.admin.subtitle}
        </p>
      </div>

      <FlagCountTabs tab={tab} setTab={setTab} />

      {tab === "analytics" ? (
        <AnalyticsDashboard />
      ) : tab === "users" ? (
        <UsersPanel user={user} />
      ) : tab === "premium-panels" ? (
        <PremiumPanelsPanel />
      ) : (
        <FlagsPanel />
      )}
    </div>
  );
}
