import { customResponseFetch as fetch } from "@workspace/api-client-react";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import type { SharedPostWithUser, BookWithChapterCount, PostCommentWithUser } from "@shared/schema";
import { Heart, Trash2, Send, BookOpen, StickyNote, MessageSquare, LogIn, Star, ChevronDown, ChevronUp, Flag, X, Globe } from "lucide-react";
import { useVersion } from "@/lib/version-context";
import { useLanguage } from "@/lib/i18n";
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

function useFlagReasons() {
  const { t } = useLanguage();
  return [
    { key: "inappropriate", label: t.community2.flagReasons.inappropriate },
    { key: "spam", label: t.community2.flagReasons.spam },
    { key: "harassment", label: t.community2.flagReasons.harassment },
    { key: "falseTeaching", label: t.community2.flagReasons.falseTeaching },
    { key: "offTopic", label: t.community2.flagReasons.offTopic },
    { key: "other", label: t.community2.flagReasons.other },
  ];
}

function FlagButton({ targetType, targetId }: { targetType: "post" | "comment"; targetId: number }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const { t } = useLanguage();
  const flagReasons = useFlagReasons();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");

  const selectedReasonLabel = flagReasons.find(r => r.key === reason)?.label || reason;
  const flagMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/flags", { targetType, targetId, reason: selectedReasonLabel, details: details.trim() || undefined }),
    onSuccess: () => {
      toast({ title: t.common.reportSubmitted, description: t.common.reportDesc });
      setOpen(false);
      setReason("");
      setDetails("");
    },
    onError: (err: any) => {
      const msg = err?.message || t.community2.failedReport;
      if (msg.includes("already reported")) {
        toast({ title: t.common.alreadyReported, variant: "destructive" });
      } else {
        toast({ title: t.community2.error, description: msg, variant: "destructive" });
      }
      setOpen(false);
    },
  });

  if (!user) return null;

  return (
    <>
      <Button
        data-testid={`button-flag-${targetType}-${targetId}`}
        variant="ghost"
        size="icon"
        className="h-6 w-6 text-muted-foreground hover:text-orange-500 shrink-0"
        onClick={() => setOpen(true)}
        title={t.common.report}
      >
        <Flag className="w-3.5 h-3.5" />
      </Button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setOpen(false)}>
          <div
            className="bg-card border border-border rounded-xl p-4 w-full max-w-sm space-y-3 shadow-lg"
            onClick={(e) => e.stopPropagation()}
            data-testid={`dialog-flag-${targetType}-${targetId}`}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-base font-semibold text-foreground">{targetType === "post" ? t.common.reportPost : t.common.reportComment}</h3>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setOpen(false)}>
                <X className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">{t.community2.selectReason}</p>
            <div className="space-y-1.5">
              {flagReasons.map((r) => (
                <button
                  key={r.key}
                  data-testid={`button-reason-${r.key}`}
                  onClick={() => setReason(r.key)}
                  className={`w-full text-left text-sm px-3 py-2 rounded-lg border transition-colors ${
                    reason === r.key
                      ? "border-primary bg-primary/10 text-foreground"
                      : "border-border/50 text-foreground/80 hover:border-border hover:bg-muted/30"
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
            {reason === "other" && (
              <Textarea
                data-testid="input-flag-details"
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder={t.community2.describeIssue}
                className="text-sm h-20 resize-none"
                maxLength={500}
              />
            )}
            <div className="flex gap-2 pt-1">
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => setOpen(false)}
                data-testid="button-cancel-flag"
              >
                {t.common.cancel}
              </Button>
              <Button
                size="sm"
                className="flex-1 bg-orange-600 hover:bg-orange-700 text-white"
                onClick={() => flagMutation.mutate()}
                disabled={!reason || flagMutation.isPending}
                data-testid="button-submit-flag"
              >
                {flagMutation.isPending ? t.common.submitting : t.common.submitReport}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function TimeAgo({ date }: { date: string | Date }) {
  const { t } = useLanguage();
  const now = new Date();
  const then = new Date(date);
  const seconds = Math.floor((now.getTime() - then.getTime()) / 1000);
  if (seconds < 60) return <span>{t.community2.timeAgo.justNow}</span>;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return <span>{t.community2.timeAgo.minutesAgo.replace("{n}", String(minutes))}</span>;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return <span>{t.community2.timeAgo.hoursAgo.replace("{n}", String(hours))}</span>;
  const days = Math.floor(hours / 24);
  if (days < 30) return <span>{t.community2.timeAgo.daysAgo.replace("{n}", String(days))}</span>;
  return <span>{then.toLocaleDateString()}</span>;
}

function NewPostForm({ books }: { books: BookWithChapterCount[] }) {
  const { displayBookName } = useVersion();
  const { toast } = useToast();
  const { t } = useLanguage();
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
      toast({ title: t.common.postShared });
    },
    onError: () => {
      toast({ title: t.community.failedToShare, variant: "destructive" });
    },
  });

  const selectedBook = books.find((b) => b.id === Number(bookId));

  return (
    <div className="bg-card border border-border/50 rounded-xl p-4 space-y-3">
      <h3 className="font-serif text-lg font-semibold text-foreground" data-testid="text-new-post-title">
        {t.community.shareWithCommunity}
      </h3>

      <Select value={type} onValueChange={setType}>
        <SelectTrigger data-testid="select-post-type" className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="note">{t.community.studyNote}</SelectItem>
          <SelectItem value="scripture">{t.community.scriptureReflection}</SelectItem>
          <SelectItem value="discussion">{t.community.discussion}</SelectItem>
        </SelectContent>
      </Select>

      <Input
        data-testid="input-post-title"
        placeholder={t.community.titlePlaceholder}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="bg-background"
      />

      <Textarea
        data-testid="input-post-content"
        placeholder={t.community.shareThought}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={4}
        className="bg-background resize-none"
      />

      <div className="flex flex-wrap gap-2">
        <Select value={bookId} onValueChange={setBookId}>
          <SelectTrigger data-testid="select-post-book" className="w-48">
            <SelectValue placeholder={t.community.bookOptional} />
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
            placeholder={t.community2.ch}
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
            placeholder={t.community2.vs}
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
        {createPost.isPending ? t.common.sharing : t.common.share}
      </Button>
    </div>
  );
}

function CommentSection({ postId }: { postId: number }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const { t } = useLanguage();
  const [commentText, setCommentText] = useState("");

  const { data: comments = [], isLoading } = useQuery<PostCommentWithUser[]>({
    queryKey: ["/api/community/posts", postId, "comments"],
    queryFn: async () => {
      const res = await fetch(`/api/community/posts/${postId}/comments`);
      if (!res.ok) throw new Error(t.community2.failedComments);
      return res.json();
    },
  });

  const addComment = useMutation({
    mutationFn: () => apiRequest("POST", `/api/community/posts/${postId}/comments`, { content: commentText }),
    onSuccess: () => {
      setCommentText("");
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts", postId, "comments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts"] });
    },
    onError: () => {
      toast({ title: t.community.failedToComment, variant: "destructive" });
    },
  });

  const deleteComment = useMutation({
    mutationFn: (commentId: number) => apiRequest("DELETE", `/api/community/comments/${commentId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts", postId, "comments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts"] });
    },
  });

  return (
    <div className="border-t border-border/30 pt-3 space-y-3" data-testid={`comment-section-${postId}`}>
      {isLoading ? (
        <div className="flex items-center justify-center py-2">
          <div className="animate-spin w-4 h-4 border-2 border-primary border-t-transparent rounded-full" />
        </div>
      ) : comments.length > 0 ? (
        <div className="space-y-2">
          {comments.map((comment) => (
            <div key={comment.id} className="flex gap-2.5 group" data-testid={`comment-${comment.id}`}>
              {comment.userImage ? (
                <img
                  src={comment.userImage}
                  alt={comment.userName}
                  className="w-7 h-7 rounded-full border border-border/50 shrink-0 mt-0.5"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs shrink-0 mt-0.5">
                  {comment.userName?.[0]?.toUpperCase() || "?"}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-medium text-foreground" data-testid={`text-comment-username-${comment.id}`}>
                    {comment.userName}
                  </span>
                  {comment.userIsAdmin && (
                    <Star className="w-3 h-3 text-amber-500 fill-amber-500 shrink-0" />
                  )}
                  <span className="text-[10px] text-muted-foreground">
                    <TimeAgo date={comment.createdAt!} />
                  </span>
                </div>
                <p className="text-sm text-foreground/80 leading-relaxed" data-testid={`text-comment-content-${comment.id}`}>
                  {comment.content}
                </p>
              </div>
              <div className="flex items-center gap-0.5 shrink-0">
                {user && user.id !== comment.userId && (
                  <div className="opacity-0 group-hover:opacity-100">
                    <FlagButton targetType="comment" targetId={comment.id} />
                  </div>
                )}
                {(user?.id === comment.userId || user?.isAdmin) && (
                  <Button
                    data-testid={`button-delete-comment-${comment.id}`}
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive shrink-0"
                    onClick={() => deleteComment.mutate(comment.id)}
                    disabled={deleteComment.isPending}
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground text-center py-1">{t.community.noComments}</p>
      )}

      {user ? (
        <div className="flex gap-2">
          <Input
            data-testid={`input-comment-${postId}`}
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && commentText.trim()) {
                e.preventDefault();
                addComment.mutate();
              }
            }}
            placeholder={t.community.writeComment}
            className="h-8 text-sm bg-background"
          />
          <Button
            data-testid={`button-submit-comment-${postId}`}
            size="icon"
            className="h-8 w-8 shrink-0"
            onClick={() => addComment.mutate()}
            disabled={!commentText.trim() || addComment.isPending}
          >
            <Send className="w-3.5 h-3.5" />
          </Button>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground text-center">{t.common.signInToComment}</p>
      )}
    </div>
  );
}

function PostCard({ post }: { post: SharedPostWithUser }) {
  const { user } = useAuth();
  const { displayBookName } = useVersion();
  const { toast } = useToast();
  const { t, language } = useLanguage();
  const [showComments, setShowComments] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  const [translatedTitle, setTranslatedTitle] = useState("");
  const [translatedContent, setTranslatedContent] = useState("");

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
      toast({ title: t.common.postDeleted });
    },
  });

  const translateMutation = useMutation({
    mutationFn: async () => {
      const targetLanguage = language === "en" ? "English" : "Spanish";
      const res = await apiRequest("POST", "/api/community/translate", {
        title: post.title,
        content: post.content,
        targetLanguage,
      });
      return (await res.json()) as { translatedTitle: string; translatedContent: string };
    },
    onSuccess: (data: { translatedTitle: string; translatedContent: string }) => {
      setTranslatedTitle(data.translatedTitle);
      setTranslatedContent(data.translatedContent);
      setShowTranslation(true);
    },
    onError: () => {
      toast({ title: t.common.error, variant: "destructive" });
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
    post.type === "media" ? (language === "es" ? "Estudio de Medios" : "Media Studio") :
    post.type === "scripture"
      ? t.community.scriptureReflection
      : post.type === "discussion"
        ? t.community.discussion
        : t.community.studyNote;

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

        <div className="flex items-center gap-1 shrink-0">
          {user && user.id !== post.userId && (
            <FlagButton targetType="post" targetId={post.id} />
          )}
          {(user?.id === post.userId || user?.isAdmin) && (
            <Button
              data-testid={`button-delete-post-${post.id}`}
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0"
              onClick={() => deleteMutation.mutate()}
              disabled={deleteMutation.isPending}
              title={user?.isAdmin && user?.id !== post.userId ? t.admin.deleteAdmin : t.admin.delete}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      <div>
        <h4 className="font-serif text-base font-semibold text-foreground mb-1" data-testid={`text-post-title-${post.id}`}>
          {showTranslation && translatedTitle ? translatedTitle : post.title}
        </h4>
        {post.bookName && (
          <p className="text-xs text-primary/80 font-sans mb-2" data-testid={`text-post-reference-${post.id}`}>
            {displayBookName(post.bookName || "")}
            {post.chapter ? ` ${post.chapter}` : ""}
            {post.verse ? `:${post.verse}` : ""}
          </p>
        )}
        {post.mediaCreationId && (
          post.mediaKind === "video" ? (
            <video controls preload="metadata" className="w-full rounded-md max-h-96 bg-black mb-3"
              src={`/api/community/posts/${post.id}/media`} data-testid={`video-post-${post.id}`} />
          ) : (
            <img loading="lazy" className="w-full rounded-md max-h-96 object-contain mb-3"
              src={`/api/community/posts/${post.id}/media`} alt={post.title} data-testid={`image-post-${post.id}`} />
          )
        )}
        <p className="font-sans text-sm text-foreground/80 whitespace-pre-wrap leading-relaxed" data-testid={`text-post-content-${post.id}`}>
          {showTranslation && translatedContent ? translatedContent : post.content}
        </p>
        {showTranslation && (
          <p className="text-xs text-muted-foreground mt-2 italic" data-testid={`text-translated-label-${post.id}`}>
            {t.community2.translated}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2 pt-1">
        <Button
          data-testid={`button-like-post-${post.id}`}
          variant="ghost"
          size="sm"
          className={`gap-1.5 h-8 px-3 ${post.liked ? "text-red-500" : "text-muted-foreground"}`}
          onClick={() => {
            if (!user) {
              toast({ title: t.common.signInToLike, variant: "destructive" });
              return;
            }
            likeMutation.mutate();
          }}
          disabled={likeMutation.isPending}
        >
          <Heart className={`w-4 h-4 ${post.liked ? "fill-current" : ""}`} />
          <span className="text-xs font-medium">{post.likes || 0}</span>
        </Button>
        <Button
          data-testid={`button-toggle-comments-${post.id}`}
          variant="ghost"
          size="sm"
          className="gap-1.5 h-8 px-3 text-muted-foreground"
          onClick={() => setShowComments(!showComments)}
        >
          <MessageSquare className="w-4 h-4" />
          <span className="text-xs font-medium">{post.commentCount || 0}</span>
          {showComments ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </Button>
        <Button
          data-testid={`button-translate-post-${post.id}`}
          variant="ghost"
          size="sm"
          className={`gap-1.5 h-8 px-3 ${showTranslation ? "text-primary" : "text-muted-foreground"}`}
          onClick={() => {
            if (showTranslation) {
              setShowTranslation(false);
            } else if (translatedContent) {
              setShowTranslation(true);
            } else {
              translateMutation.mutate();
            }
          }}
          disabled={translateMutation.isPending}
        >
          <Globe className="w-4 h-4" />
          <span className="text-xs font-medium">
            {translateMutation.isPending
              ? t.community2.translating
              : showTranslation
                ? t.community2.showOriginal
                : t.community2.translate}
          </span>
        </Button>
      </div>

      {showComments && (
        <CommentSection postId={post.id} />
      )}
    </div>
  );
}

export default function CommunityPage() {
  const { user, isLoading: authLoading } = useAuth();
  const { displayBookName } = useVersion();
  const { t } = useLanguage();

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
          {t.community.title}
        </h1>
        <p className="font-sans text-sm text-muted-foreground mt-1">
          {t.community.subtitle}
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
            {t.common.signInToCommunity}
          </p>
          <Button
            data-testid="button-login-community"
            onClick={() => { void import("@/lib/native-auth").then(module => module.startSignIn()); }}
            className="gap-2"
          >
            <LogIn className="w-4 h-4" />
            {t.common.signIn}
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
              {t.community.noSharedPosts}
            </p>
          </div>
        ) : (
          posts.map((post) => <PostCard key={post.id} post={post} />)
        )}
      </div>
    </div>
  );
}
