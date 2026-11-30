import { customResponseFetch as fetch } from "@workspace/api-client-react";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useVersion } from "@/lib/version-context";
import { useLanguage } from "@/lib/i18n";
import { useLocation } from "wouter";
import type { BookmarkWithBook, Note, Highlight } from "@shared/schema";
import { Bookmark, Trash2, BookOpen, StickyNote, Highlighter, Globe, Loader2, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";

type NoteWithBook = Note & { bookName: string };
type HighlightWithBook = Highlight & { bookName: string };

const HIGHLIGHT_DOT_COLORS: Record<string, string> = {
  yellow: "bg-yellow-400 dark:bg-yellow-500",
  green: "bg-green-400 dark:bg-green-500",
  blue: "bg-blue-400 dark:bg-blue-500",
  pink: "bg-pink-400 dark:bg-pink-500",
  orange: "bg-orange-400 dark:bg-orange-500",
  purple: "bg-purple-400 dark:bg-purple-500",
};

function timeAgo(date: string | Date | null, labels: { justNow: string; minutesAgo: string; hoursAgo: string; daysAgo: string }, locale: string): string {
  if (!date) return "";
  const now = Date.now();
  const then = new Date(date).getTime();
  const diff = Math.floor((now - then) / 1000);
  if (diff < 60) return labels.justNow;
  if (diff < 3600) return labels.minutesAgo.replace("{n}", String(Math.floor(diff / 60)));
  if (diff < 86400) return labels.hoursAgo.replace("{n}", String(Math.floor(diff / 3600)));
  if (diff < 604800) return labels.daysAgo.replace("{n}", String(Math.floor(diff / 86400)));
  return new Date(date).toLocaleDateString(locale);
}

type Tab = "notes" | "bookmarks" | "highlights";

async function shareContent(title: string, text: string, toastFn: (opts: any) => void, copiedLabel: string) {
  const shareData = { title, text };
  if (navigator.share) {
    try {
      await navigator.share(shareData);
    } catch (e: any) {
      if (e.name !== "AbortError") {
        await navigator.clipboard.writeText(text);
        toastFn({ title: copiedLabel });
      }
    }
  } else {
    await navigator.clipboard.writeText(text);
    toastFn({ title: copiedLabel });
  }
}

function NoteCard({ note, onDelete, isPending, goToVerse, displayBookName, timeAgoLabels, locale }: {
  note: NoteWithBook;
  onDelete: (id: number) => void;
  isPending: boolean;
  goToVerse: (bookId: number, chapter: number, verse: number) => void;
  displayBookName: (name: string) => string;
  timeAgoLabels: { justNow: string; minutesAgo: string; hoursAgo: string; daysAgo: string };
  locale: string;
}) {
  const { t, language } = useLanguage();
  const { toast } = useToast();
  const [translatedContent, setTranslatedContent] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);

  const handleTranslate = async () => {
    if (translatedContent !== null) {
      setShowOriginal(!showOriginal);
      return;
    }
    setIsTranslating(true);
    try {
      const targetLang = language === "es" ? "Spanish" : "English";
      const res = await fetch("/api/community/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "", content: note.content, targetLanguage: targetLang }),
      });
      if (res.ok) {
        const data = await res.json();
        setTranslatedContent(data.translatedContent);
      }
    } catch {}
    setIsTranslating(false);
  };

  const displayContent = (translatedContent && !showOriginal) ? translatedContent : note.content;

  return (
    <div
      data-testid={`card-note-${note.id}`}
      className="flex items-start gap-3 p-3 rounded-lg border border-border/50 bg-card hover:border-primary/30 transition-colors group"
    >
      <button
        data-testid={`button-goto-note-${note.id}`}
        onClick={() => goToVerse(note.bookId, note.chapter, note.verse)}
        className="flex-1 flex items-start gap-3 text-left min-w-0"
      >
        <div className="w-10 h-10 rounded-lg bg-amber-500/10 dark:bg-amber-400/10 flex items-center justify-center shrink-0 mt-0.5">
          <StickyNote className="w-5 h-5 text-amber-500 dark:text-amber-400" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-serif text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">
            {displayBookName(note.bookName)} {note.chapter}:{note.verse}
          </p>
          <p className="text-xs font-sans text-muted-foreground mt-0.5">
            {timeAgo(note.createdAt, timeAgoLabels, locale)}
          </p>
          <p className="text-sm font-sans text-muted-foreground mt-1.5 line-clamp-2" data-testid={`text-note-content-${note.id}`}>
            {displayContent}
          </p>
          {translatedContent && !showOriginal && (
            <span onClick={(e) => { e.stopPropagation(); setShowOriginal(true); }} className="text-[10px] text-primary hover:underline mt-1 inline-block cursor-pointer font-sans">
              {t.community.showOriginal}
            </span>
          )}
          {showOriginal && (
            <span onClick={(e) => { e.stopPropagation(); setShowOriginal(false); }} className="text-[10px] text-primary hover:underline mt-1 inline-block cursor-pointer font-sans">
              {t.community.showTranslation}
            </span>
          )}
        </div>
      </button>
      <div className="flex flex-col items-center gap-1 shrink-0">
        <Button
          data-testid={`button-share-note-${note.id}`}
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={() => {
            const ref = `${displayBookName(note.bookName)} ${note.chapter}:${note.verse}`;
            shareContent(
              ref,
              `${ref}\n\n${note.content}\n\n— Israelite Study Bible`,
              toast,
              t.bookmarks.copiedToClipboard
            );
          }}
        >
          <Share2 className="w-3.5 h-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={handleTranslate}
          disabled={isTranslating}
          data-testid={`button-translate-note-${note.id}`}
        >
          {isTranslating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Globe className="w-3.5 h-3.5" />}
        </Button>
        <Button
          data-testid={`button-delete-note-${note.id}`}
          variant="ghost"
          size="icon"
          className="shrink-0 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={() => onDelete(note.id)}
          disabled={isPending}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}

export default function BookmarksPage() {
  const { user, isLoading: authLoading } = useAuth();
  const { displayBookName } = useVersion();
  const { t, language } = useLanguage();
  const locale = language === "es" ? "es-ES" : "en-US";
  const timeAgoLabels = t.bookmarks;
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>("notes");

  const { data: bookmarks = [], isLoading: bmLoading } = useQuery<BookmarkWithBook[]>({
    queryKey: ["/api/bookmarks"],
    enabled: !!user,
  });

  const { data: notes = [], isLoading: notesLoading } = useQuery<NoteWithBook[]>({
    queryKey: ["/api/notes"],
    enabled: !!user,
  });

  const { data: highlights = [], isLoading: hlLoading } = useQuery<HighlightWithBook[]>({
    queryKey: ["/api/highlights/all"],
    enabled: !!user,
  });

  const deleteBookmark = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/bookmarks/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bookmarks"] });
      toast({ title: "Bookmark removed" });
    },
  });

  const deleteNote = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/notes/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notes"] });
      toast({ title: "Note deleted" });
    },
  });

  const goToVerse = (bookId: number, chapter: number, verse?: number | null) => {
    const params = new URLSearchParams();
    params.set("book", String(bookId));
    params.set("chapter", String(chapter));
    if (verse) params.set("verse", String(verse));
    navigate(`/?${params.toString()}`);
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto p-4 text-center py-20">
        <BookOpen className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
        <h1 className="font-serif text-2xl font-bold text-foreground mb-2" data-testid="text-sign-in-required">
          {t.common.signIn}
        </h1>
        <p className="font-sans text-muted-foreground mb-4">
          {t.bookmarks.signInPrompt}
        </p>
        <Button asChild data-testid="button-sign-in">
          <a href="/sign-in">{t.common.signIn}</a>
        </Button>
      </div>
    );
  }

  const tabs: { key: Tab; label: string; icon: typeof StickyNote; count: number }[] = [
    { key: "notes", label: t.bookmarks.notes, icon: StickyNote, count: notes.length },
    { key: "bookmarks", label: t.bookmarks.bookmarks, icon: Bookmark, count: bookmarks.length },
    { key: "highlights", label: t.bookmarks.highlights, icon: Highlighter, count: highlights.length },
  ];

  const groupedHighlights = highlights.reduce<Record<string, HighlightWithBook[]>>((acc, hl) => {
    const key = `${hl.bookId}-${hl.chapter}`;
    if (!acc[key]) acc[key] = [];
    acc[key].push(hl);
    return acc;
  }, {});

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-5 pb-20">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <BookOpen className="w-6 h-6 text-primary" />
          <h1 className="font-serif text-2xl font-bold text-foreground" data-testid="text-notes-bookmarks-title">
            {t.bookmarks.title}
          </h1>
        </div>
        <p className="font-sans text-sm text-muted-foreground">
          {t.bookmarks.subtitle}
        </p>
      </div>

      <div className="flex gap-1 p-1 rounded-lg bg-muted/50 border border-border/50" data-testid="tabs-notes-bookmarks">
        {tabs.map((item) => (
          <button
            key={item.key}
            data-testid={`tab-${item.key}`}
            onClick={() => setTab(item.key)}
            className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-sm font-sans font-medium transition-all ${
              tab === item.key
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <item.icon className="w-4 h-4" />
            <span className="hidden sm:inline">{item.label}</span>
            {item.count > 0 && (
              <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                tab === item.key ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
              }`}>
                {item.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {tab === "notes" && (
        notesLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 rounded-lg bg-muted animate-pulse" />
            ))}
          </div>
        ) : notes.length > 0 ? (
          <div className="space-y-2">
            {notes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                onDelete={(id) => deleteNote.mutate(id)}
                isPending={deleteNote.isPending}
                goToVerse={goToVerse}
                displayBookName={displayBookName}
                timeAgoLabels={timeAgoLabels}
                locale={locale}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <StickyNote className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="font-sans text-muted-foreground" data-testid="text-no-notes">
              {t.bookmarks.noNotes}
            </p>
            <p className="font-sans text-sm text-muted-foreground/70 mt-1">
              {t.bookmarks.noNotesHint}
            </p>
          </div>
        )
      )}

      {tab === "bookmarks" && (
        bmLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 rounded-lg bg-muted animate-pulse" />
            ))}
          </div>
        ) : bookmarks.length > 0 ? (
          <div className="space-y-2">
            {bookmarks.map((bm) => (
              <div
                key={bm.id}
                data-testid={`card-bookmark-${bm.id}`}
                className="flex items-center gap-3 p-3 rounded-lg border border-border/50 bg-card hover:border-primary/30 transition-colors group"
              >
                <button
                  data-testid={`button-goto-bookmark-${bm.id}`}
                  onClick={() => goToVerse(bm.bookId, bm.chapter, bm.verse)}
                  className="flex-1 flex items-center gap-3 text-left min-w-0"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <BookOpen className="w-5 h-5 text-primary" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-serif text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors" data-testid={`text-bookmark-label-${bm.id}`}>
                      {bm.label || `${displayBookName(bm.bookName)} ${bm.chapter}${bm.verse ? `:${bm.verse}` : ""}`}
                    </p>
                    <p className="text-xs font-sans text-muted-foreground">
                      {displayBookName(bm.bookName)} {bm.chapter}{bm.verse ? `:${bm.verse}` : ""} · {timeAgo(bm.createdAt, timeAgoLabels, locale)}
                    </p>
                  </div>
                </button>
                <div className="flex flex-col items-center gap-1 shrink-0">
                  <Button
                    data-testid={`button-share-bookmark-${bm.id}`}
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => {
                      const ref = `${displayBookName(bm.bookName)} ${bm.chapter}${bm.verse ? `:${bm.verse}` : ""}`;
                      const label = bm.label ? `${bm.label}\n${ref}` : ref;
                      shareContent(
                        ref,
                        `${label}\n\n— Israelite Study Bible`,
                        toast,
                        t.bookmarks.copiedToClipboard
                      );
                    }}
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    data-testid={`button-delete-bookmark-${bm.id}`}
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => deleteBookmark.mutate(bm.id)}
                    disabled={deleteBookmark.isPending}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Bookmark className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="font-sans text-muted-foreground" data-testid="text-no-bookmarks">
              {t.bookmarks.noBookmarks}
            </p>
            <p className="font-sans text-sm text-muted-foreground/70 mt-1">
              {t.bookmarks.noBookmarksHint}
            </p>
          </div>
        )
      )}

      {tab === "highlights" && (
        hlLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 rounded-lg bg-muted animate-pulse" />
            ))}
          </div>
        ) : Object.keys(groupedHighlights).length > 0 ? (
          <div className="space-y-2">
            {Object.entries(groupedHighlights).map(([key, hls]) => {
              const first = hls[0];
              const verseList = hls.map(h => h.verse).sort((a, b) => a - b);
              const colors = [...new Set(hls.map(h => h.color))];
              return (
                <div
                  key={key}
                  data-testid={`card-highlight-group-${key}`}
                  className="flex items-center gap-3 p-3 rounded-lg border border-border/50 bg-card hover:border-primary/30 transition-colors group"
                >
                  <button
                    data-testid={`button-goto-highlight-${key}`}
                    onClick={() => goToVerse(first.bookId, first.chapter, hls[0].verse)}
                    className="flex-1 flex items-center gap-3 text-left min-w-0"
                  >
                    <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                      <div className="flex gap-0.5">
                        {colors.slice(0, 3).map((c, i) => (
                          <div key={i} className={`w-3 h-3 rounded-full ${HIGHLIGHT_DOT_COLORS[c] || "bg-yellow-400"}`} />
                        ))}
                      </div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-serif text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                        {displayBookName(first.bookName)} {first.chapter}
                      </p>
                      <p className="text-xs font-sans text-muted-foreground">
                        {hls.length} verse{hls.length !== 1 ? "s" : ""} highlighted · v.{verseList.length <= 5 ? verseList.join(", ") : `${verseList.slice(0, 4).join(", ")}...`}
                      </p>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <Highlighter className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="font-sans text-muted-foreground" data-testid="text-no-highlights">
              {t.bookmarks.noHighlights}
            </p>
            <p className="font-sans text-sm text-muted-foreground/70 mt-1">
              {t.bookmarks.noHighlightsHint}
            </p>
          </div>
        )
      )}
    </div>
  );
}
