import { customResponseFetch as fetch } from "@workspace/api-client-react";
import { useState, useRef, useEffect, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Bot, Send, Plus, Trash2, MessageSquare, Loader2, Sparkles, History, ArrowLeft } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Users } from "lucide-react";
import type { Conversation, Message } from "@shared/schema";

type AdminConversation = Conversation & {
  userEmail: string | null;
  userFirstName: string | null;
  userLastName: string | null;
};

function formatMarkdown(text: string) {
  const lines = text.split("\n");
  const result: JSX.Element[] = [];
  let inCodeBlock = false;
  let codeLines: string[] = [];
  let listItems: JSX.Element[] = [];
  let listType: "ul" | "ol" | null = null;

  function flushList() {
    if (listItems.length > 0 && listType) {
      const Tag = listType;
      result.push(<Tag key={`list-${result.length}`} className={listType === "ul" ? "ml-4 list-disc space-y-1 my-1" : "ml-4 list-decimal space-y-1 my-1"}>{listItems}</Tag>);
      listItems = [];
      listType = null;
    }
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.startsWith("```")) {
      flushList();
      if (inCodeBlock) {
        result.push(
          <pre key={`code-${i}`} className="bg-muted/50 rounded-lg p-3 my-2 text-sm overflow-x-auto font-mono">
            {codeLines.join("\n")}
          </pre>
        );
        codeLines = [];
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
      }
      continue;
    }

    if (inCodeBlock) {
      codeLines.push(line);
      continue;
    }

    if (line.startsWith("- ") || line.startsWith("* ")) {
      if (listType !== "ul") { flushList(); listType = "ul"; }
      listItems.push(<li key={i}>{processInline(line.slice(2))}</li>);
    } else if (/^\d+\.\s/.test(line)) {
      if (listType !== "ol") { flushList(); listType = "ol"; }
      const match = line.match(/^(\d+)\.\s(.*)$/);
      if (match) listItems.push(<li key={i}>{processInline(match[2])}</li>);
    } else {
      flushList();
      if (line.startsWith("### ")) {
        result.push(<h3 key={i} className="font-serif font-bold text-base mt-3 mb-1">{processInline(line.slice(4))}</h3>);
      } else if (line.startsWith("## ")) {
        result.push(<h2 key={i} className="font-serif font-bold text-lg mt-3 mb-1">{processInline(line.slice(3))}</h2>);
      } else if (line.startsWith("# ")) {
        result.push(<h1 key={i} className="font-serif font-bold text-xl mt-3 mb-1">{processInline(line.slice(2))}</h1>);
      } else if (line.trim() === "") {
        result.push(<br key={i} />);
      } else {
        result.push(<p key={i} className="mb-1">{processInline(line)}</p>);
      }
    }
  }
  flushList();
  return result;
}

function processInline(text: string): (string | JSX.Element)[] {
  const parts: (string | JSX.Element)[] = [];
  const regex = /(\*\*\*(.+?)\*\*\*|\*\*(.+?)\*\*|\*(.+?)\*|`(.+?)`)/g;
  let lastIndex = 0;
  let match;
  let keyIdx = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    if (match[2]) {
      parts.push(<strong key={keyIdx++} className="italic">{match[2]}</strong>);
    } else if (match[3]) {
      parts.push(<strong key={keyIdx++}>{match[3]}</strong>);
    } else if (match[4]) {
      parts.push(<em key={keyIdx++}>{match[4]}</em>);
    } else if (match[5]) {
      parts.push(<code key={keyIdx++} className="bg-muted/50 px-1.5 py-0.5 rounded text-sm font-mono">{match[5]}</code>);
    }
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts.length ? parts : [text];
}

function TimeAgo({ date, t }: { date: string | Date; t: any }) {
  const now = new Date();
  const then = new Date(date);
  const seconds = Math.floor((now.getTime() - then.getTime()) / 1000);
  if (seconds < 60) return <span>{t.bibleAI.justNow}</span>;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return <span>{t.bibleAI.minutesAgo.replace("{n}", String(minutes))}</span>;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return <span>{t.bibleAI.hoursAgo.replace("{n}", String(hours))}</span>;
  const days = Math.floor(hours / 24);
  if (days < 30) return <span>{t.bibleAI.daysAgo.replace("{n}", String(days))}</span>;
  return <span>{then.toLocaleDateString()}</span>;
}

const SUGGESTED_QUESTIONS = [
  "What are the 10 Commandments?",
  "Explain the meaning of Yahawah",
  "Who are the 12 tribes of Yasharahla?",
  "What prophecies did Yahawashi fulfill?",
  "Explain Deuteronomy 28",
  "What are the feast days?",
];

const INPUT_KEY = "isb_bible_ai_input";
const CONV_KEY = "isb_bible_ai_conv";
const TAB_KEY = "isb_bible_ai_tab";

export default function BibleAIPage() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const { user } = useAuth();
  const isAdmin = !!user?.isAdmin;
  const [activeConversationId, setActiveConversationId] = useState<number | null>(() => {
    const saved = sessionStorage.getItem(CONV_KEY);
    return saved ? parseInt(saved) : null;
  });
  const [adminConversationId, setAdminConversationId] = useState<number | null>(null);
  const [input, setInput] = useState(() => sessionStorage.getItem(INPUT_KEY) || "");
  const [streamingText, setStreamingText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const update = () => setIsOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  const [activeTab, setActiveTab] = useState<"chat" | "history" | "admin">(() => {
    const saved = sessionStorage.getItem(TAB_KEY) as "chat" | "history" | "admin" | null;
    return saved || "chat";
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    sessionStorage.setItem(INPUT_KEY, input);
  }, [input]);

  useEffect(() => {
    if (activeConversationId !== null) {
      sessionStorage.setItem(CONV_KEY, String(activeConversationId));
    } else {
      sessionStorage.removeItem(CONV_KEY);
    }
  }, [activeConversationId]);

  useEffect(() => {
    sessionStorage.setItem(TAB_KEY, activeTab);
  }, [activeTab]);

  const { data: conversations = [] } = useQuery<Conversation[]>({
    queryKey: ["/api/conversations"],
  });

  const { data: activeConversation } = useQuery<{ id: number; title: string; messages: Message[] }>({
    queryKey: ["/api/conversations", activeConversationId],
    enabled: !!activeConversationId,
  });

  const { data: adminConversations = [] } = useQuery<AdminConversation[]>({
    queryKey: ["/api/admin/conversations"],
    enabled: isAdmin && activeTab === "admin",
  });

  const { data: adminConversation } = useQuery<{ id: number; title: string; messages: Message[] }>({
    queryKey: ["/api/admin/conversations", adminConversationId],
    enabled: isAdmin && !!adminConversationId,
  });

  const createConversation = useMutation({
    mutationFn: async (title: string) => {
      const res = await apiRequest("POST", "/api/conversations", { title });
      return res.json();
    },
    onSuccess: (data: Conversation) => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      setActiveConversationId(data.id);
    },
  });

  const clearAllConversations = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", "/api/conversations");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      setActiveConversationId(null);
    },
  });

  const deleteConversation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/conversations/${id}`);
    },
    onSuccess: (_, deletedId) => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      if (activeConversationId === deletedId) {
        setActiveConversationId(null);
      }
    },
  });

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [activeConversation?.messages, streamingText, scrollToBottom]);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || isStreaming) return;
    if (!navigator.onLine) {
      toast({ title: "Internet connection required", description: "Connect to the internet to ask Bible AI a question.", variant: "destructive" });
      return;
    }

    let convId = activeConversationId;
    setIsStreaming(true);
    try {
    if (!convId) {
      const shortTitle = text.slice(0, 50) + (text.length > 50 ? "..." : "");
      const conv = await createConversation.mutateAsync(shortTitle);
      convId = conv.id;
    }

    setInput("");
    setIsStreaming(true);
    setStreamingText("");
    setActiveTab("chat");

    queryClient.setQueryData(
      ["/api/conversations", convId],
      (old: any) => {
        if (!old) return { id: convId, title: t.bibleAI.newChat, messages: [{ id: Date.now(), conversationId: convId, role: "user", content: text, createdAt: new Date().toISOString() }] };
        return { ...old, messages: [...(old.messages || []), { id: Date.now(), conversationId: convId, role: "user", content: text, createdAt: new Date().toISOString() }] };
      }
    );

      const response = await fetch(`/api/conversations/${convId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text }),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(response.status === 401
          ? "Please sign in again to use Bible AI."
          : body?.error || body?.message || "Bible AI could not respond. Please try again.");
      }
      const reader = response.body?.getReader();
      if (!reader) throw new Error("Bible AI could not open a response. Please try again.");
      const decoder = new TextDecoder();
      let fullText = "";
      let buffer = "";
      let streamDone = false;

      if (reader) {
        while (!streamDone) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const parts = buffer.split("\n");
          buffer = parts.pop() || "";

          for (const part of parts) {
            const line = part.trim();
            if (line.startsWith("data: ")) {
                const data = JSON.parse(line.slice(6));
                if (data.error) throw new Error(data.error);
                if (data.content) {
                  fullText += data.content;
                  setStreamingText(fullText);
                }
                if (data.done) {
                  streamDone = true;
                  break;
                }
            }
          }
        }
        reader.cancel();
      }

      if (!streamDone || !fullText.trim()) {
        throw new Error("Bible AI's response was interrupted. Please try again.");
      }
      setStreamingText("");
      queryClient.invalidateQueries({ queryKey: ["/api/conversations", convId] });
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
    } catch (error) {
      console.error("Error sending message:", error);
      toast({
        title: "Bible AI could not respond",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      if (convId) queryClient.invalidateQueries({ queryKey: ["/api/conversations", convId] });
      setIsStreaming(false);
    }
  }, [activeConversationId, isStreaming, createConversation, toast, t.bibleAI.newChat]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const messages = activeConversation?.messages || [];

  return (
    <div className="flex flex-col bg-background h-[calc(100dvh-57px)] md:h-[calc(100dvh-57px)] pb-5 md:pb-0" data-testid="bible-ai-page">
      <div className="p-3 border-b border-border/40 bg-card/30 backdrop-blur-sm">
        <div className="max-w-3xl mx-auto">
          <p className="text-xs text-muted-foreground mb-2" role="status">
            {!isOnline
              ? "You're offline. Connect to the internet to use Bible AI."
              : !user ? "No sign-in required. Guest chats stay with this browser session; clearing cookies or session expiry removes access." : "Bible AI is available with an internet connection."}
          </p>
          {activeTab === "chat" && !activeConversationId && messages.length === 0 && (
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <Sparkles className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h1 className="text-lg font-serif font-bold text-foreground" data-testid="text-bible-ai-title">{t.bibleAI.title}</h1>
                <p className="text-xs text-muted-foreground">{t.bibleAI.subtitle}</p>
              </div>
            </div>
          )}
          {activeTab === "history" && activeConversationId && (
            <div className="flex items-center gap-2 mb-3">
              <Button
                data-testid="button-back-to-history"
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0"
                onClick={() => {
                  setActiveConversationId(null);
                  setActiveTab("history");
                }}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <span className="font-serif font-bold text-sm text-foreground truncate">
                {activeConversation?.title || t.common.loading}
              </span>
            </div>
          )}
          {activeTab === "admin" && adminConversationId && (
            <div className="flex items-center gap-2 mb-3">
              <Button
                data-testid="button-back-to-admin"
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0"
                onClick={() => setAdminConversationId(null)}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <span className="font-serif font-bold text-sm text-foreground truncate">
                {adminConversation?.title || t.common.loading}
              </span>
            </div>
          )}
          <div className="flex gap-2">
            <Textarea
              ref={textareaRef}
              data-testid="input-message"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t.bibleAI.placeholder}
              className="min-h-[44px] max-h-32 resize-none rounded-xl bg-background border-border"
              rows={1}
            />
            <Button
              data-testid="button-send"
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || isStreaming || !isOnline}
              size="icon"
              className="rounded-xl shrink-0"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="flex border-b border-border/40 bg-card/20">
        <button
          data-testid="tab-chat"
          className={cn(
            "flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium transition-colors",
            activeTab === "chat"
              ? "text-primary border-b-2 border-primary"
              : "text-muted-foreground hover:text-foreground"
          )}
          onClick={() => setActiveTab("chat")}
        >
          <MessageSquare className="h-3.5 w-3.5" />
          {t.bibleAI.chat}
        </button>
        <button
          data-testid="tab-history"
          className={cn(
            "flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium transition-colors relative",
            activeTab === "history"
              ? "text-primary border-b-2 border-primary"
              : "text-muted-foreground hover:text-foreground"
          )}
          onClick={() => setActiveTab("history")}
        >
          <History className="h-3.5 w-3.5" />
          {t.bibleAI.history}
          {conversations.length > 0 && (
            <span className="ml-1 bg-primary/10 text-primary text-[10px] font-bold rounded-full px-1.5 py-0.5 min-w-[18px] text-center">
              {conversations.length}
            </span>
          )}
        </button>
        {isAdmin && (
          <button
            data-testid="tab-admin"
            className={cn(
              "flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium transition-colors relative",
              activeTab === "admin"
                ? "text-primary border-b-2 border-primary"
                : "text-muted-foreground hover:text-foreground"
            )}
            onClick={() => setActiveTab("admin")}
          >
            <Users className="h-3.5 w-3.5" />
            {t.bibleAI.allUsers}
            {adminConversations.length > 0 && (
              <span className="ml-1 bg-primary/10 text-primary text-[10px] font-bold rounded-full px-1.5 py-0.5 min-w-[18px] text-center">
                {adminConversations.length}
              </span>
            )}
          </button>
        )}
      </div>

      {activeTab === "chat" ? (
        <>
          {!activeConversationId && messages.length === 0 ? (
            <div className="flex-1 overflow-y-auto p-4 max-w-3xl mx-auto w-full">
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-3">{t.bibleAI.suggestedQuestions}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    data-testid={`button-suggestion-${q.slice(0, 20).replace(/\s/g, '-')}`}
                    className="text-left px-4 py-3 rounded-xl border border-border bg-card hover:bg-accent text-sm text-foreground transition-colors"
                    onClick={() => sendMessage(q)}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <ScrollArea className="flex-1">
              <div className="max-w-3xl mx-auto w-full p-4 space-y-4">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    data-testid={`message-${msg.role}-${msg.id}`}
                    className={cn(
                      "flex gap-3",
                      msg.role === "user" ? "justify-end" : "justify-start"
                    )}
                  >
                    {msg.role === "assistant" && (
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-1">
                        <Bot className="h-4 w-4 text-primary" />
                      </div>
                    )}
                    <div
                      className={cn(
                        "rounded-2xl px-4 py-3 max-w-[85%] text-sm leading-relaxed",
                        msg.role === "user"
                          ? "bg-primary text-primary-foreground"
                          : "bg-card border border-border"
                      )}
                    >
                      {msg.role === "assistant" ? (
                        <div className="prose prose-sm dark:prose-invert max-w-none">{formatMarkdown(msg.content)}</div>
                      ) : (
                        msg.content
                      )}
                    </div>
                  </div>
                ))}

                {isStreaming && streamingText && (
                  <div className="flex gap-3 justify-start" data-testid="message-streaming">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-1">
                      <Bot className="h-4 w-4 text-primary" />
                    </div>
                    <div className="rounded-2xl px-4 py-3 max-w-[85%] text-sm leading-relaxed bg-card border border-border">
                      <div className="prose prose-sm dark:prose-invert max-w-none">{formatMarkdown(streamingText)}</div>
                    </div>
                  </div>
                )}

                {isStreaming && !streamingText && (
                  <div className="flex gap-3 justify-start" data-testid="message-loading">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-1">
                      <Bot className="h-4 w-4 text-primary" />
                    </div>
                    <div className="rounded-2xl px-4 py-3 bg-card border border-border">
                      <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>
          )}
        </>
      ) : activeTab === "history" ? (
        <ScrollArea className="flex-1">
          {activeConversationId && activeConversation ? (
            <div className="max-w-3xl mx-auto w-full p-4 space-y-4">
              {(activeConversation.messages || []).map((msg) => (
                <div
                  key={msg.id}
                  data-testid={`history-message-${msg.role}-${msg.id}`}
                  className={cn(
                    "flex gap-3",
                    msg.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  {msg.role === "assistant" && (
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-1">
                      <Bot className="h-4 w-4 text-primary" />
                    </div>
                  )}
                  <div
                    className={cn(
                      "rounded-2xl px-4 py-3 max-w-[85%] text-sm leading-relaxed",
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-card border border-border"
                    )}
                  >
                    {msg.role === "assistant" ? (
                      <div className="prose prose-sm dark:prose-invert max-w-none">{formatMarkdown(msg.content)}</div>
                    ) : (
                      msg.content
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="max-w-3xl mx-auto w-full p-4">
              {conversations.length === 0 ? (
                <div className="text-center py-12">
                  <History className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">{t.bibleAI.noHistory}</p>
                  <p className="text-xs text-muted-foreground/70 mt-1">{t.bibleAI.noHistoryHint}</p>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex justify-end">
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          data-testid="button-clear-all-history"
                          variant="ghost"
                          size="sm"
                          className="text-muted-foreground hover:text-destructive"
                          disabled={clearAllConversations.isPending}
                        >
                          <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                          {t.bibleAI.clearAll}
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>{t.bibleAI.clearAllTitle}</AlertDialogTitle>
                          <AlertDialogDescription>{t.bibleAI.clearAllDescription}</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>{t.common.cancel}</AlertDialogCancel>
                          <AlertDialogAction
                            data-testid="button-confirm-clear-all"
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            onClick={() => clearAllConversations.mutate()}
                          >
                            {t.common.delete}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                  {conversations.map((conv) => (
                    <div
                      key={conv.id}
                      data-testid={`history-item-${conv.id}`}
                      className="group flex items-center gap-3 p-3 rounded-xl border border-border bg-card hover:bg-accent cursor-pointer transition-colors"
                      onClick={() => {
                        setActiveConversationId(conv.id);
                      }}
                    >
                      <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <MessageSquare className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate" data-testid={`text-history-title-${conv.id}`}>
                          {conv.title}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          <TimeAgo date={conv.createdAt!} t={t} />
                        </p>
                      </div>
                      <Button
                        data-testid={`button-delete-history-${conv.id}`}
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-muted-foreground hover:text-destructive shrink-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteConversation.mutate(conv.id);
                        }}
                        disabled={deleteConversation.isPending}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </ScrollArea>
      ) : (
        <ScrollArea className="flex-1">
          {adminConversationId && adminConversation ? (
            <div className="max-w-3xl mx-auto w-full p-4 space-y-4">
              {(adminConversation.messages || []).map((msg) => (
                <div
                  key={msg.id}
                  data-testid={`admin-message-${msg.role}-${msg.id}`}
                  className={cn(
                    "flex gap-3",
                    msg.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  {msg.role === "assistant" && (
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-1">
                      <Bot className="h-4 w-4 text-primary" />
                    </div>
                  )}
                  <div
                    className={cn(
                      "rounded-2xl px-4 py-3 max-w-[85%] text-sm leading-relaxed",
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-card border border-border"
                    )}
                  >
                    {msg.role === "assistant" ? (
                      <div className="prose prose-sm dark:prose-invert max-w-none">{formatMarkdown(msg.content)}</div>
                    ) : (
                      msg.content
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="max-w-3xl mx-auto w-full p-4">
              {adminConversations.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">{t.bibleAI.allUsersEmpty}</p>
                  <p className="text-xs text-muted-foreground/70 mt-1">{t.bibleAI.allUsersHint}</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {adminConversations.map((conv) => {
                    const name = [conv.userFirstName, conv.userLastName].filter(Boolean).join(" ").trim();
                    const label = name || conv.userEmail || t.bibleAI.anonymous;
                    return (
                      <div
                        key={conv.id}
                        data-testid={`admin-history-item-${conv.id}`}
                        className="group flex items-center gap-3 p-3 rounded-xl border border-border bg-card hover:bg-accent cursor-pointer transition-colors"
                        onClick={() => setAdminConversationId(conv.id)}
                      >
                        <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                          <MessageSquare className="h-4 w-4 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground truncate" data-testid={`text-admin-title-${conv.id}`}>
                            {conv.title}
                          </p>
                          <p className="text-[11px] text-muted-foreground truncate">
                            <span className="font-medium text-foreground/70" data-testid={`text-admin-user-${conv.id}`}>{label}</span>
                            {" · "}
                            <TimeAgo date={conv.createdAt!} t={t} />
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </ScrollArea>
      )}
    </div>
  );
}
