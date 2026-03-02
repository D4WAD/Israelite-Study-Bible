import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import type { NotificationWithUser } from "@shared/schema";
import type { Note } from "@shared/schema";
import { useState } from "react";
import { useLanguage } from "@/lib/i18n";
import {
  Bell, BellRing, CheckCheck, Trash2, Mail, Send, Share2, Star,
  UserPlus, MessageSquare, BookOpen, ChevronDown, X, Search, Smartphone, Megaphone, Globe, Loader2
} from "lucide-react";
import { usePushNotifications } from "@/hooks/use-push-notifications";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function timeAgo(date: string | Date | null, notif: { justNow: string; minutesAgo: string; hoursAgo: string; daysAgo: string }): string {
  if (!date) return "";
  const now = Date.now();
  const then = new Date(date).getTime();
  const diff = Math.floor((now - then) / 1000);
  if (diff < 60) return notif.justNow;
  if (diff < 3600) return notif.minutesAgo.replace("{n}", String(Math.floor(diff / 60)));
  if (diff < 86400) return notif.hoursAgo.replace("{n}", String(Math.floor(diff / 3600)));
  if (diff < 604800) return notif.daysAgo.replace("{n}", String(Math.floor(diff / 86400)));
  return new Date(date).toLocaleDateString();
}

function NotificationIcon({ type }: { type: string }) {
  switch (type) {
    case "message": return <Mail className="w-4 h-4 text-blue-500" />;
    case "admin_message": return <Star className="w-4 h-4 text-amber-500 fill-amber-500" />;
    case "shared_note": return <Share2 className="w-4 h-4 text-green-500" />;
    case "new_user": return <UserPlus className="w-4 h-4 text-violet-500" />;
    default: return <Bell className="w-4 h-4 text-muted-foreground" />;
  }
}

function NotificationCard({
  notif,
  onMarkRead,
  onDelete,
}: {
  notif: NotificationWithUser;
  onMarkRead: (id: number) => void;
  onDelete: (id: number) => void;
}) {
  const { t, language } = useLanguage();
  const [translatedTitle, setTranslatedTitle] = useState<string | null>(null);
  const [translatedMessage, setTranslatedMessage] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);

  const handleTranslate = async () => {
    if (translatedTitle !== null) {
      setShowOriginal(!showOriginal);
      return;
    }
    setIsTranslating(true);
    try {
      const targetLang = language === "es" ? "Spanish" : "English";
      const res = await fetch("/api/community/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: notif.title, content: notif.message, targetLanguage: targetLang }),
      });
      if (res.ok) {
        const data = await res.json();
        setTranslatedTitle(data.translatedTitle || data.translatedContent);
        setTranslatedMessage(data.translatedContent);
      }
    } catch {}
    setIsTranslating(false);
  };

  const displayTitle = (translatedTitle && !showOriginal) ? translatedTitle : notif.title;
  const displayMessage = (translatedMessage && !showOriginal) ? translatedMessage : notif.message;

  return (
    <div
      data-testid={`card-notification-${notif.id}`}
      className={`p-4 rounded-lg border transition-colors ${
        notif.read
          ? "border-border/30 bg-card/50"
          : "border-primary/20 bg-primary/5"
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5">
          <NotificationIcon type={notif.type} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            {notif.fromUserImage ? (
              <img
                src={notif.fromUserImage}
                alt=""
                className="w-5 h-5 rounded-full object-cover"
              />
            ) : notif.fromUserName ? (
              <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-[10px] text-primary font-bold">
                {notif.fromUserName[0]?.toUpperCase()}
              </div>
            ) : null}
            <span className="text-xs font-medium text-foreground">
              {notif.fromUserName || t.notifications.system}
            </span>
            {notif.fromUserIsAdmin && (
              <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
            )}
            <span className="text-xs text-muted-foreground ml-auto">
              {timeAgo(notif.createdAt, t.notifications)}
            </span>
          </div>
          <p className="text-sm font-medium text-foreground mb-0.5">{displayTitle}</p>
          <p className="text-sm text-muted-foreground">{displayMessage}</p>
          {translatedTitle && !showOriginal && (
            <button onClick={() => setShowOriginal(true)} className="text-[10px] text-primary hover:underline mt-1 font-sans">
              {t.community.showOriginal}
            </button>
          )}
          {showOriginal && (
            <button onClick={() => setShowOriginal(false)} className="text-[10px] text-primary hover:underline mt-1 font-sans">
              {t.community.showTranslation}
            </button>
          )}
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-muted-foreground"
            onClick={handleTranslate}
            disabled={isTranslating}
            data-testid={`button-translate-notif-${notif.id}`}
          >
            {isTranslating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Globe className="w-3.5 h-3.5" />}
          </Button>
          {!notif.read && (
            <Button
              data-testid={`button-mark-read-${notif.id}`}
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => onMarkRead(notif.id)}
            >
              <CheckCheck className="w-3.5 h-3.5" />
            </Button>
          )}
          <Button
            data-testid={`button-delete-notif-${notif.id}`}
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-muted-foreground hover:text-destructive"
            onClick={() => onDelete(notif.id)}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}

function SendMessageDialog({
  open,
  onOpenChange,
  isAdmin,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isAdmin: boolean;
}) {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [toUserId, setToUserId] = useState("");
  const [message, setMessage] = useState("");
  const [userSearch, setUserSearch] = useState("");

  const { data: userList = [] } = useQuery<{ id: string; name: string; email: string | null; image: string | null }[]>({
    queryKey: ["/api/notifications/users"],
    enabled: open,
  });

  const sendMessage = useMutation({
    mutationFn: () =>
      apiRequest("POST", isAdmin ? "/api/admin/notify-user" : "/api/notifications/message", {
        toUserId,
        message,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      toast({ title: t.notifications.messageSent });
      setToUserId("");
      setMessage("");
      onOpenChange(false);
    },
    onError: () => toast({ title: t.notifications.failedSendMessage, variant: "destructive" }),
  });

  const filteredUsers = userList.filter((u) => {
    if (!userSearch.trim()) return true;
    const q = userSearch.toLowerCase();
    return u.name.toLowerCase().includes(q) || (u.email?.toLowerCase().includes(q) ?? false);
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {isAdmin ? <Star className="w-5 h-5 text-amber-500 fill-amber-500" /> : <Send className="w-5 h-5" />}
            {isAdmin ? t.notifications.sendAdminMessage : t.notifications.sendMessage}
          </DialogTitle>
          <DialogDescription>
            {isAdmin ? t.notifications.sendAdminDesc : t.notifications.sendMessageDesc}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <div>
            <label className="text-sm font-medium text-foreground mb-1.5 block">{t.notifications.recipient}</label>
            <div className="relative mb-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input
                data-testid="input-user-search"
                placeholder={t.notifications.searchUsers}
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="pl-9 h-9"
              />
            </div>
            <div className="max-h-40 overflow-y-auto border rounded-lg divide-y divide-border/50">
              {filteredUsers.map((u) => (
                <button
                  key={u.id}
                  data-testid={`button-select-user-${u.id}`}
                  onClick={() => setToUserId(u.id)}
                  className={`w-full flex items-center gap-2 px-3 py-2 text-left text-sm hover:bg-accent transition-colors ${
                    toUserId === u.id ? "bg-primary/10 text-primary" : ""
                  }`}
                >
                  {u.image ? (
                    <img src={u.image} alt="" className="w-6 h-6 rounded-full object-cover" />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-[10px] text-primary font-bold">
                      {u.name[0]?.toUpperCase() || "?"}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-medium truncate">{u.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{u.email || t.notifications.noEmail}</p>
                  </div>
                </button>
              ))}
              {filteredUsers.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-3">{t.notifications.noUsersFound}</p>
              )}
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-foreground mb-1.5 block">{t.notifications.messageLabel}</label>
            <Textarea
              data-testid="input-message-text"
              placeholder={t.notifications.typeMessage}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
            />
          </div>
          <Button
            data-testid="button-send-message"
            onClick={() => sendMessage.mutate()}
            disabled={!toUserId || !message.trim() || sendMessage.isPending}
            className="w-full gap-2"
          >
            <Send className="w-4 h-4" />
            {sendMessage.isPending ? t.notifications.sending : t.notifications.sendMessage}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function BroadcastDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [audience, setAudience] = useState<"all" | "premium" | "regular" | "everyone">("all");

  const broadcast = useMutation({
    mutationFn: () =>
      apiRequest("POST", "/api/admin/broadcast", { title, message, audience }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      toast({ title: t.notifications.broadcastSent });
      setTitle("");
      setMessage("");
      setAudience("all");
      onOpenChange(false);
    },
    onError: () => toast({ title: t.notifications.failedSendBroadcast, variant: "destructive" }),
  });

  const audienceLabel = audience === "all"
    ? t.notifications.audienceAll
    : audience === "premium"
    ? t.notifications.audiencePremium
    : audience === "regular"
    ? t.notifications.audienceRegular
    : t.notifications.audienceEveryone;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-primary" />
            {t.notifications.broadcastTitle}
          </DialogTitle>
          <DialogDescription>
            {t.notifications.broadcastDesc}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          <div>
            <label className="text-sm font-medium text-foreground mb-1.5 block">{t.notifications.audienceLabel}</label>
            <Select value={audience} onValueChange={(v) => setAudience(v as typeof audience)}>
              <SelectTrigger data-testid="select-broadcast-audience" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" data-testid="audience-all">{t.notifications.audienceAll}</SelectItem>
                <SelectItem value="premium" data-testid="audience-premium">{t.notifications.audiencePremium}</SelectItem>
                <SelectItem value="regular" data-testid="audience-regular">{t.notifications.audienceRegular}</SelectItem>
                <SelectItem value="everyone" data-testid="audience-everyone">{t.notifications.audienceEveryone}</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground mt-1">
              {audience === "everyone" ? t.notifications.audienceEveryoneDesc : t.notifications.audienceDesc}
            </p>
          </div>
          <div>
            <label className="text-sm font-medium text-foreground mb-1.5 block">{t.notifications.titleLabel}</label>
            <Input
              data-testid="input-broadcast-title"
              placeholder={t.notifications.broadcastTitlePlaceholder}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground mb-1.5 block">{t.notifications.messageLabel}</label>
            <Textarea
              data-testid="input-broadcast-message"
              placeholder={t.notifications.describeUpdate}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
            />
          </div>
          <Button
            data-testid="button-send-broadcast"
            onClick={() => broadcast.mutate()}
            disabled={!title.trim() || !message.trim() || broadcast.isPending}
            className="w-full gap-2"
          >
            <Megaphone className="w-4 h-4" />
            {broadcast.isPending
              ? t.notifications.broadcastSending
              : `${t.notifications.broadcastSend} — ${audienceLabel}`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ShareNoteDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [toUserId, setToUserId] = useState("");
  const [noteId, setNoteId] = useState("");
  const [customMessage, setCustomMessage] = useState("");
  const [userSearch, setUserSearch] = useState("");

  const { data: userList = [] } = useQuery<{ id: string; name: string; email: string | null; image: string | null }[]>({
    queryKey: ["/api/notifications/users"],
    enabled: open,
  });

  const { data: notes = [] } = useQuery<(Note & { bookName: string })[]>({
    queryKey: ["/api/notes"],
    enabled: open,
  });

  const shareNote = useMutation({
    mutationFn: () =>
      apiRequest("POST", "/api/notifications/share-note", {
        toUserId,
        noteId: Number(noteId),
        message: customMessage || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      toast({ title: t.notifications.noteShared });
      setToUserId("");
      setNoteId("");
      setCustomMessage("");
      onOpenChange(false);
    },
    onError: () => toast({ title: t.notifications.failedShareNote, variant: "destructive" }),
  });

  const filteredUsers = userList.filter((u) => {
    if (!userSearch.trim()) return true;
    const q = userSearch.toLowerCase();
    return u.name.toLowerCase().includes(q) || (u.email?.toLowerCase().includes(q) ?? false);
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="w-5 h-5 text-green-500" />
            {t.notifications.shareStudyNote}
          </DialogTitle>
          <DialogDescription>
            {t.notifications.shareStudyNoteDesc}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <div>
            <label className="text-sm font-medium text-foreground mb-1.5 block">{t.notifications.selectNote}</label>
            {notes.length > 0 ? (
              <Select value={noteId} onValueChange={setNoteId}>
                <SelectTrigger data-testid="select-note">
                  <SelectValue placeholder={t.notifications.chooseNote} />
                </SelectTrigger>
                <SelectContent>
                  {notes.map((n) => (
                    <SelectItem key={n.id} value={String(n.id)}>
                      {n.bookName} {n.chapter}:{n.verse} - {n.content.substring(0, 50)}
                      {n.content.length > 50 ? "..." : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <p className="text-sm text-muted-foreground py-2">
                {t.notifications.noSavedNotes}
              </p>
            )}
          </div>
          <div>
            <label className="text-sm font-medium text-foreground mb-1.5 block">{t.notifications.recipient}</label>
            <div className="relative mb-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input
                data-testid="input-share-user-search"
                placeholder={t.notifications.searchUsers}
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="pl-9 h-9"
              />
            </div>
            <div className="max-h-32 overflow-y-auto border rounded-lg divide-y divide-border/50">
              {filteredUsers.map((u) => (
                <button
                  key={u.id}
                  data-testid={`button-share-select-user-${u.id}`}
                  onClick={() => setToUserId(u.id)}
                  className={`w-full flex items-center gap-2 px-3 py-2 text-left text-sm hover:bg-accent transition-colors ${
                    toUserId === u.id ? "bg-primary/10 text-primary" : ""
                  }`}
                >
                  {u.image ? (
                    <img src={u.image} alt="" className="w-6 h-6 rounded-full object-cover" />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-[10px] text-primary font-bold">
                      {u.name[0]?.toUpperCase() || "?"}
                    </div>
                  )}
                  <span className="truncate font-medium">{u.name}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-foreground mb-1.5 block">{t.notifications.addMessageOptional}</label>
            <Textarea
              data-testid="input-share-message"
              placeholder={t.notifications.addPersonalMessage}
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              rows={2}
            />
          </div>
          <Button
            data-testid="button-share-note"
            onClick={() => shareNote.mutate()}
            disabled={!toUserId || !noteId || shareNote.isPending}
            className="w-full gap-2"
          >
            <Share2 className="w-4 h-4" />
            {shareNote.isPending ? t.notifications.sharing : t.notifications.shareNote}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function NotificationsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const [showSendMessage, setShowSendMessage] = useState(false);
  const [showShareNote, setShowShareNote] = useState(false);
  const [showBroadcast, setShowBroadcast] = useState(false);
  const [filter, setFilter] = useState<"all" | "unread" | "messages" | "new_users">("all");
  const { toast } = useToast();
  const push = usePushNotifications();
  const { t } = useLanguage();

  const { data: notifications = [], isLoading } = useQuery<NotificationWithUser[]>({
    queryKey: ["/api/notifications"],
    enabled: !!user,
  });

  const markRead = useMutation({
    mutationFn: (id: number) => apiRequest("PATCH", `/api/notifications/${id}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications/unread-count"] });
    },
  });

  const markAllRead = useMutation({
    mutationFn: () => apiRequest("PATCH", "/api/notifications/read-all"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications/unread-count"] });
      toast({ title: "All notifications marked as read" });
    },
  });

  const deleteNotif = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/notifications/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications/unread-count"] });
    },
  });

  if (authLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  const { data: broadcasts = [], isLoading: broadcastsLoading } = useQuery<NotificationWithUser[]>({
    queryKey: ["/api/notifications/broadcasts"],
    enabled: !user,
  });

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto p-4 space-y-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Megaphone className="w-5 h-5 text-primary" />
            <h1 className="font-serif text-xl font-bold text-foreground" data-testid="text-announcements-title">
              {t.notifications.announcements || "Announcements"}
            </h1>
          </div>
          <p className="text-sm text-muted-foreground font-sans">
            {t.notifications.announcementsDesc || "Latest updates from the ISB team"}
          </p>
        </div>

        {broadcastsLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full" />
          </div>
        ) : broadcasts.length === 0 ? (
          <div className="text-center py-12">
            <Bell className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground font-sans">{t.notifications.noAnnouncements || "No announcements yet"}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {broadcasts.map((b) => (
              <div
                key={b.id}
                data-testid={`card-broadcast-${b.id}`}
                className="p-4 rounded-lg border border-primary/20 bg-primary/5"
              >
                <div className="flex items-start gap-3">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-medium text-foreground">
                        {b.fromUserName || t.notifications.system}
                      </span>
                      <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                      <span className="text-xs text-muted-foreground ml-auto">
                        {timeAgo(b.createdAt, t.notifications)}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-foreground mb-0.5">{b.title}</p>
                    <p className="text-sm text-muted-foreground">{b.message}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="text-center pt-4 border-t border-border/50">
          <p className="font-sans text-sm text-muted-foreground mb-3">
            {t.notifications.signInForMore || "Sign in to receive personal notifications and messages"}
          </p>
          <Button asChild data-testid="button-sign-in">
            <a href="/api/login">{t.notifications.signIn || "Sign In"}</a>
          </Button>
        </div>
      </div>
    );
  }
  const unreadCount = notifications.filter((n) => !n.read).length;

  const filtered = notifications.filter((n) => {
    if (filter === "unread") return !n.read;
    if (filter === "messages") return n.type === "message" || n.type === "admin_message";
    if (filter === "new_users") return n.type === "new_user";
    return true;
  });

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Bell className="w-6 h-6 text-primary" />
            <h1 className="font-serif text-2xl font-bold text-foreground" data-testid="text-notifications-title">
              {user.isAdmin ? t.notifications.adminTitle : t.notifications.title}
            </h1>
          </div>
          <p className="font-sans text-sm text-muted-foreground">
            {user.isAdmin
              ? t.notifications.adminSubtitle
              : t.notifications.subtitle}
          </p>
        </div>
        {unreadCount > 0 && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-semibold">
            <span data-testid="text-unread-count">{unreadCount}</span>
            <span>{t.notifications.unreadLabel}</span>
          </div>
        )}
      </div>

      {push.state !== "unsupported" && (
        <div className={`flex items-center justify-between gap-3 rounded-xl border p-3 ${
          push.state === "subscribed"
            ? "bg-emerald-500/5 border-emerald-500/20"
            : push.state === "denied"
              ? "bg-destructive/5 border-destructive/20"
              : "bg-muted/50 border-border"
        }`} data-testid="push-notification-banner">
          <div className="flex items-center gap-3 min-w-0">
            <div className={`p-2 rounded-lg ${
              push.state === "subscribed" ? "bg-emerald-500/10" : "bg-muted"
            }`}>
              {push.state === "subscribed" ? (
                <BellRing className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Smartphone className="w-4 h-4 text-muted-foreground" />
              )}
            </div>
            <div className="min-w-0">
              <p className="font-sans text-sm font-medium text-foreground">
                {push.state === "subscribed"
                  ? t.notifications.pushEnabled
                  : push.state === "denied"
                    ? t.notifications.pushDenied
                    : t.notifications.enablePushLabel}
              </p>
              <p className="font-sans text-xs text-muted-foreground truncate">
                {push.state === "subscribed"
                  ? t.notifications.pushEnabledDesc
                  : push.state === "denied"
                    ? t.notifications.pushDeniedDesc
                    : t.notifications.pushPromptDesc}
              </p>
            </div>
          </div>
          {push.state === "subscribed" ? (
            <Button
              variant="ghost"
              size="sm"
              className="font-sans text-xs flex-shrink-0"
              onClick={push.unsubscribe}
              disabled={push.state === "loading" as any}
              data-testid="button-disable-push"
            >
              {t.notifications.disable}
            </Button>
          ) : push.state !== "denied" ? (
            <Button
              variant="default"
              size="sm"
              className="font-sans text-xs flex-shrink-0 gap-1"
              onClick={push.subscribe}
              disabled={push.state === "loading" as any}
              data-testid="button-enable-push"
            >
              <BellRing className="w-3 h-3" />
              {t.notifications.enable}
            </Button>
          ) : null}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Button
          data-testid="button-send-message"
          variant="default"
          size="sm"
          className="gap-1.5"
          onClick={() => setShowSendMessage(true)}
        >
          <Send className="w-3.5 h-3.5" />
          {user.isAdmin ? t.notifications.messageUser : t.notifications.sendMessage}
        </Button>
        {user.isAdmin && (
          <Button
            data-testid="button-broadcast"
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => setShowBroadcast(true)}
          >
            <Megaphone className="w-3.5 h-3.5" />
            {t.notifications.broadcastUpdate}
          </Button>
        )}
        {!user.isAdmin && (
          <Button
            data-testid="button-share-note"
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => setShowShareNote(true)}
          >
            <Share2 className="w-3.5 h-3.5" />
            {t.notifications.shareNote}
          </Button>
        )}
        {unreadCount > 0 && (
          <Button
            data-testid="button-mark-all-read"
            variant="ghost"
            size="sm"
            className="gap-1.5 ml-auto"
            onClick={() => markAllRead.mutate()}
            disabled={markAllRead.isPending}
          >
            <CheckCheck className="w-3.5 h-3.5" />
            {t.notifications.markAllRead}
          </Button>
        )}
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {(["all", "unread", "messages", ...(user.isAdmin ? ["new_users" as const] : [])] as const).map((f) => (
          <button
            key={f}
            data-testid={`button-filter-${f}`}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
              filter === f
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-accent"
            }`}
          >
            {f === "all" ? t.notifications.all : f === "unread" ? t.notifications.unread : f === "messages" ? t.notifications.messages : t.notifications.newUsers}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 rounded-lg bg-muted animate-pulse" />
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="space-y-2">
          {filtered.map((notif) => (
            <NotificationCard
              key={notif.id}
              notif={notif}
              onMarkRead={(id) => markRead.mutate(id)}
              onDelete={(id) => deleteNotif.mutate(id)}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <MessageSquare className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="font-sans text-muted-foreground" data-testid="text-no-notifications">
            {filter === "all"
              ? t.notifications.noNotifications
              : filter === "unread"
              ? t.notifications.noUnread
              : filter === "messages"
              ? t.notifications.noMessages
              : t.notifications.noNewUsers}
          </p>
        </div>
      )}

      <SendMessageDialog
        open={showSendMessage}
        onOpenChange={setShowSendMessage}
        isAdmin={!!user.isAdmin}
      />
      <ShareNoteDialog
        open={showShareNote}
        onOpenChange={setShowShareNote}
      />
      {user.isAdmin && (
        <BroadcastDialog
          open={showBroadcast}
          onOpenChange={setShowBroadcast}
        />
      )}
    </div>
  );
}
