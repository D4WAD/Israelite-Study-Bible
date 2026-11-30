import { customResponseFetch as fetch } from "@workspace/api-client-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { Link } from "wouter";
import type { NotificationWithUser } from "@shared/schema";
import type { Note } from "@shared/schema";
import { useState } from "react";
import { useLanguage } from "@/lib/i18n";
import {
  Bell, BellRing, CheckCheck, Trash2, Mail, Send, Share2, Star,
  UserPlus, MessageSquare, BookOpen, ChevronDown, X, Search, Smartphone, Megaphone, Globe, Loader2, ArrowLeft, Inbox,
} from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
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
          {notif.type === "study_reminder" && (
            <Link href="/study-plan" className="mt-2 inline-block text-sm font-medium text-primary underline">
              {language === "es" ? "Abrir el plan de estudio" : "Open study plan"}
            </Link>
          )}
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
      queryClient.invalidateQueries({ queryKey: ["/api/notifications/conversations"] });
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

type Conversation = {
  otherUserId: string;
  otherUserName: string | null;
  otherUserImage: string | null;
  otherUserIsAdmin: boolean;
  lastMessage: string;
  lastMessageAt: string | null;
  lastMessageFromMe: boolean;
  unreadCount: number;
};

type ThreadMessage = {
  id: number;
  fromMe: boolean;
  message: string;
  createdAt: string | null;
  read: boolean;
  type: string;
};

function MessagesInbox({
  currentUserIsAdmin,
  onCompose,
}: {
  currentUserIsAdmin: boolean;
  onCompose: () => void;
}) {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [reply, setReply] = useState("");

  const { data: conversations = [], isLoading: convosLoading } = useQuery<Conversation[]>({
    queryKey: ["/api/notifications/conversations"],
  });

  const selected = conversations.find((c) => c.otherUserId === selectedUserId);

  const { data: thread = [], isLoading: threadLoading } = useQuery<ThreadMessage[]>({
    queryKey: ["/api/notifications/thread", selectedUserId],
    queryFn: async () => {
      if (!selectedUserId) return [];
      const res = await fetch(
        `/api/notifications/thread/${encodeURIComponent(selectedUserId)}`,
        { credentials: "include" },
      );
      if (!res.ok) throw new Error("Failed to load thread");
      return res.json();
    },
    enabled: !!selectedUserId,
  });

  const markRead = useMutation({
    mutationFn: (otherUserId: string) =>
      apiRequest("POST", `/api/notifications/thread/${encodeURIComponent(otherUserId)}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications/conversations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications/unread-count"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
    },
  });

  const openConversation = (id: string) => {
    setSelectedUserId(id);
    const convo = conversations.find((c) => c.otherUserId === id);
    if (convo && convo.unreadCount > 0) markRead.mutate(id);
  };

  const sendReply = useMutation({
    mutationFn: async () => {
      if (!selectedUserId || !reply.trim()) throw new Error("Empty");
      // Admins replying to a user always use the admin DM endpoint so the
      // recipient sees the message clearly badged. Non-admins use the regular
      // user-to-user message endpoint.
      const endpoint = currentUserIsAdmin ? "/api/admin/notify-user" : "/api/notifications/message";
      return apiRequest("POST", endpoint, { toUserId: selectedUserId, message: reply.trim() });
    },
    onSuccess: () => {
      setReply("");
      queryClient.invalidateQueries({ queryKey: ["/api/notifications/conversations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications/thread", selectedUserId] });
    },
    onError: (err: any) => {
      toast({
        title: t.notifications.failedSendMessage || "Failed to send",
        description: err?.message,
        variant: "destructive",
      });
    },
  });

  function timeShort(date: string | null): string {
    if (!date) return "";
    const d = new Date(date);
    const now = new Date();
    const sameDay = d.toDateString() === now.toDateString();
    if (sameDay) return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    const diffDays = Math.floor((now.getTime() - d.getTime()) / 86400_000);
    if (diffDays < 7) return d.toLocaleDateString([], { weekday: "short" });
    return d.toLocaleDateString();
  }

  // List-only view on mobile when nothing selected; thread-only view when a
  // conversation is opened. On md+ both panes show side-by-side.
  return (
    <div className="grid md:grid-cols-[300px_1fr] gap-0 rounded-xl border border-border/60 bg-card overflow-hidden h-[70vh] min-h-[500px] max-h-[800px]">
      {/* Conversation list */}
      <div className={`${selectedUserId ? "hidden md:flex" : "flex"} flex-col border-r border-border/60 bg-card/50 min-h-0 overflow-hidden`}>
        <div className="p-3 border-b border-border/60 flex items-center gap-2">
          <Inbox className="w-4 h-4 text-primary" />
          <h3 className="font-medium text-sm" data-testid="text-inbox-heading">
            {t.notifications.inboxTitle || "Inbox"}
          </h3>
          <span className="text-xs text-muted-foreground" data-testid="text-conversation-count">
            {conversations.length}
          </span>
          <Button
            size="sm"
            variant="default"
            className="ml-auto h-7 gap-1 px-2 text-xs"
            onClick={onCompose}
            data-testid="button-compose-message"
          >
            <Send className="w-3 h-3" />
            {t.notifications.compose || "New"}
          </Button>
        </div>
        <ScrollArea className="flex-1 min-h-0">
          {convosLoading ? (
            <div className="p-3 space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 rounded-md bg-muted animate-pulse" />
              ))}
            </div>
          ) : conversations.length === 0 ? (
            <div className="p-8 text-center">
              <MessageSquare className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground mb-3" data-testid="text-no-conversations">
                {t.notifications.noConversations || "No messages yet."}
              </p>
              <Button size="sm" variant="outline" onClick={onCompose} className="gap-1.5" data-testid="button-compose-empty">
                <Send className="w-3.5 h-3.5" />
                {t.notifications.startConversation || "Start a conversation"}
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-border/40">
              {conversations.map((c) => {
                const isActive = selectedUserId === c.otherUserId;
                const initial = (c.otherUserName || "?")[0].toUpperCase();
                return (
                  <button
                    key={c.otherUserId}
                    type="button"
                    onClick={() => openConversation(c.otherUserId)}
                    data-testid={`button-conversation-${c.otherUserId}`}
                    className={`w-full text-left px-3 py-2.5 flex items-start gap-2.5 transition-colors hover-elevate ${
                      isActive ? "bg-primary/10" : c.unreadCount > 0 ? "bg-primary/5" : ""
                    }`}
                  >
                    {c.otherUserImage ? (
                      <img src={c.otherUserImage} alt="" className="w-9 h-9 rounded-full object-cover shrink-0" />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-primary/15 flex items-center justify-center text-xs font-semibold text-primary shrink-0">
                        {initial}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-medium truncate" data-testid={`text-conversation-name-${c.otherUserId}`}>
                          {c.otherUserName || "Unknown"}
                        </span>
                        {c.otherUserIsAdmin && (
                          <Star className="w-3 h-3 text-amber-500 fill-amber-500 shrink-0" />
                        )}
                        <span className="ml-auto text-[10px] text-muted-foreground shrink-0">
                          {timeShort(c.lastMessageAt)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <p className={`text-xs truncate ${c.unreadCount > 0 && !c.lastMessageFromMe ? "text-foreground font-medium" : "text-muted-foreground"}`}>
                          {c.lastMessageFromMe ? "You: " : ""}
                          {c.lastMessage}
                        </p>
                        {c.unreadCount > 0 && (
                          <span
                            className="ml-auto shrink-0 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-semibold"
                            data-testid={`badge-unread-${c.otherUserId}`}
                          >
                            {c.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Thread / reply pane */}
      <div className={`${selectedUserId ? "flex" : "hidden md:flex"} flex-col bg-background min-h-0 overflow-hidden`}>
        {!selectedUserId ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <Mail className="w-12 h-12 text-muted-foreground/30 mb-3" />
            <p className="text-sm text-muted-foreground" data-testid="text-select-conversation">
              {t.notifications.selectConversation || "Select a conversation to read messages."}
            </p>
          </div>
        ) : (
          <>
            <div className="px-3 py-2.5 border-b border-border/60 flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden h-8 w-8"
                onClick={() => setSelectedUserId(null)}
                data-testid="button-back-to-conversations"
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              {selected?.otherUserImage ? (
                <img src={selected.otherUserImage} alt="" className="w-8 h-8 rounded-full object-cover" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-primary/15 flex items-center justify-center text-xs font-semibold text-primary">
                  {(selected?.otherUserName || "?")[0].toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-sm font-medium truncate" data-testid="text-thread-name">
                  {selected?.otherUserName || "Unknown"}
                </p>
                {selected?.otherUserIsAdmin && (
                  <p className="text-[10px] text-amber-600 dark:text-amber-400 flex items-center gap-0.5">
                    <Star className="w-2.5 h-2.5 fill-amber-500" /> Admin
                  </p>
                )}
              </div>
            </div>
            <ScrollArea className="flex-1 min-h-0 p-3">
              {threadLoading ? (
                <div className="flex justify-center pt-6">
                  <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                </div>
              ) : thread.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground py-10">
                  {t.notifications.noMessagesInThread || "No messages yet."}
                </p>
              ) : (
                <div className="space-y-2">
                  {thread.map((m) => (
                    <div
                      key={m.id}
                      className={`flex ${m.fromMe ? "justify-end" : "justify-start"}`}
                      data-testid={`message-bubble-${m.id}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap break-words ${
                          m.fromMe
                            ? "bg-primary text-primary-foreground rounded-br-sm"
                            : m.type === "admin_message"
                            ? "bg-amber-100 dark:bg-amber-900/30 text-foreground border border-amber-200 dark:border-amber-800/60 rounded-bl-sm"
                            : "bg-muted text-foreground rounded-bl-sm"
                        }`}
                      >
                        {!m.fromMe && m.type === "admin_message" && (
                          <p className="flex items-center gap-1 text-[10px] font-semibold text-amber-700 dark:text-amber-400 mb-0.5">
                            <Star className="w-2.5 h-2.5 fill-amber-500" /> From Admin
                          </p>
                        )}
                        <p>{m.message}</p>
                        <p className={`text-[10px] mt-1 ${m.fromMe ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                          {timeShort(m.createdAt)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
            <div className="border-t border-border/60 p-2.5 flex items-end gap-2 bg-card/40">
              <Textarea
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder={t.notifications.replyPlaceholder || "Type a reply…"}
                rows={1}
                className="resize-none min-h-9 max-h-32"
                data-testid="input-reply"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    if (reply.trim() && !sendReply.isPending) sendReply.mutate();
                  }
                }}
              />
              <Button
                size="icon"
                onClick={() => sendReply.mutate()}
                disabled={!reply.trim() || sendReply.isPending}
                data-testid="button-send-reply"
                className="shrink-0"
              >
                {sendReply.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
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

  const { data: broadcasts = [], isLoading: broadcastsLoading } = useQuery<NotificationWithUser[]>({
    queryKey: ["/api/notifications/broadcasts"],
    enabled: !authLoading && !user,
  });

  if (authLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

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
            <a href="/sign-in">{t.notifications.signIn || "Sign In"}</a>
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

      {push.error && (
        <p role="alert" className="text-sm text-destructive" data-testid="push-notification-error">
          {push.error}
        </p>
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

      <Tabs defaultValue="notifications" className="w-full">
        <TabsList className="grid w-full grid-cols-2" data-testid="tabs-notifications">
          <TabsTrigger value="notifications" data-testid="tab-notifications">
            <Bell className="w-4 h-4 mr-1.5" />
            {t.notifications.title || "Notifications"}
          </TabsTrigger>
          <TabsTrigger value="messages" data-testid="tab-messages">
            <Inbox className="w-4 h-4 mr-1.5" />
            {t.notifications.messages || "Messages"}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="notifications" className="mt-3 space-y-3">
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
        </TabsContent>

        <TabsContent value="messages" className="mt-3">
          <MessagesInbox
            currentUserIsAdmin={!!user.isAdmin}
            onCompose={() => setShowSendMessage(true)}
          />
        </TabsContent>
      </Tabs>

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
