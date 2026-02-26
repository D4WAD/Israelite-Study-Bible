import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import type { SharedPostWithUser, BookWithChapterCount } from "@shared/schema";
import { Heart, Trash2, Send, BookOpen, StickyNote, MessageSquare, LogIn, Star } from "lucide-react";
import { useVersion } from "@/lib/version-context";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function TimeAgo({ date }: { date: string | Date }) {
  const now = new Date();
  const then = new Date(date);
  const seconds = Math.floor((now.getTime() - then.getTime()) / 1000);
  if (seconds < 60) return <span>just now</span>;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return <span>{minutes}m ago</span>;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return <span>{hours}h ago</span>;
  const days = Math.floor(hours / 24);
  if (days < 30) return <span>{days}d ago</span>;
  return <span>{then.toLocaleDateString()}</span>;
}

function NewPostForm({ books }: { books: BookWithChapterCount[] }) {
  const { displayBookName } = useVersion();
  const { toast } = useToast();
  const [type, setType] = useState("note");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [bookId, setBookId] = useState<string>("");
  const [chapter, setChapter] = useState("");
  const [verse, setVerse] = useState("");

  const createPost = useMutation({
    mutationFn: async () => {
      const body: any = { type, title, content };
      if (bookId) body.bookId = Number(bookId);
      if (chapter) body.chapter = Number(chapter);
      if (verse) body.verse = Number(verse);
      return apiRequest("POST", "/api/community/posts", body);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts"] });
      setTitle("");
      setContent("");
      setBookId("");
      setChapter("");
      setVerse("");
      toast({ title: "Post shared with the community" });
    },
    onError: () => {
      toast({ title: "Failed to share post", variant: "destructive" });
    },
  });

  const selectedBook = books.find((b) => b.id === Number(bookId));

  return (
    <div className="bg-card border border-border/50 rounded-xl p-4 space-y-3">
      <h3 className="font-serif text-lg font-semibold text-foreground" data-testid="text-new-post-title">
        Share with the Community
      </h3>

      <Select value={type} onValueChange={setType}>
        <SelectTrigger data-testid="select-post-type" className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="note">Study Note</SelectItem>
          <SelectItem value="scripture">Scripture Reflection</SelectItem>
          <SelectItem value="discussion">Discussion</SelectItem>
        </SelectContent>
      </Select>

      <Input
        data-testid="input-post-title"
        placeholder="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="bg-background"
      />

      <Textarea
        data-testid="input-post-content"
        placeholder="Share your thoughts, notes, or scripture insights..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={4}
        className="bg-background resize-none"
      />

      <div className="flex flex-wrap gap-2">
        <Select value={bookId} onValueChange={setBookId}>
          <SelectTrigger data-testid="select-post-book" className="w-48">
            <SelectValue placeholder="Book (optional)" />
          </SelectTrigger>
          <SelectContent>
            {books.map((b) => (
              <SelectItem key={b.id} value={String(b.id)}>
                {displayBookName(b.name)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {selectedBook && (
          <Input
            data-testid="input-post-chapter"
            type="number"
            placeholder="Ch."
            value={chapter}
            onChange={(e) => setChapter(e.target.value)}
            className="w-20 bg-background"
            min={1}
            max={selectedBook.chapterCount}
          />
        )}

        {chapter && (
          <Input
            data-testid="input-post-verse"
            type="number"
            placeholder="Vs."
            value={verse}
            onChange={(e) => setVerse(e.target.value)}
            className="w-20 bg-background"
            min={1}
          />
        )}
      </div>

      <Button
        data-testid="button-submit-post"
        onClick={() => createPost.mutate()}
        disabled={!title.trim() || !content.trim() || createPost.isPending}
        className="w-full gap-2"
      >
        <Send className="w-4 h-4" />
        {createPost.isPending ? "Sharing..." : "Share"}
      </Button>
    </div>
  );
}

function PostCard({ post }: { post: SharedPostWithUser }) {
  const { user } = useAuth();
  const { displayBookName } = useVersion();
  const { toast } = useToast();

  const likeMutation = useMutation({
    mutationFn: () => apiRequest("POST", `/api/community/posts/${post.id}/like`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => apiRequest("DELETE", `/api/community/posts/${post.id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts"] });
      toast({ title: "Post deleted" });
    },
  });

  const typeIcon =
    post.type === "scripture" ? (
      <BookOpen className="w-3.5 h-3.5" />
    ) : post.type === "discussion" ? (
      <MessageSquare className="w-3.5 h-3.5" />
    ) : (
      <StickyNote className="w-3.5 h-3.5" />
    );

  const typeLabel =
    post.type === "scripture"
      ? "Scripture Reflection"
      : post.type === "discussion"
        ? "Discussion"
        : "Study Note";

  return (
    <div
      data-testid={`card-post-${post.id}`}
      className="bg-card border border-border/50 rounded-xl p-4 space-y-3"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {post.userImage ? (
            <img
              src={post.userImage}
              alt={post.userName}
              className="w-9 h-9 rounded-full border border-border/50 shrink-0"
              data-testid={`img-avatar-${post.id}`}
            />
          ) : (
            <div
              className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0"
              data-testid={`img-avatar-${post.id}`}
            >
              {post.userName?.[0]?.toUpperCase() || "?"}
            </div>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="font-sans text-sm font-medium text-foreground truncate" data-testid={`text-username-${post.id}`}>
                {post.userName}
              </p>
              {post.userIsAdmin && (
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" data-testid={`icon-admin-star-${post.id}`} />
              )}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              {typeIcon}
              <span>{typeLabel}</span>
              <span className="mx-1">·</span>
              <TimeAgo date={post.createdAt!} />
            </div>
          </div>
        </div>

        {(user?.id === post.userId || user?.isAdmin) && (
          <Button
            data-testid={`button-delete-post-${post.id}`}
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0"
            onClick={() => deleteMutation.mutate()}
            disabled={deleteMutation.isPending}
            title={user?.isAdmin && user?.id !== post.userId ? "Delete (Admin)" : "Delete"}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        )}
      </div>

      <div>
        <h4 className="font-serif text-base font-semibold text-foreground mb-1" data-testid={`text-post-title-${post.id}`}>
          {post.title}
        </h4>
        {post.bookName && (
          <p className="text-xs text-primary/80 font-sans mb-2" data-testid={`text-post-reference-${post.id}`}>
            {displayBookName(post.bookName || "")}
            {post.chapter ? ` ${post.chapter}` : ""}
            {post.verse ? `:${post.verse}` : ""}
          </p>
        )}
        <p className="font-sans text-sm text-foreground/80 whitespace-pre-wrap leading-relaxed" data-testid={`text-post-content-${post.id}`}>
          {post.content}
        </p>
      </div>

      <div className="flex items-center gap-2 pt-1">
        <Button
          data-testid={`button-like-post-${post.id}`}
          variant="ghost"
          size="sm"
          className={`gap-1.5 h-8 px-3 ${post.liked ? "text-red-500" : "text-muted-foreground"}`}
          onClick={() => {
            if (!user) {
              toast({ title: "Sign in to like posts", variant: "destructive" });
              return;
            }
            likeMutation.mutate();
          }}
          disabled={likeMutation.isPending}
        >
          <Heart className={`w-4 h-4 ${post.liked ? "fill-current" : ""}`} />
          <span className="text-xs font-medium">{post.likes || 0}</span>
        </Button>
      </div>
    </div>
  );
}

export default function CommunityPage() {
  const { user, isLoading: authLoading } = useAuth();
  const { displayBookName } = useVersion();

  const { data: posts = [], isLoading: postsLoading } = useQuery<SharedPostWithUser[]>({
    queryKey: ["/api/community/posts"],
  });

  const { data: books = [] } = useQuery<BookWithChapterCount[]>({
    queryKey: ["/api/books"],
  });

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-foreground" data-testid="text-page-title">
          Community
        </h1>
        <p className="font-sans text-sm text-muted-foreground mt-1">
          Share notes, scriptures, and discussions with fellow students
        </p>
      </div>

      {authLoading ? (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full" />
        </div>
      ) : user ? (
        <NewPostForm books={books} />
      ) : (
        <div className="bg-card border border-border/50 rounded-xl p-6 text-center space-y-3">
          <LogIn className="w-8 h-8 text-primary mx-auto" />
          <p className="font-sans text-sm text-muted-foreground">
            Sign in to share notes and scriptures with the community
          </p>
          <Button
            data-testid="button-login-community"
            onClick={() => (window.location.href = "/api/login")}
            className="gap-2"
          >
            <LogIn className="w-4 h-4" />
            Sign In
          </Button>
        </div>
      )}

      <div className="space-y-4">
        {postsLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-card border border-border/50 rounded-xl p-4 animate-pulse"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-full bg-muted" />
                  <div className="space-y-1.5">
                    <div className="h-3 w-24 bg-muted rounded" />
                    <div className="h-2 w-16 bg-muted rounded" />
                  </div>
                </div>
                <div className="h-4 w-3/4 bg-muted rounded mb-2" />
                <div className="h-3 w-full bg-muted rounded mb-1" />
                <div className="h-3 w-2/3 bg-muted rounded" />
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-12">
            <MessageSquare className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="font-sans text-muted-foreground">
              No posts yet. Be the first to share!
            </p>
          </div>
        ) : (
          posts.map((post) => <PostCard key={post.id} post={post} />)
        )}
      </div>
    </div>
  );
}
