import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useVersion } from "@/lib/version-context";
import { useLocation } from "wouter";
import type { BookmarkWithBook } from "@shared/schema";
import { Bookmark, Trash2, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";

function timeAgo(date: string | Date | null): string {
  if (!date) return "";
  const now = Date.now();
  const then = new Date(date).getTime();
  const diff = Math.floor((now - then) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(date).toLocaleDateString();
}

export default function BookmarksPage() {
  const { user, isLoading: authLoading } = useAuth();
  const { displayBookName } = useVersion();
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const { data: bookmarks = [], isLoading } = useQuery<BookmarkWithBook[]>({
    queryKey: ["/api/bookmarks"],
    enabled: !!user,
  });

  const deleteBookmark = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/bookmarks/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bookmarks"] });
      toast({ title: "Bookmark removed" });
    },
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
      <div className="max-w-2xl mx-auto p-4 text-center py-20">
        <Bookmark className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
        <h1 className="font-serif text-2xl font-bold text-foreground mb-2" data-testid="text-sign-in-required">
          Sign In Required
        </h1>
        <p className="font-sans text-muted-foreground mb-4">
          Sign in to save and manage your bookmarks.
        </p>
        <Button asChild data-testid="button-sign-in">
          <a href="/api/login">Sign In</a>
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-5">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Bookmark className="w-6 h-6 text-primary" />
          <h1 className="font-serif text-2xl font-bold text-foreground" data-testid="text-bookmarks-title">
            Bookmarks
          </h1>
        </div>
        <p className="font-sans text-sm text-muted-foreground">
          Your saved Bible chapters and verses
        </p>
      </div>

      {isLoading ? (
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
                onClick={() => {
                  const params = new URLSearchParams();
                  params.set("book", String(bm.bookId));
                  params.set("chapter", String(bm.chapter));
                  if (bm.verse) params.set("verse", String(bm.verse));
                  navigate(`/?${params.toString()}`);
                }}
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
                    {displayBookName(bm.bookName)} {bm.chapter}{bm.verse ? `:${bm.verse}` : ""} · {timeAgo(bm.createdAt)}
                  </p>
                </div>
              </button>
              <Button
                data-testid={`button-delete-bookmark-${bm.id}`}
                variant="ghost"
                size="icon"
                className="shrink-0 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => deleteBookmark.mutate(bm.id)}
                disabled={deleteBookmark.isPending}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <Bookmark className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="font-sans text-muted-foreground" data-testid="text-no-bookmarks">
            No bookmarks yet
          </p>
          <p className="font-sans text-sm text-muted-foreground/70 mt-1">
            Tap the bookmark icon while reading to save your place
          </p>
        </div>
      )}
    </div>
  );
}
