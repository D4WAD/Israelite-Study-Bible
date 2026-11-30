import { customResponseFetch as fetch } from "@workspace/api-client-react";
import { useState, useEffect, useCallback, useRef, useMemo, Fragment } from "react";
import { useBooks, useChapter } from "@/hooks/use-bible";
import { useStrongsVerses, useSearchStrongs } from "@/hooks/use-reference";
import { LexiconStudySection } from "@/components/lexicon-study-section";
import { useVersion } from "@/lib/version-context";
import { applyIntroSacredNames } from "@/lib/sacred-name-intro";
import { useLanguage } from "@/lib/i18n";
import { useHighlights, useSetHighlight, useRemoveHighlight, useNotes, useAddNote, useUpdateNote, useDeleteNote } from "@/hooks/use-annotations";
import { parseDefinition, getLanguage, LANG_STYLES } from "@/lib/strongs-utils";
import { transliterate, PRONUNCIATION_GUIDES, getSacredNameStrongsNumbers } from "@/lib/transliterate";
import { pickStrongsForTestament } from "@shared/sacred-name-strongs";
import type { ChapterStrongsResponse, StrongsEntry, VerseStrongsWord } from "@shared/schema";
import { ApocryphaWordStudy } from "@/components/apocrypha-word-study";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight, ChevronDown, ChevronUp, X, BookOpen, Play, Pause, Square, Volume2, Highlighter, StickyNote, Trash2, Pencil, Bookmark, BookmarkCheck, Search as SearchIcon, Share2, ImagePlus, GripHorizontal, AlertTriangle, CheckCircle2, BookOpenCheck, Loader2, BookText, MessageSquareText, Plus } from "lucide-react";
import { useDraggable } from "@/hooks/use-draggable";
import ShareVerseImage from "@/components/share-verse-image";
import { useTTS } from "@/hooks/use-tts";
import { useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Highlight, Note, NameReplacement, NamePronunciation } from "@shared/schema";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useQuery as useTanQuery, useMutation } from "@tanstack/react-query";
import { useSwipe } from "@/hooks/use-swipe";
import { getHeadingForVerse } from "@/lib/section-headings";
import { ScriptureText } from "@/components/scripture-link";
import {
  resolveStrongsPhrase,
  resolveTappedStrongsNumbers,
  splitVerseWords,
  type StrongsPhraseSelection,
  type StrongsWordLocation,
} from "@/lib/strongs-phrases";

// Strip surrounding punctuation but keep apostrophes inside words
function normaliseWord(raw: string) {
  return raw.replace(/^[^a-zA-Z']+|[^a-zA-Z']+$/g, "").toLowerCase();
}

function matchHighlightWord(verseWord: string, highlightWord: string): boolean {
  const vw = verseWord.toLowerCase().replace(/[^a-z']/g, "");
  if (!vw || vw.length < 2) return false;
  const hw = highlightWord.toLowerCase().trim();
  if (vw === hw) return true;
  const glossTokens = hw
    .split(/[,;:\s]+/)
    .map(t => t.replace(/[^a-z']/g, ""))
    .filter(t => t.length >= 3);
  if (glossTokens.some(t => t === vw)) return true;
  if (glossTokens.some(t => vw.length >= 4 && (t.startsWith(vw) || vw.startsWith(t)))) return true;
  return false;
}

type VerseRef = { bookName: string; chapter: number; verseNum: number; wordIndex: number; text: string };
type ActiveStrongsPhrase = StrongsPhraseSelection & { verseNum: number };

function PronunciationDialog({
  word,
  existingPronunciation,
  onClose,
  onSave,
  onDelete,
  isSaving,
}: {
  word: string | null;
  existingPronunciation: string | null;
  onClose: () => void;
  onSave: (name: string, pronunciation: string) => void;
  onDelete: (name: string) => void;
  isSaving: boolean;
}) {
  const [value, setValue] = useState("");
  const { t } = useLanguage();

  useEffect(() => {
    if (word) {
      setValue(existingPronunciation ?? "");
    }
  }, [word, existingPronunciation]);

  if (!word) return null;

  const displayWord = word.charAt(0).toUpperCase() + word.slice(1);

  return (
    <Dialog open={!!word} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="sm:max-w-sm" data-testid="pronunciation-dialog">
        <DialogHeader>
          <DialogTitle className="text-lg font-serif">
            {t.strongs.pronunciation}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div>
            <Label className="text-sm text-muted-foreground">{t.strongs.word}</Label>
            <p className="text-xl font-serif font-semibold mt-1" data-testid="pronunciation-word">{displayWord}</p>
          </div>
          <div>
            <Label htmlFor="pronunciation-input" className="text-sm">
              {t.strongs.howToSay}
            </Label>
            <Input
              id="pronunciation-input"
              data-testid="pronunciation-input"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={t.strongs.enterPronunciation}
              className="mt-1 font-serif"
              onKeyDown={(e) => {
                if (e.key === "Enter" && value.trim()) {
                  onSave(displayWord, value.trim());
                  onClose();
                }
              }}
              autoFocus
            />
          </div>
          <div className="flex gap-2 justify-end">
            {existingPronunciation && (
              <Button
                variant="destructive"
                size="sm"
                data-testid="pronunciation-delete"
                onClick={() => {
                  onDelete(displayWord);
                  onClose();
                }}
              >
                {t.strongs.crossRefRemove}
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
              data-testid="pronunciation-cancel"
            >
              {t.common.cancel}
            </Button>
            <Button
              size="sm"
              data-testid="pronunciation-save"
              disabled={!value.trim() || isSaving}
              onClick={() => {
                if (value.trim()) {
                  onSave(displayWord, value.trim());
                  onClose();
                }
              }}
            >
              {t.common.save}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function VerseEditor({
  verse,
  onSave,
  onCancel,
  isSaving,
}: {
  verse: { id: number; verse: number; text: string };
  onSave: (id: number, text: string, originalText: string) => void;
  onCancel: () => void;
  isSaving: boolean;
}) {
  const [text, setText] = useState(verse.text);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const submittedRef = useRef(false);
  const originalText = useRef(verse.text);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = textareaRef.current.scrollHeight + "px";
    }
  }, []);

  const doSave = () => {
    if (submittedRef.current) return;
    if (text.trim() && text.trim() !== originalText.current.trim()) {
      submittedRef.current = true;
      onSave(verse.id, text, originalText.current);
    } else {
      onCancel();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      doSave();
    }
    if (e.key === "Escape") {
      onCancel();
    }
  };

  return (
    <span className="inline-block w-full my-1" data-testid={`verse-editor-${verse.verse}`}>
      <sup className="ml-1 mr-1 text-xs sm:text-sm font-sans font-medium text-primary">{verse.verse}</sup>
      <span className="inline-flex flex-col w-full gap-1">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            e.target.style.height = "auto";
            e.target.style.height = e.target.scrollHeight + "px";
          }}
          onKeyDown={handleKeyDown}
          onBlur={doSave}
          disabled={isSaving}
          className="w-full bg-primary/5 border border-primary/30 rounded-lg px-3 py-2 font-serif text-lg sm:text-xl leading-relaxed text-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/50"
          data-testid={`verse-editor-textarea-${verse.verse}`}
        />
        <span className="flex items-center gap-2 text-xs text-muted-foreground font-sans">
          <span>Enter to save · Esc to cancel</span>
          {isSaving && <span className="text-primary">Saving...</span>}
        </span>
      </span>
    </span>
  );
}

// Highlight a single word within verse text
function VerseContext({ text, highlight }: { text: string; highlight: string }) {
  const clean = text.replace(/^#\s*/, "").replace(/\[([^\]]+)\]/g, "$1");
  if (!highlight || highlight.length < 2) return <span>{clean}</span>;
  // Use case-insensitive match; avoid \b since words may have punctuation attached
  const escaped = highlight.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`(${escaped})`, "gi");
  const parts = clean.split(re);
  return (
    <>
      {parts.map((p, i) =>
        p.toLowerCase() === highlight.toLowerCase() ? (
          <mark key={i} className="bg-primary/25 text-foreground rounded px-0.5 not-italic font-medium">
            {p}
          </mark>
        ) : (
          <span key={i}>{p}</span>
        )
      )}
    </>
  );
}

function useExactStrongsEntries(strongsNumbers?: string[]) {
  return useTanQuery<StrongsEntry[]>({
    queryKey: ["/api/strongs/contextual", strongsNumbers || []],
    queryFn: async () => {
      if (!strongsNumbers?.length) return [];
      const entries = await Promise.all(strongsNumbers.map(async (strongsNumber) => {
        const response = await fetch(`/api/strongs/${encodeURIComponent(strongsNumber)}`);
        if (response.status === 404) return null;
        if (!response.ok) throw new Error("Failed to fetch Strong's entry");
        return response.json();
      }));
      return entries.filter((entry): entry is StrongsEntry => !!entry);
    },
    enabled: !!strongsNumbers?.length,
    staleTime: Infinity,
  });
}

// Small floating popup showing the original Hebrew/Greek word on single tap
function WordPopup({
  word,
  strongsNumbers,
  position,
  testament,
  verseRef,
  lookupLoading,
  lookupError,
  onRetry,
  onOpenConcordance,
  onClose,
}: {
  word: string;
  strongsNumbers?: string[];
  position: { x: number; y: number };
  testament?: string;
  verseRef?: VerseRef | null;
  lookupLoading?: boolean;
  lookupError?: boolean;
  onRetry: () => void;
  onOpenConcordance: () => void;
  onClose: () => void;
}) {
  const { displayBookName } = useVersion();
  const { t } = useLanguage();
  const sacredNums = getSacredNameStrongsNumbers(word);
  const primarySacredNum = sacredNums
    ? pickStrongsForTestament(sacredNums, testament) || undefined
    : undefined;
  const effectiveNumbers = strongsNumbers?.length
    ? strongsNumbers
    : primarySacredNum
      ? [primarySacredNum]
      : undefined;
  const exactEntries = useExactStrongsEntries(effectiveNumbers);
  const isLoading = lookupLoading || exactEntries.isLoading;
  const results = exactEntries.data;
  const popupRef = useRef<HTMLDivElement>(null);
  const [viewport, setViewport] = useState(() => ({
    width: window.innerWidth,
    height: window.innerHeight,
  }));

  useEffect(() => {
    const updateViewport = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener("resize", updateViewport);
    return () => window.removeEventListener("resize", updateViewport);
  }, []);

  const POPUP_W = 290;
  const POPUP_H = 230;
  const popupWidth = Math.min(POPUP_W, viewport.width - 16);
  const baseLeft = Math.max(8, Math.min(position.x - popupWidth / 2, viewport.width - popupWidth - 8));
  const baseTop = position.y > viewport.height / 2
    ? Math.max(8, position.y - POPUP_H - 16)
    : position.y + 24;
  const { offset: dragOffset, dragHandleProps: wordDragProps } = useDraggable({ x: baseLeft, y: baseTop });
  const left = Math.max(
    8,
    Math.min(baseLeft + dragOffset.x, viewport.width - popupWidth - 8),
  );
  const top = baseTop + dragOffset.y;

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent | TouchEvent) => {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    setTimeout(() => {
      document.addEventListener("mousedown", handler);
      document.addEventListener("touchstart", handler);
    }, 0);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("touchstart", handler);
    };
  }, [onClose]);

  const firstEntry = results?.[0];
  const lang = firstEntry ? getLanguage(firstEntry.strongsNumber, firstEntry.definition, firstEntry.language) : null;
  const langStyle = lang ? LANG_STYLES[lang] : null;
  const isRTL = lang === "Hebrew" || lang === "Aramaic";
  const displayGloss = firstEntry?.gloss || (firstEntry ? parseDefinition(firstEntry.definition).gloss : "");
  const translit = firstEntry
    ? transliterate(firstEntry.originalWord, firstEntry.strongsNumber)
    : "";

  return (
    <div
      ref={popupRef}
      data-testid="word-popup"
      style={{ position: "fixed", left, top, width: popupWidth, zIndex: 9999 }}
      className="bg-card border border-border shadow-2xl rounded-2xl p-3 animate-in fade-in zoom-in-95 duration-150"
    >
      <div
        {...wordDragProps}
        data-testid="word-popup-drag-handle"
        className="flex items-center justify-center -mt-1 mb-1 py-0.5 cursor-grab active:cursor-grabbing rounded-t-2xl"
      >
        <GripHorizontal className="w-4 h-4 text-muted-foreground/40" />
      </div>
      {isLoading ? (
        <div className="space-y-2 py-1">
          <Skeleton className="h-7 w-28" />
          <Skeleton className="h-3 w-40" />
          <Skeleton className="h-3 w-32" />
        </div>
      ) : (lookupError && !effectiveNumbers?.length) || exactEntries.isError ? (
        <div className="py-2 text-center" role="alert">
          <p className="text-xs font-sans text-destructive">{t.strongs.loadError}</p>
          <button className="mt-2 text-xs text-primary underline" onClick={onRetry}>
            {t.strongs.retryLookup}
          </button>
        </div>
      ) : !firstEntry || !langStyle ? (
        <div className="py-2 text-center">
          <p className="text-xs font-sans text-muted-foreground">{t.strongs.noSourceTag}</p>
        </div>
      ) : (
        <div>
          {/* Word hero */}
          <div className={`flex flex-col items-center justify-center py-3 px-3 -mx-3 -mt-3 mb-2 rounded-t-2xl border-b border-border/40 ${langStyle.heroBg}`}>
            {word.includes(" ") && (
              <p
                data-testid="word-popup-phrase"
                className="font-sans text-[10px] font-semibold uppercase tracking-wider text-primary/75 mb-1"
              >
                {word}
              </p>
            )}
            <p
              className="font-serif text-3xl text-foreground leading-none text-center"
              dir={isRTL ? "rtl" : "ltr"}
            >
              {firstEntry.originalWord}
            </p>
            {translit && (
              <p className="font-sans text-sm text-primary italic mt-0.5">
                {translit}
                {PRONUNCIATION_GUIDES[firstEntry.strongsNumber] && (
                  <span className="text-[11px] text-primary/70 ml-1.5 not-italic">
                    ({PRONUNCIATION_GUIDES[firstEntry.strongsNumber]})
                  </span>
                )}
              </p>
            )}
            {firstEntry.pronunciation && !PRONUNCIATION_GUIDES[firstEntry.strongsNumber] && (
              <p className="font-sans text-[11px] text-foreground/40 mt-0.5">
                /{firstEntry.pronunciation}/
              </p>
            )}
            <div className="flex items-center gap-1.5 mt-2 flex-wrap justify-center">
              <Badge variant="outline" className={`text-[10px] font-sans font-bold ${langStyle.badge}`}>
                {lang} · {firstEntry.strongsNumber}
              </Badge>
              {firstEntry.partOfSpeech && (
                <Badge variant="outline" className="text-[10px] font-sans text-muted-foreground border-border/50">
                  {firstEntry.partOfSpeech}
                </Badge>
              )}
            </div>
          </div>
          {displayGloss && (
            <p className="font-sans text-[11px] text-foreground/80 leading-snug line-clamp-2 px-1 mb-1.5">{displayGloss}</p>
          )}
          {/* Verse context */}
          {verseRef && (
            <div className="mt-1 mb-0.5 px-1 py-1.5 rounded-lg bg-muted/40 border border-border/30">
              <p className="text-[9px] font-sans font-bold text-primary/70 uppercase tracking-widest mb-0.5">
                {displayBookName(verseRef.bookName)} {verseRef.chapter}:{verseRef.verseNum}
              </p>
              <p className="font-serif text-[11px] text-foreground/75 leading-snug italic line-clamp-2">
                <VerseContext text={verseRef.text} highlight={word} />
              </p>
            </div>
          )}
        </div>
      )}
        <button
          data-testid="popup-open-concordance"
          onClick={onOpenConcordance}
          className="mt-2.5 w-full flex items-center justify-center gap-1.5 text-[11px] font-sans font-medium text-primary hover:text-primary/80 transition-colors border-t border-border/50 pt-2"
        >
          <BookOpen className="h-3 w-3" />
          {t.read.openFullConcordance}
        </button>
    </div>
  );
}

const HIGHLIGHT_COLORS = [
  { name: "Yellow", value: "yellow", bg: "bg-yellow-200/50 dark:bg-yellow-400/20", ring: "ring-yellow-400" },
  { name: "Green", value: "green", bg: "bg-green-200/50 dark:bg-green-400/20", ring: "ring-green-400" },
  { name: "Blue", value: "blue", bg: "bg-blue-200/50 dark:bg-blue-400/20", ring: "ring-blue-400" },
  { name: "Pink", value: "pink", bg: "bg-pink-200/50 dark:bg-pink-400/20", ring: "ring-pink-400" },
  { name: "Orange", value: "orange", bg: "bg-orange-200/50 dark:bg-orange-400/20", ring: "ring-orange-400" },
  { name: "Purple", value: "purple", bg: "bg-purple-200/50 dark:bg-purple-400/20", ring: "ring-purple-400" },
];

function getHighlightBg(color: string): string {
  return HIGHLIGHT_COLORS.find(c => c.value === color)?.bg ?? "bg-yellow-200/50 dark:bg-yellow-400/20";
}

function VerseAnnotationMenu({
  bookId,
  chapter,
  verseNum,
  highlight,
  note,
  position,
  onClose,
  onReadAloud,
  bookName,
  verseText,
  onStartSelection,
}: {
  bookId: number;
  chapter: number;
  verseNum: number;
  highlight?: Highlight;
  note?: Note;
  position: { x: number; y: number };
  onClose: () => void;
  onReadAloud: () => void;
  bookName?: string;
  verseText?: string;
  onStartSelection?: (verseNum: number) => void;
}) {
  const { t } = useLanguage();
  const { displayBookName } = useVersion();
  const { toast } = useToast();
  const setHighlight = useSetHighlight();
  const removeHighlight = useRemoveHighlight();
  const addNote = useAddNote();
  const updateNote = useUpdateNote();
  const deleteNote = useDeleteNote();
  const [noteMode, setNoteMode] = useState<"view" | "edit">(note ? "view" : "edit");
  const [noteText, setNoteText] = useState(note?.content ?? "");
  const [shareImageOpen, setShareImageOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const baseMenuLeft = Math.min(position.x, window.innerWidth - 280);
  const baseMenuTop = Math.min(position.y + 10, window.innerHeight - 300);
  const { offset: menuDragOffset, dragHandleProps: menuDragProps } = useDraggable({ x: baseMenuLeft, y: baseMenuTop });

  useEffect(() => {
    setNoteText(note?.content ?? "");
    setNoteMode(note ? "view" : "edit");
  }, [note]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  const menuStyle: React.CSSProperties = {
    position: "fixed",
    left: baseMenuLeft + menuDragOffset.x,
    top: baseMenuTop + menuDragOffset.y,
    zIndex: 100,
  };

  const handleHighlight = (color: string) => {
    setHighlight.mutate({ bookId, chapter, verse: verseNum, color });
  };

  const handleRemoveHighlight = () => {
    removeHighlight.mutate({ bookId, chapter, verse: verseNum });
  };

  const handleSaveNote = () => {
    if (!noteText.trim()) return;
    if (note) {
      updateNote.mutate({ id: note.id, content: noteText.trim(), bookId, chapter });
    } else {
      addNote.mutate({ bookId, chapter, verse: verseNum, content: noteText.trim() });
    }
    setNoteMode("view");
  };

  const handleDeleteNote = () => {
    if (note) {
      deleteNote.mutate({ id: note.id, bookId, chapter });
    }
    setNoteText("");
    setNoteMode("edit");
  };

  return (
    <>
      {shareImageOpen && (
        <ShareVerseImage
          open={shareImageOpen}
          onOpenChange={setShareImageOpen}
          verseText={verseText ?? ""}
          verseRef={`${displayBookName(bookName ?? "")} ${chapter}:${verseNum}`}
          verseLink={`${window.location.origin}/?book=${bookId}&chapter=${chapter}&verse=${verseNum}`}
        />
      )}
      {!shareImageOpen && (
    <div ref={menuRef} style={menuStyle} className="w-64 rounded-xl border border-border bg-card shadow-xl p-3 space-y-3 animate-in fade-in zoom-in-95 duration-150" data-testid="verse-annotation-menu">
      <div
        {...menuDragProps}
        data-testid="verse-menu-drag-handle"
        className="flex items-center justify-center -mt-1 mb-1 py-0.5 cursor-grab active:cursor-grabbing"
      >
        <GripHorizontal className="w-4 h-4 text-muted-foreground/40" />
      </div>
      <div className="flex items-center justify-between">
        <span className="text-xs font-sans font-semibold uppercase tracking-wider text-muted-foreground">Verse {verseNum}</span>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground" data-testid="button-close-annotation">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex gap-1.5">
        <button
          onClick={() => { onReadAloud(); onClose(); }}
          data-testid="button-read-verse-aloud"
          className="flex-1 flex items-center gap-2 px-3 py-2 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary font-sans text-sm font-medium transition-colors"
        >
          <Volume2 className="w-4 h-4" />
          {t.read.readAloud}
        </button>
        <button
          onClick={() => setShareImageOpen(true)}
          data-testid="button-share-as-image"
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary font-sans text-sm font-medium transition-colors"
          title={t.read.shareAsImage}
        >
          <ImagePlus className="w-4 h-4" />
        </button>
        {onStartSelection && (
          <button
            onClick={() => { onStartSelection(verseNum); onClose(); }}
            data-testid="button-select-verses"
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary font-sans text-sm font-medium transition-colors"
            title={t.read.selectVerses}
          >
            <BookOpenCheck className="w-4 h-4" />
          </button>
        )}
      </div>

      <div>
        <div className="flex items-center gap-1.5 mb-1.5">
          <Highlighter className="w-3.5 h-3.5 text-muted-foreground" />
          <span className="text-xs font-sans font-medium text-muted-foreground">{t.read.highlight}</span>
        </div>
        <div className="flex items-center gap-1.5">
          {HIGHLIGHT_COLORS.map(c => (
            <button
              key={c.value}
              data-testid={`highlight-color-${c.value}`}
              onClick={() => handleHighlight(c.value)}
              className={`w-7 h-7 rounded-full border-2 transition-all ${c.bg} ${highlight?.color === c.value ? "border-foreground scale-110" : "border-transparent hover:border-muted-foreground/50"}`}
              title={c.name}
            />
          ))}
          {highlight && (
            <button
              onClick={handleRemoveHighlight}
              data-testid="button-remove-highlight"
              className="w-7 h-7 rounded-full border border-dashed border-muted-foreground/40 flex items-center justify-center hover:border-destructive hover:text-destructive transition-colors"
              title={t.read.removeHighlight}
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      <div className="border-t border-border/50 pt-2">
        <div className="flex items-center gap-1.5 mb-1.5">
          <StickyNote className="w-3.5 h-3.5 text-muted-foreground" />
          <span className="text-xs font-sans font-medium text-muted-foreground">{t.read.note}</span>
        </div>

        {noteMode === "view" && note ? (
          <div className="space-y-1.5">
            <p className="text-sm font-serif text-foreground bg-muted/50 rounded-lg px-3 py-2 whitespace-pre-wrap" data-testid="text-note-content">{note.content}</p>
            <div className="flex gap-1">
              <button
                onClick={async () => {
                  const ref = `${displayBookName(bookName ?? "")} ${chapter}:${verseNum}`;
                  const text = `${ref}\n\n${note.content}\n\n— Israelite Study Bible`;
                  if (navigator.share) {
                    try {
                      await navigator.share({ title: ref, text });
                    } catch (e: any) {
                      if (e.name !== "AbortError") {
                        await navigator.clipboard.writeText(text);
                        toast({ title: t.bookmarks.copiedToClipboard });
                      }
                    }
                  } else {
                    await navigator.clipboard.writeText(text);
                    toast({ title: t.bookmarks.copiedToClipboard });
                  }
                }}
                data-testid="button-share-note"
                className="flex items-center gap-1 text-xs text-primary hover:underline"
              >
                <Share2 className="w-3 h-3" /> {t.common.share}
              </button>
              <button
                onClick={() => setNoteMode("edit")}
                data-testid="button-edit-note"
                className="flex items-center gap-1 text-xs text-primary hover:underline ml-2"
              >
                <Pencil className="w-3 h-3" /> {t.common.edit}
              </button>
              <button
                onClick={handleDeleteNote}
                data-testid="button-delete-note"
                className="flex items-center gap-1 text-xs text-destructive hover:underline ml-2"
              >
                <Trash2 className="w-3 h-3" /> {t.common.delete}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-1.5">
            <textarea
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder={t.read.writeNote}
              data-testid="input-note-text"
              className="w-full min-h-[60px] rounded-lg border border-border bg-background px-3 py-2 text-sm font-serif resize-none focus:outline-none focus:ring-1 focus:ring-primary"
              autoFocus
            />
            <div className="flex gap-1.5">
              <button
                onClick={handleSaveNote}
                disabled={!noteText.trim()}
                data-testid="button-save-note"
                className="px-3 py-1 rounded-md bg-primary text-primary-foreground text-xs font-sans font-medium hover:bg-primary/90 disabled:opacity-40 transition-colors"
              >
                {note ? t.read.update : t.common.save}
              </button>
              {note && (
                <button
                  onClick={() => { setNoteMode("view"); setNoteText(note.content); }}
                  className="px-3 py-1 rounded-md bg-muted text-muted-foreground text-xs font-sans hover:bg-muted/80 transition-colors"
                >
                  {t.common.cancel}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
      )}
    </>
  );
}

function WordToken({
  word,
  strongsNumbers,
  onTap,
  onLongPress,
  isRedLetter,
  highlightWord,
  isPhraseSelected,
}: {
  word: string;
  strongsNumbers?: string[];
  onTap: (w: string, x: number, y: number, strongsNumbers?: string[]) => void;
  onLongPress: (w: string, strongsNumbers?: string[]) => void;
  isRedLetter?: boolean;
  highlightWord?: string | null;
  isPhraseSelected?: boolean;
}) {
  const { t: tr } = useLanguage();
  const clean = normaliseWord(word);
  if (!clean) return <>{word} </>;

  const idx = word.toLowerCase().indexOf(clean);
  const before = word.slice(0, idx);
  const after = word.slice(idx + clean.length);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const didLongPress = useRef(false);
  const didScroll = useRef(false);
  const startPos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const SCROLL_THRESHOLD = 10;

  const startPress = (x: number, y: number) => {
    didLongPress.current = false;
    didScroll.current = false;
    startPos.current = { x, y };
    timerRef.current = setTimeout(() => {
      if (!didScroll.current) {
        didLongPress.current = true;
        onLongPress(clean, strongsNumbers);
      }
    }, 450);
  };

  const cancelPress = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const displayWord = word.slice(idx, idx + clean.length);

  const handleTapEnd = (clientX: number, clientY: number) => {
    cancelPress();
    if (didLongPress.current) return;
    onTap(clean, clientX, clientY, strongsNumbers);
  };

  const redClass = isRedLetter ? "text-red-600 dark:text-red-500" : "";
  const isHighlighted = highlightWord && matchHighlightWord(clean, highlightWord);

  return (
    <>
      {before && <span className={redClass}>{before}</span>}
      <button
        data-testid={`word-${clean}`}
        onMouseDown={(e) => startPress(e.clientX, e.clientY)}
        onMouseUp={(e) => { if (!didScroll.current) handleTapEnd(e.clientX, e.clientY); }}
        onMouseLeave={cancelPress}
        onTouchStart={(e) => { const t = e.touches[0]; startPress(t.clientX, t.clientY); }}
        onTouchMove={(e) => {
          const t = e.touches[0];
          const dx = t.clientX - startPos.current.x;
          const dy = t.clientY - startPos.current.y;
          if (Math.abs(dx) > SCROLL_THRESHOLD || Math.abs(dy) > SCROLL_THRESHOLD) {
            didScroll.current = true;
            cancelPress();
          }
        }}
        onTouchEnd={(e) => {
          if (!didLongPress.current && !didScroll.current) {
            const t = e.changedTouches[0];
            handleTapEnd(t.clientX, t.clientY);
            e.preventDefault();
          } else {
            cancelPress();
          }
        }}
        onTouchCancel={cancelPress}
        data-phrase-selected={isPhraseSelected || undefined}
        className={`${redClass} hover:text-primary hover:underline underline-offset-2 cursor-pointer transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded-sm select-none ${isHighlighted ? "bg-yellow-300/60 dark:bg-yellow-500/30 rounded px-0.5 font-bold animate-pulse" : ""} ${isPhraseSelected ? "bg-primary/20 text-primary ring-1 ring-primary/40 rounded px-0.5 font-semibold" : ""}`}
        title={tr.read.tapForOriginalHoldConcordance}
      >
        {displayWord}
      </button>
      <span className={redClass}>{after}</span>{" "}
    </>
  );
}

type LexiconDisplayMode = "english" | "hebrew" | "greek";

function InterlinearWord({
  word,
  entry,
  isRedLetter,
  onTap,
  onLongPress,
  displayMode,
  highlightWord,
  isPhraseSelected,
}: {
  word: string;
  entry?: VerseStrongsWord;
  isRedLetter?: boolean;
  onTap: (w: string, x: number, y: number, strongsNumbers?: string[]) => void;
  onLongPress: (w: string, strongsNumbers?: string[]) => void;
  displayMode?: LexiconDisplayMode;
  highlightWord?: string | null;
  isPhraseSelected?: boolean;
}) {
  const clean = normaliseWord(word);
  if (!clean) return <span className="mx-0.5">{word} </span>;

  const idx = word.toLowerCase().indexOf(clean);
  const before = word.slice(0, idx);
  const after = word.slice(idx + clean.length);
  const displayWord = word.slice(idx, idx + clean.length);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const didLongPress = useRef(false);
  const didScroll = useRef(false);
  const startPos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const startPress = (x: number, y: number) => {
    didLongPress.current = false;
    didScroll.current = false;
    startPos.current = { x, y };
    timerRef.current = setTimeout(() => {
      if (!didScroll.current) { didLongPress.current = true; onLongPress(clean, entry?.strongsNumbers); }
    }, 450);
  };
  const cancelPress = () => { if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null; } };

  const handleTapEnd = (clientX: number, clientY: number) => {
    cancelPress();
    if (didLongPress.current) return;
    onTap(clean, clientX, clientY, entry?.strongsNumbers);
  };

  const isHebrew = entry?.strongsNumbers[0]?.startsWith("H");
  const redClass = isRedLetter ? "text-red-600 dark:text-red-500" : "";
  const isHighlighted = highlightWord && matchHighlightWord(clean, highlightWord);

  const showOriginalPrimary = displayMode === "hebrew" || displayMode === "greek";
  const originalWords = entry?.entries.map((item) => item.originalWord).join(" · ");
  const primaryText = showOriginalPrimary && entry ? originalWords : displayWord;
  const primaryDir = showOriginalPrimary && entry && isHebrew ? "rtl" : "ltr";
  const primarySize = showOriginalPrimary ? "text-lg sm:text-xl" : "text-base sm:text-lg";
  const secondaryText = showOriginalPrimary ? displayWord : originalWords;
  const secondaryDir = showOriginalPrimary ? "ltr" : (isHebrew ? "rtl" : "ltr");

  return (
    <span className="inline-flex flex-col items-center mx-[1px] my-1 group/il">
      {before && <span className={redClass}>{before}</span>}
      <button
        data-testid={`interlinear-word-${clean}`}
        onMouseDown={(e) => startPress(e.clientX, e.clientY)}
        onMouseUp={(e) => { if (!didScroll.current) handleTapEnd(e.clientX, e.clientY); }}
        onMouseLeave={cancelPress}
        onTouchStart={(e) => { const t = e.touches[0]; startPress(t.clientX, t.clientY); }}
        onTouchMove={(e) => {
          const t = e.touches[0];
          if (Math.abs(t.clientX - startPos.current.x) > 10 || Math.abs(t.clientY - startPos.current.y) > 10) {
            didScroll.current = true; cancelPress();
          }
        }}
        onTouchEnd={(e) => { cancelPress(); if (!didLongPress.current && !didScroll.current) { const t = e.changedTouches[0]; handleTapEnd(t.clientX, t.clientY); e.preventDefault(); } }}
        onTouchCancel={cancelPress}
        data-phrase-selected={isPhraseSelected || undefined}
        className={`flex flex-col items-center cursor-pointer transition-colors focus:outline-none hover:bg-primary/10 rounded px-0.5 ${redClass} ${isHighlighted ? "bg-yellow-300/60 dark:bg-yellow-500/30 ring-2 ring-yellow-400/50 animate-pulse" : ""} ${isPhraseSelected ? "bg-primary/20 text-primary ring-1 ring-primary/40" : ""}`}
      >
        <span className={`font-serif ${primarySize} leading-snug ${showOriginalPrimary && entry ? (isHebrew ? "text-amber-700 dark:text-amber-400" : "text-blue-700 dark:text-blue-400") : ""}`} dir={primaryDir}>
          {primaryText}
        </span>
        {entry ? (
          <>
            <span
              className={`text-[10px] sm:text-[11px] leading-none font-serif ${showOriginalPrimary ? "" : (isHebrew ? "text-amber-700 dark:text-amber-400" : "text-blue-700 dark:text-blue-400")}`}
              dir={secondaryDir}
            >
              {secondaryText}
            </span>
            <span className={`text-[8px] sm:text-[9px] font-mono leading-none ${isHebrew ? "text-amber-600/70 dark:text-amber-500/70" : "text-blue-600/70 dark:text-blue-500/70"}`}>
              {entry.strongsNumbers.join(" · ")}
            </span>
          </>
        ) : (
          showOriginalPrimary ? null : <span className="text-[10px] leading-none text-transparent select-none">·</span>
        )}
      </button>
      {after && <span className={redClass}>{after}</span>}
    </span>
  );
}

function StrongsVerseList({ strongsNumber, gloss, onNavigate }: { strongsNumber: string; gloss?: string; onNavigate?: (bookId: number, chapter: number, verse: number, highlightHint?: string) => void }) {
  const [expanded, setExpanded] = useState(false);
  const { data: verses, isLoading, isError } = useStrongsVerses(strongsNumber);
  const { displayBookName } = useVersion();
  const { t } = useLanguage();
  const limit = 8;

  if (isLoading) {
    return (
      <div className="space-y-2 animate-pulse pt-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="rounded-lg bg-card/60 border border-border/40 p-3 space-y-1">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-3 w-full" />
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return <p className="pt-2 text-xs text-destructive" role="alert">{t.strongs.loadError}</p>;
  }
  if (!verses || verses.length === 0) return null;

  const shown = expanded ? verses : verses.slice(0, limit);

  return (
    <div className="pt-2">
      <p className="text-xs font-sans font-semibold uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-1.5">
        <BookOpen className="w-3.5 h-3.5" />
        {t.common.verses} ({verses.length})
      </p>
      <div className="space-y-1.5">
        {shown.map(({ verse, book }) => (
          <button
            key={verse.id}
            data-testid={`strongs-verse-${verse.id}`}
            onClick={() => onNavigate?.(verse.bookId, verse.chapter, verse.verse, gloss)}
            className="w-full text-left rounded-lg bg-background border border-border/50 hover:border-primary/40 hover:bg-primary/5 transition-colors px-3 py-2 group"
          >
            <span className="block text-[11px] font-sans font-semibold text-primary mb-0.5 group-hover:underline">
              {displayBookName(book.name)} {verse.chapter}:{verse.verse}
            </span>
            <span className="font-serif text-xs text-foreground/85 leading-snug italic line-clamp-2">
              {verse.text.replace(/^#\s*/, "").replace(/\[([^\]]+)\]/g, "$1")}
            </span>
          </button>
        ))}
      </div>
      {verses.length > limit && (
        <button
          onClick={() => setExpanded((v) => !v)}
          data-testid="button-toggle-verses"
          className="mt-2 text-xs font-sans text-primary hover:underline flex items-center gap-1"
        >
          {expanded ? (
            <><ChevronUp className="w-3 h-3" /> {t.common.showFewer}</>
          ) : (
            <><ChevronDown className="w-3 h-3" /> {t.common.showAll} {verses.length} {t.common.verses.toLowerCase()}</>
          )}
        </button>
      )}
    </div>
  );
}

function StrongsPanel({
  word,
  strongsNumbers,
  testament,
  lookupLoading,
  lookupError,
  onRetry,
  onClose,
  onVerseNavigate,
}: {
  word: string;
  strongsNumbers?: string[];
  testament?: string;
  lookupLoading?: boolean;
  lookupError?: boolean;
  onRetry: () => void;
  onClose: () => void;
  onVerseNavigate?: (bookId: number, chapter: number, verse: number, highlightHint?: string) => void;
}) {
  const { t } = useLanguage();
  const sacredNums = getSacredNameStrongsNumbers(word);
  const primarySacredNum = sacredNums
    ? pickStrongsForTestament(sacredNums, testament) || undefined
    : undefined;
  const effectiveNumbers = strongsNumbers?.length
    ? strongsNumbers
    : primarySacredNum
      ? [primarySacredNum]
      : undefined;
  const contextual = useExactStrongsEntries(effectiveNumbers);
  const search = useSearchStrongs(effectiveNumbers?.length || lookupLoading ? "" : word);
  const lookup = effectiveNumbers?.length ? contextual : search;
  const isLoading = lookupLoading || lookup.isLoading;
  const isError = lookup.isError;
  const results = lookup.data;

  return (
    <div className="flex flex-col h-full">
      <SheetHeader className="px-6 pt-6 pb-4 border-b border-border/50">
        <div className="flex items-center justify-between">
          <SheetTitle className="font-serif text-xl text-foreground">
            Strong's: <span className="text-primary italic">"{word}"</span>
          </SheetTitle>
          <Button variant="ghost" size="icon" onClick={onClose} className="shrink-0">
            <X className="h-4 w-4" />
          </Button>
        </div>
        <p className="text-sm text-muted-foreground font-sans mt-1">
          {t.strongs.subtitle}
        </p>
      </SheetHeader>

      <ScrollArea className="flex-1">
        <div className="px-6 py-4 space-y-4">
          {testament === "Apocrypha" && (
            <ApocryphaWordStudy key={word} word={word} onNavigate={onVerseNavigate} />
          )}
          {lookupError && (
            <div className="text-sm text-destructive" role="alert">
              {t.strongs.loadError}{" "}
              <button onClick={onRetry} className="underline">{t.strongs.retryLookup}</button>
            </div>
          )}
          {!effectiveNumbers?.length && !lookupLoading && (
            <p className="text-xs text-muted-foreground" data-testid="concordance-search-notice">
              {t.strongs.searchMatchesNotice}
            </p>
          )}
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="space-y-2 animate-pulse">
                  <Skeleton className="h-8 w-24" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              ))}
            </div>
          ) : isError ? (
            <div className="py-10 text-center" role="alert">
              <p className="text-muted-foreground font-sans">{t.strongs.loadError}</p>
            </div>
          ) : !results || results.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-muted-foreground font-sans">
                {t.strongs.noEntriesFound} <strong className="text-foreground">"{word}"</strong>.
              </p>
            </div>
          ) : (
            results.map((entry) => {
              const { englishUsage, derivation } = parseDefinition(entry.definition);
              const primaryGloss = entry.gloss || parseDefinition(entry.definition).gloss;
              const lang = getLanguage(entry.strongsNumber, entry.definition, entry.language);
              const langStyle = LANG_STYLES[lang];
              const isRTL = lang === "Hebrew" || lang === "Aramaic";
              const translit = transliterate(entry.originalWord, entry.strongsNumber);
              const isHebrew = lang === "Hebrew" || lang === "Aramaic";
              return (
                <div
                  key={entry.id}
                  className="border border-border/50 rounded-xl bg-card/50 overflow-hidden"
                >
                  {/* Word hero */}
                  <div className={`flex flex-col items-center justify-center py-6 px-4 border-b border-border/40 ${langStyle.heroBg}`}>
                    <span
                      className="font-serif text-foreground leading-none text-center"
                      style={{ fontSize: "clamp(2.5rem, 10vw, 3.5rem)", lineHeight: 1.15 }}
                      dir={isRTL ? "rtl" : "ltr"}
                    >
                      {entry.originalWord}
                    </span>
                    {translit && (
                      <span className="font-sans text-base text-primary italic mt-1.5">
                        {translit}
                        {PRONUNCIATION_GUIDES[entry.strongsNumber] && (
                          <span className="text-sm text-primary/70 ml-2 not-italic">
                            ({PRONUNCIATION_GUIDES[entry.strongsNumber]})
                          </span>
                        )}
                      </span>
                    )}
                    {entry.pronunciation && !PRONUNCIATION_GUIDES[entry.strongsNumber] && (
                      <span className="font-sans text-xs text-foreground/40 mt-0.5">
                        /{entry.pronunciation}/
                      </span>
                    )}
                    <div className="flex flex-wrap items-center justify-center gap-1.5 mt-3">
                      <span className="text-sm font-sans font-bold text-foreground/60">
                        {entry.strongsNumber}
                      </span>
                      <Badge variant="outline" className={`text-xs font-sans ${langStyle.badge}`}>
                        {lang}
                      </Badge>
                      {entry.partOfSpeech && (
                        <Badge variant="outline" className="text-xs font-sans text-muted-foreground border-border/50">
                          {entry.partOfSpeech}
                        </Badge>
                      )}
                    </div>
                  </div>
                  {/* Definition */}
                  <div className="p-4 space-y-3">
                    {englishUsage && (
                      <div className="rounded-md bg-primary/10 border border-primary/20 px-3 py-2">
                        <p className="text-[10px] font-sans font-semibold uppercase tracking-widest text-primary/60 mb-0.5">
                          {t.strongs.english}
                        </p>
                        <p className="font-sans text-sm font-medium text-foreground">
                          {englishUsage}
                        </p>
                      </div>
                    )}
                    {primaryGloss && (
                      <div>
                        <p className="text-[10px] font-sans font-semibold uppercase tracking-widest text-muted-foreground mb-1">
                          {t.strongs.definition}
                        </p>
                        <p className="font-sans text-xs text-foreground/80 leading-relaxed">
                          {primaryGloss}
                        </p>
                      </div>
                    )}
                    {(entry.etymology || derivation) && (
                      <p className="font-sans text-xs text-muted-foreground leading-relaxed italic">
                        {entry.etymology || derivation}
                      </p>
                    )}
                    <LexiconStudySection strongsNumber={entry.strongsNumber} compact />
                    <p className="text-[9px] font-sans text-muted-foreground/40 italic">
                      {t.strongs.source}: {entry.definitionSource || "Strong's Exhaustive Concordance"}
                      {entry.definitionSourceVersion ? ` · ${entry.definitionSourceVersion}` : ""}
                    </p>
                    <div className="border-t border-border/40 pt-3 mt-3">
                      <StrongsVerseList strongsNumber={entry.strongsNumber} gloss={[word, englishUsage, primaryGloss].filter(Boolean).join(", ")} onNavigate={onVerseNavigate} />
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

function CrossRefPopup({
  bookId,
  chapter,
  verse,
  position,
  onClose,
  onNavigate,
  books,
}: {
  bookId: number;
  chapter: number;
  verse: number;
  position: { x: number; y: number };
  onClose: () => void;
  onNavigate: (bookName: string, chapter: number, verse: number) => void;
  books: { id: number; name: string; chapterCount: number }[] | undefined;
}) {
  const { t } = useLanguage();
  const { version } = useVersion();
  const [refs, setRefs] = useState<{ book: string; chapter: number; verseStart: number; verseEnd?: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const popupRef = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState<{ book: string; chapter: number; verseStart: number; verseEnd?: number } | null>(null);
  const [previewVerses, setPreviewVerses] = useState<{ verse: number; text: string }[]>([]);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewCenter, setPreviewCenter] = useState(0);
  const [previewChapterMax, setPreviewChapterMax] = useState(999);
  const [showAddForm, setShowAddForm] = useState(false);
  const [addInput, setAddInput] = useState("");
  const [addError, setAddError] = useState("");
  const [removing, setRemoving] = useState<number | null>(null);

  const resolveBookId = useCallback((bookName: string) => {
    if (!books) return null;
    const normalized = bookName.toLowerCase().replace(/\s*\([^)]*\)/g, "").trim();
    const target = books.find(b => {
      const n = b.name.toLowerCase().replace(/\s*\([^)]*\)/g, "").trim();
      return n === normalized || n === normalized + "s" || n + "s" === normalized || n.startsWith(normalized);
    });
    return target || null;
  }, [books]);

  useEffect(() => {
    fetch(`/api/cross-references/${bookId}/${chapter}`)
      .then(r => r.json())
      .then(data => {
        if (data[verse] && data[verse].length > 0) {
          setRefs(data[verse]);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [bookId, chapter, verse]);

  useEffect(() => {
    const handler = (e: MouseEvent | TouchEvent) => {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handler);
    document.addEventListener("touchstart", handler);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("touchstart", handler);
    };
  }, [onClose]);

  const fetchPreviewVerses = useCallback(async (bookName: string, ch: number, centerVerse: number) => {
    setPreviewLoading(true);
    const book = resolveBookId(bookName);
    if (!book) { setPreviewLoading(false); return; }
    try {
      const res = await fetch(`/api/books/${book.id}/chapters/${ch}?version=${version}`);
      const allVerses: { verse: number; text: string }[] = await res.json();
      setPreviewChapterMax(allVerses.length);
      const start = Math.max(1, centerVerse - 2);
      const end = Math.min(allVerses.length, centerVerse + 2);
      setPreviewVerses(allVerses.filter(v => v.verse >= start && v.verse <= end));
    } catch {
      setPreviewVerses([]);
    }
    setPreviewLoading(false);
  }, [resolveBookId, version]);

  const openPreview = (ref: { book: string; chapter: number; verseStart: number; verseEnd?: number }) => {
    setPreview(ref);
    setPreviewCenter(ref.verseStart);
    fetchPreviewVerses(ref.book, ref.chapter, ref.verseStart);
  };

  const shiftPreview = (direction: number) => {
    if (!preview) return;
    const newCenter = previewCenter + direction;
    if (newCenter < 1 || newCenter > previewChapterMax) return;
    setPreviewCenter(newCenter);
    fetchPreviewVerses(preview.book, preview.chapter, newCenter);
  };

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await fetch(`/api/cross-references/${bookId}/${chapter}/${verse}/generate`);
      const data = await res.json();
      if (data.references && data.references.length > 0) {
        setRefs(data.references);
        queryClient.invalidateQueries({ queryKey: ['/api/cross-references', bookId, chapter] });
      }
    } catch {}
    setGenerating(false);
  };

  const parseRefInput = (input: string): { book: string; chapter: number; verseStart: number; verseEnd?: number } | null => {
    const match = input.trim().match(/^(.+?)\s+(\d+):(\d+)(?:\s*-\s*(\d+))?$/);
    if (!match) return null;
    const [, book, ch, vs, ve] = match;
    const result: { book: string; chapter: number; verseStart: number; verseEnd?: number } = {
      book: book.trim(),
      chapter: parseInt(ch),
      verseStart: parseInt(vs),
    };
    if (ve) result.verseEnd = parseInt(ve);
    return result;
  };

  const handleAddRef = async () => {
    const parsed = parseRefInput(addInput);
    if (!parsed) {
      setAddError(t.strongs.crossRefInvalidFormat);
      return;
    }
    setAddError("");
    try {
      const res = await fetch(`/api/cross-references/${bookId}/${chapter}/${verse}/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed),
      });
      if (res.ok) {
        const data = await res.json();
        setRefs(data.references || []);
        setAddInput("");
        setShowAddForm(false);
        queryClient.invalidateQueries({ queryKey: ['/api/cross-references', bookId, chapter] });
      }
    } catch {}
  };

  const handleRemoveRef = async (index: number) => {
    setRemoving(index);
    try {
      const res = await fetch(`/api/cross-references/${bookId}/${chapter}/${verse}/${index}`, {
        method: "DELETE",
      });
      if (res.ok) {
        const data = await res.json();
        setRefs(data.references || []);
        queryClient.invalidateQueries({ queryKey: ['/api/cross-references', bookId, chapter] });
      }
    } catch {}
    setRemoving(null);
  };

  const popupStyle: React.CSSProperties = {
    position: "fixed",
    left: Math.min(position.x, window.innerWidth - 300),
    top: Math.min(position.y + 10, window.innerHeight - 380),
    zIndex: 60,
    width: preview ? 320 : 280,
    maxHeight: preview ? 400 : 320,
  };

  return (
    <div
      ref={popupRef}
      style={popupStyle}
      className="bg-popover border border-border rounded-lg shadow-xl p-3 overflow-y-auto"
      data-testid={`cross-ref-popup-${verse}`}
    >
      {preview ? (
        <>
          <div className="flex items-center justify-between mb-2">
            <button
              onClick={() => { setPreview(null); setPreviewVerses([]); }}
              className="text-xs text-primary hover:underline flex items-center gap-1"
              data-testid="button-back-to-refs"
            >
              <ChevronLeft className="w-3 h-3" />
              {t.strongs.crossRefBackToRefs}
            </button>
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="text-xs font-semibold text-foreground mb-2 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-blue-500" />
            {preview.book} {preview.chapter}
          </div>
          {previewLoading ? (
            <div className="flex items-center gap-2 text-xs text-muted-foreground py-3">
              <Loader2 className="w-3 h-3 animate-spin" />
              {t.strongs.crossRefLoadingVerse}
            </div>
          ) : (
            <div className="space-y-2">
              <button
                onClick={() => shiftPreview(-1)}
                disabled={previewCenter - 2 <= 0}
                className="w-full flex justify-center py-1 text-muted-foreground hover:text-foreground disabled:opacity-20 transition-opacity"
                data-testid="button-preview-up"
              >
                <ChevronUp className="w-4 h-4" />
              </button>
              <div className="space-y-1.5 max-h-[250px] overflow-y-auto" data-testid="preview-verses-container">
                {previewVerses.map(v => {
                  const isTarget = v.verse >= (preview.verseStart) && v.verse <= (preview.verseEnd || preview.verseStart);
                  return (
                    <div
                      key={v.verse}
                      className={`text-xs leading-relaxed px-2 py-1.5 rounded ${isTarget ? "bg-blue-500/10 border border-blue-500/20" : "text-muted-foreground"}`}
                      data-testid={`preview-verse-${v.verse}`}
                    >
                      <span className="font-bold text-blue-600 dark:text-blue-400 mr-1">{v.verse}</span>
                      <span className={isTarget ? "text-foreground" : ""}>{v.text}</span>
                    </div>
                  );
                })}
              </div>
              <button
                onClick={() => shiftPreview(1)}
                disabled={previewCenter + 2 >= previewChapterMax}
                className="w-full flex justify-center py-1 text-muted-foreground hover:text-foreground disabled:opacity-20 transition-opacity"
                data-testid="button-preview-down"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          )}
          <button
            className="mt-2 w-full text-xs text-center text-primary hover:underline flex items-center justify-center gap-1"
            data-testid="button-go-to-chapter"
            onClick={() => {
              onNavigate(preview.book, preview.chapter, preview.verseStart);
              onClose();
            }}
          >
            <BookOpenCheck className="w-3 h-3" />
            {t.strongs.crossRefGoToChapter}
          </button>
        </>
      ) : (
        <>
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
              <MessageSquareText className="w-3.5 h-3.5 text-blue-500" />
              {t.strongs.crossReferences}
            </h4>
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          {loading ? (
            <div className="flex items-center gap-2 text-xs text-muted-foreground py-2">
              <Loader2 className="w-3 h-3 animate-spin" />
              {t.strongs.crossRefsLoading}
            </div>
          ) : (
            <>
              {refs.length > 0 ? (
                <div className="space-y-0.5">
                  {refs.map((ref, i) => {
                    const label = ref.verseEnd
                      ? `${ref.book} ${ref.chapter}:${ref.verseStart}-${ref.verseEnd}`
                      : `${ref.book} ${ref.chapter}:${ref.verseStart}`;
                    return (
                      <div key={i} className="flex items-center group">
                        <button
                          className="flex-1 text-left text-xs px-2 py-1.5 rounded hover:bg-accent/60 text-primary transition-colors"
                          data-testid={`cross-ref-link-${i}`}
                          onClick={() => openPreview(ref)}
                        >
                          {label}
                        </button>
                        <button
                          className="opacity-40 sm:opacity-0 sm:group-hover:opacity-100 p-1 text-muted-foreground hover:text-destructive transition-all shrink-0"
                          onClick={() => handleRemoveRef(i)}
                          disabled={removing === i}
                          data-testid={`cross-ref-remove-${i}`}
                        >
                          {removing === i ? <Loader2 className="w-3 h-3 animate-spin" /> : <Trash2 className="w-3 h-3" />}
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-2">
                  <p className="text-xs text-muted-foreground mb-2">{t.strongs.crossRefsNone}</p>
                  <button
                    className="text-xs text-primary hover:underline flex items-center gap-1 disabled:opacity-50"
                    onClick={handleGenerate}
                    disabled={generating}
                    data-testid="button-generate-cross-refs"
                  >
                    {generating ? (
                      <>
                        <Loader2 className="w-3 h-3 animate-spin" />
                        {t.strongs.crossRefsGenerating}
                      </>
                    ) : (
                      t.strongs.crossRefsGenerate
                    )}
                  </button>
                </div>
              )}
              <div className="mt-2 pt-2 border-t border-border/50">
                {showAddForm ? (
                  <div className="space-y-1.5">
                    <input
                      type="text"
                      value={addInput}
                      onChange={(e) => { setAddInput(e.target.value); setAddError(""); }}
                      onKeyDown={(e) => { if (e.key === "Enter") handleAddRef(); }}
                      placeholder={t.strongs.crossRefAddPlaceholder}
                      className="w-full text-xs px-2 py-1.5 rounded border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                      autoFocus
                      data-testid="input-add-cross-ref"
                    />
                    {addError && <p className="text-xs text-destructive">{addError}</p>}
                    <div className="flex gap-1.5">
                      <button
                        onClick={handleAddRef}
                        className="flex-1 text-xs px-2 py-1 rounded bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                        data-testid="button-confirm-add-ref"
                      >
                        {t.strongs.crossRefAdd}
                      </button>
                      <button
                        onClick={() => { setShowAddForm(false); setAddInput(""); setAddError(""); }}
                        className="text-xs px-2 py-1 rounded border border-border text-muted-foreground hover:text-foreground transition-colors"
                        data-testid="button-cancel-add-ref"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowAddForm(true)}
                    className="w-full text-xs text-primary hover:underline flex items-center gap-1 justify-center py-1"
                    data-testid="button-add-cross-ref"
                  >
                    <Plus className="w-3 h-3" />
                    {t.strongs.crossRefAdd}
                  </button>
                )}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

export default function ReadPage() {
  const {
    version,
    displayBookName,
    spokenBookName,
    isSpanish,
    sacredNameStyle,
    customSacredNames,
  } = useVersion();
  const { t } = useLanguage();
  const { data: books, isLoading: booksLoading } = useBooks();
  const searchString = useSearch();

  const [selectedBookId, setSelectedBookId] = useState<number | undefined>(() => {
    const saved = localStorage.getItem("isb-read-book");
    return saved ? parseInt(saved, 10) : undefined;
  });
  const [selectedChapter, setSelectedChapter] = useState<number>(() => {
    const saved = localStorage.getItem("isb-read-chapter");
    return saved ? parseInt(saved, 10) : 1;
  });
  const [initialNavDone, setInitialNavDone] = useState(false);
  const [clickedWord, setClickedWord] = useState<string | null>(null);
  const [clickedStrongsNumbers, setClickedStrongsNumbers] = useState<string[] | undefined>(undefined);
  const [clickedWordLocation, setClickedWordLocation] = useState<StrongsWordLocation | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [highlightStrongsWord, setHighlightStrongsWord] = useState<string | null>(null);
  const [popupWord, setPopupWord] = useState<string | null>(null);
  const [popupStrongsNumbers, setPopupStrongsNumbers] = useState<string[] | undefined>(undefined);
  const [popupPos, setPopupPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [popupVerseRef, setPopupVerseRef] = useState<VerseRef | null>(null);
  const [activeStrongsPhrase, setActiveStrongsPhrase] = useState<ActiveStrongsPhrase | null>(null);
  const [crossRefVerse, setCrossRefVerse] = useState<number | null>(null);
  const [crossRefPos, setCrossRefPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [showTTSControls, setShowTTSControls] = useState(false);
  const [scrollToVerse, setScrollToVerse] = useState<number | null>(null);
  const verseRefs = useRef<Map<number, HTMLSpanElement>>(new Map());
  const [verseJumpInput, setVerseJumpInput] = useState("");
  const verseJumpRef = useRef<HTMLInputElement>(null);
  const [verseJumpFocused, setVerseJumpFocused] = useState(false);
  const VERSE_HISTORY_KEY = "isb-verse-jump-history";
  const MAX_VERSE_HISTORY = 15;
  const [verseJumpHistory, setVerseJumpHistory] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem("isb-verse-jump-history");
      return raw ? JSON.parse(raw) : [];
    } catch { return []; }
  });
  const verseJumpBarRef = useRef<HTMLDivElement>(null);

  const BOOK_ALIASES: Record<string, string[]> = {
    "genesis": ["gen", "ge", "gn"],
    "exodus": ["exo", "exod", "ex"],
    "leviticus": ["lev", "le", "lv"],
    "numbers": ["num", "nu", "nm", "nb"],
    "deuteronomy": ["deut", "de", "dt"],
    "joshua": ["josh", "jos"],
    "judges": ["judg", "jdg", "jg"],
    "ruth": ["ru", "rth"],
    "1 samuel": ["1sam", "1sa", "1 sam"],
    "2 samuel": ["2sam", "2sa", "2 sam"],
    "1 kings": ["1kgs", "1ki", "1 kgs", "1 ki"],
    "2 kings": ["2kgs", "2ki", "2 kgs", "2 ki"],
    "1 chronicles": ["1chr", "1ch", "1 chr", "1 ch"],
    "2 chronicles": ["2chr", "2ch", "2 chr", "2 ch"],
    "ezra": ["ezr"],
    "nehemiah": ["neh", "ne"],
    "esther": ["est", "esth"],
    "job": ["jb"],
    "psalms": ["ps", "psa", "psalm", "pss"],
    "proverbs": ["prov", "pro", "pr"],
    "ecclesiastes": ["ecc", "eccl", "eccles"],
    "solomon's song": ["song", "sos", "sol", "song of solomon", "song of songs", "ss"],
    "isaiah": ["isa", "is"],
    "jeremiah": ["jer", "je"],
    "lamentations": ["lam", "la"],
    "ezekiel": ["eze", "ezek", "ezk"],
    "daniel": ["dan", "da", "dn"],
    "hosea": ["hos", "ho"],
    "joel": ["joe", "jl"],
    "amos": ["am"],
    "obadiah": ["oba", "ob", "obad"],
    "jonah": ["jon", "jnh"],
    "micah": ["mic", "mi"],
    "nahum": ["nah", "na"],
    "habakkuk": ["hab"],
    "zephaniah": ["zeph", "zep"],
    "haggai": ["hag", "hg"],
    "zechariah": ["zech", "zec"],
    "malachi": ["mal", "ml"],
    "matthew": ["matt", "mat", "mt"],
    "mark": ["mrk", "mk", "mar"],
    "luke": ["luk", "lk"],
    "john": ["joh", "jn"],
    "acts": ["act", "ac"],
    "romans": ["rom", "ro", "rm"],
    "1 corinthians": ["1cor", "1co", "1 cor"],
    "2 corinthians": ["2cor", "2co", "2 cor"],
    "galatians": ["gal", "ga"],
    "ephesians": ["eph", "ep"],
    "philippians": ["phil", "php", "pp"],
    "colossians": ["col", "co"],
    "1 thessalonians": ["1thess", "1th", "1 thess", "1 th"],
    "2 thessalonians": ["2thess", "2th", "2 thess", "2 th"],
    "1 timothy": ["1tim", "1ti", "1 tim", "1 ti"],
    "2 timothy": ["2tim", "2ti", "2 tim", "2 ti"],
    "titus": ["tit", "ti"],
    "philemon": ["phm", "phlm"],
    "hebrews": ["heb"],
    "james": ["jas", "jm"],
    "1 peter": ["1pet", "1pe", "1pt", "1 pet", "1 pe"],
    "2 peter": ["2pet", "2pe", "2pt", "2 pet", "2 pe"],
    "1 john": ["1jn", "1jo", "1 jn", "1 jo"],
    "2 john": ["2jn", "2jo", "2 jn", "2 jo"],
    "3 john": ["3jn", "3jo", "3 jn", "3 jo"],
    "jude": ["jud", "jde"],
    "revelation": ["rev", "re"],
    "1 esdras": ["1esd", "1 esd"],
    "2 esdras": ["2esd", "2 esd"],
    "tobit": ["tob"],
    "judith": ["jdt", "jdth"],
    "wisdom of solomon": ["wis", "wisd", "wisdom"],
    "sirach": ["sir", "ecclus"],
    "baruch": ["bar"],
    "1 maccabees": ["1macc", "1mac", "1 macc", "1 mac"],
    "2 maccabees": ["2macc", "2mac", "2 macc", "2 mac"],
    "3 maccabees": ["3macc", "3mac", "3 macc", "3 mac"],
    "4 maccabees": ["4macc", "4mac", "4 macc", "4 mac"],
  };

  const parseVerseReference = useCallback((input: string) => {
    if (!books || books.length === 0) return null;
    const trimmed = input.trim();
    if (!trimmed) return null;

    const match = trimmed.match(/^(.+?)\s+(\d+)(?:\s*:\s*(\d+))?$/i);
    if (!match) return null;

    const [, bookStr, chapterStr, verseStr] = match;
    const book = findBook(bookStr.trim());
    if (!book) return null;

    return {
      bookId: book.id,
      chapter: parseInt(chapterStr),
      verse: verseStr ? parseInt(verseStr) : undefined,
    };

    function findBook(query: string) {
      const q = query.toLowerCase().replace(/\.$/, "");
      for (const book of books!) {
        const cleanName = book.name.replace(/\s*\([^)]+\)\s*$/, "").toLowerCase();
        if (cleanName === q) return book;
      }
      for (const [canonical, aliases] of Object.entries(BOOK_ALIASES)) {
        if (q === canonical || aliases.includes(q)) {
          return books!.find(b => {
            const cn = b.name.replace(/\s*\([^)]+\)\s*$/, "").toLowerCase();
            return cn === canonical;
          });
        }
      }
      for (const book of books!) {
        const cleanName = book.name.replace(/\s*\([^)]+\)\s*$/, "").toLowerCase();
        if (cleanName.startsWith(q)) return book;
      }
      return null;
    }
  }, [books]);

  const addVerseJumpHistory = useCallback((term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    setVerseJumpHistory(prev => {
      const filtered = prev.filter(h => h.toLowerCase() !== trimmed.toLowerCase());
      const updated = [trimmed, ...filtered].slice(0, MAX_VERSE_HISTORY);
      localStorage.setItem(VERSE_HISTORY_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const removeVerseJumpHistory = useCallback((term: string) => {
    setVerseJumpHistory(prev => {
      const updated = prev.filter(h => h !== term);
      localStorage.setItem(VERSE_HISTORY_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearVerseJumpHistory = useCallback(() => {
    setVerseJumpHistory([]);
    localStorage.setItem(VERSE_HISTORY_KEY, JSON.stringify([]));
  }, []);

  const handleVerseJump = useCallback((overrideInput?: string) => {
    const input = overrideInput ?? verseJumpInput;
    const ref = parseVerseReference(input);
    if (ref) {
      addVerseJumpHistory(input.trim());
      setSelectedBookId(ref.bookId);
      setSelectedChapter(ref.chapter);
      if (ref.verse) setScrollToVerse(ref.verse);
      setVerseJumpInput("");
      setVerseJumpFocused(false);
      verseJumpRef.current?.blur();
    }
  }, [verseJumpInput, parseVerseReference, addVerseJumpHistory]);

  useEffect(() => {
    if (!verseJumpFocused) return;
    const handler = (e: MouseEvent) => {
      if (verseJumpBarRef.current && !verseJumpBarRef.current.contains(e.target as Node)) {
        setVerseJumpFocused(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [verseJumpFocused]);

  useEffect(() => {
    if (books && books.length > 0 && !initialNavDone) {
      const params = new URLSearchParams(searchString);
      const bookParam = params.get("book");
      const chapterParam = params.get("chapter");
      const verseParam = params.get("verse");

      if (bookParam) {
        setSelectedBookId(parseInt(bookParam, 10));
        if (chapterParam) setSelectedChapter(parseInt(chapterParam, 10));
        if (verseParam) setScrollToVerse(parseInt(verseParam, 10));
        const wordParam = params.get("word");
        if (wordParam) setHighlightStrongsWord(wordParam);
        setInitialNavDone(true);
      } else if (!selectedBookId) {
        setSelectedBookId(books[0].id);
      }
    }
  }, [books, searchString, initialNavDone]);

  useEffect(() => {
    if (selectedBookId !== undefined) localStorage.setItem("isb-read-book", String(selectedBookId));
  }, [selectedBookId]);

  useEffect(() => {
    localStorage.setItem("isb-read-chapter", String(selectedChapter));
  }, [selectedChapter]);

  const { data: verses, isLoading: versesLoading } = useChapter(selectedBookId, selectedChapter === 0 ? 1 : selectedChapter);
  const { data: chapterHighlights } = useHighlights(selectedBookId, selectedChapter === 0 ? 1 : selectedChapter);
  const { data: chapterNotes } = useNotes(selectedBookId, selectedChapter === 0 ? 1 : selectedChapter);
  const { data: bookIntroduction, isLoading: introLoading } = useTanQuery<{ introduction: string } | null>({
    queryKey: ['/api/books', selectedBookId, 'introduction'],
    queryFn: async () => {
      const res = await fetch(`/api/books/${selectedBookId}/introduction`);
      if (res.status === 404) return null;
      if (!res.ok) return null;
      return res.json();
    },
    enabled: selectedChapter === 0 && selectedBookId !== undefined && selectedBookId > 0,
    staleTime: Infinity,
  });
  const isIntroChapter = selectedChapter === 0;
  const [editingIntro, setEditingIntro] = useState<string | null>(null);
  const introMutation = useMutation({
    mutationFn: async ({ bookId, introduction }: { bookId: number; introduction: string }) => {
      await apiRequest("PATCH", `/api/books/${bookId}/introduction`, { introduction });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/books', selectedBookId, 'introduction'] });
      setEditingIntro(null);
      toast({ title: "Introduction updated" });
    },
    onError: () => {
      toast({ title: "Failed to update introduction", variant: "destructive" });
    },
  });
  const { data: crossRefMap } = useTanQuery<Record<number, { book: string; chapter: number; verseStart: number; verseEnd?: number }[]>>({
    queryKey: ['/api/cross-references', selectedBookId, selectedChapter],
    queryFn: async () => {
      const res = await fetch(`/api/cross-references/${selectedBookId}/${selectedChapter}`);
      const data = await res.json();
      const key = `crossref-gen-${selectedBookId}-${selectedChapter}`;
      if (Object.keys(data).length < 3 && !sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, "1");
        fetch(`/api/cross-references/${selectedBookId}/${selectedChapter}/generate-all`, { method: "POST" })
          .then(() => {
            setTimeout(() => {
              queryClient.invalidateQueries({ queryKey: ['/api/cross-references', selectedBookId, selectedChapter] });
            }, 10000);
            setTimeout(() => {
              queryClient.invalidateQueries({ queryKey: ['/api/cross-references', selectedBookId, selectedChapter] });
            }, 25000);
          })
          .catch(() => {});
      }
      return data;
    },
    enabled: !!selectedBookId && !!selectedChapter,
    staleTime: 5 * 60 * 1000,
  });
  const [annotationMenu, setAnnotationMenu] = useState<{ verse: number; x: number; y: number } | null>(null);
  const [selectionStart, setSelectionStart] = useState<number | null>(null);
  const [selectionEnd, setSelectionEnd] = useState<number | null>(null);
  const [shareSelectionImageOpen, setShareSelectionImageOpen] = useState(false);

  const selectedRange = useMemo(() => {
    if (selectionStart === null || selectionEnd === null) return null;
    const min = Math.min(selectionStart, selectionEnd);
    const max = Math.max(selectionStart, selectionEnd);
    return { start: min, end: max };
  }, [selectionStart, selectionEnd]);

  const isVerseSelected = useCallback((verseNum: number) => {
    if (!selectedRange) return false;
    return verseNum >= selectedRange.start && verseNum <= selectedRange.end;
  }, [selectedRange]);


  const clearSelection = useCallback(() => {
    setSelectionStart(null);
    setSelectionEnd(null);
    setShareSelectionImageOpen(false);
  }, []);

  const handleVerseSelect = useCallback((verseNum: number) => {
    if (selectionStart === null) {
      setSelectionStart(verseNum);
      setSelectionEnd(verseNum);
    } else if (selectionStart === verseNum && selectionEnd === verseNum) {
      clearSelection();
    } else {
      setSelectionEnd(verseNum);
    }
  }, [selectionStart, selectionEnd, clearSelection]);

  useEffect(() => {
    clearSelection();
    setActiveStrongsPhrase(null);
  }, [selectedBookId, selectedChapter]);

  const { user } = useAuth();
  const { toast } = useToast();

  const { data: nameReplacementsData } = useTanQuery<NameReplacement[]>({
    queryKey: ['/api/name-replacements'],
  });

  const applyNameReplacements = useCallback((text: string): string => {
    if (!nameReplacementsData || nameReplacementsData.length === 0) return text;
    let result = text;
    for (const { oldName, newName } of nameReplacementsData) {
      if (result.includes(oldName)) {
        result = result.split(oldName).join(newName);
      }
    }
    return result;
  }, [nameReplacementsData]);

  const { data: pronunciationsData } = useTanQuery<NamePronunciation[]>({
    queryKey: ['/api/name-pronunciations'],
  });

  const pronunciationMap = useMemo(() => {
    const map = new Map<string, string>();
    if (pronunciationsData) {
      for (const p of pronunciationsData) {
        map.set(p.name.toLowerCase(), p.pronunciation);
      }
    }
    return map;
  }, [pronunciationsData]);

  const setPronunciationMutation = useMutation({
    mutationFn: async ({ name, pronunciation }: { name: string; pronunciation: string }) => {
      await apiRequest("POST", "/api/name-pronunciations", { name, pronunciation });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/name-pronunciations'] });
      toast({ title: t.strongs.pronunciationSaved });
    },
  });

  const deletePronunciationMutation = useMutation({
    mutationFn: async (name: string) => {
      await apiRequest("DELETE", `/api/name-pronunciations/${encodeURIComponent(name)}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/name-pronunciations'] });
      toast({ title: t.strongs.pronunciationRemoved });
    },
  });

  const [editingBookName, setEditingBookName] = useState<string | null>(null);
  const bookNameMutation = useMutation({
    mutationFn: async ({ bookId, name }: { bookId: number; name: string }) => {
      await apiRequest("PATCH", `/api/books/${bookId}`, { name });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/books"] });
      setEditingBookName(null);
      toast({ title: "Book name updated" });
    },
    onError: () => {
      toast({ title: "Failed to update book name", variant: "destructive" });
    },
  });

  const [editingVerseId, setEditingVerseId] = useState<number | null>(null);
  const multiTapRef = useRef<{ word: string; verseId: number; count: number; time: number } | null>(null);
  const singleTapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const DOUBLE_TAP_DELAY = 400;
  const [pronunciationWord, setPronunciationWord] = useState<string | null>(null);

  const [pendingReplacements, setPendingReplacements] = useState<{
    replacements: { find: string; replace: string }[];
    validations: {
      find: string;
      replace: string;
      affectedVerses: number;
      strongsEntries: { strongsNumber: string; originalWord: string; definition: string; gloss: string | null; pronunciation: string | null }[];
      pronunciation: string;
    }[];
  } | null>(null);
  const [validationLoading, setValidationLoading] = useState(false);

  const detectWordReplacements = useCallback((oldText: string, newText: string): { find: string; replace: string }[] => {
    const namePattern = /[\w''-]+\s*\([\w''-]+\)/g;
    const extractNames = (text: string) => {
      const names: { text: string; index: number }[] = [];
      let m;
      const p = new RegExp(namePattern.source, 'g');
      while ((m = p.exec(text)) !== null) {
        names.push({ text: m[0], index: m.index });
      }
      return names;
    };
    const oldNames = extractNames(oldText);
    const newNames = extractNames(newText);
    const replacements: Map<string, string> = new Map();
    if (oldNames.length === newNames.length) {
      for (let i = 0; i < oldNames.length; i++) {
        if (oldNames[i].text !== newNames[i].text) {
          replacements.set(oldNames[i].text, newNames[i].text);
        }
      }
    }
    const coveredRanges = oldNames.map(n => [n.index, n.index + n.text.length] as [number, number]);
    const isInCoveredRange = (pos: number) => coveredRanges.some(([s, e]) => pos >= s && pos < e);
    const oldWords = oldText.split(/\s+/);
    const newWords = newText.split(/\s+/);
    if (oldWords.length === newWords.length) {
      let pos = 0;
      for (let i = 0; i < oldWords.length; i++) {
        const wordPos = oldText.indexOf(oldWords[i], pos);
        pos = wordPos + oldWords[i].length;
        if (oldWords[i] !== newWords[i] && !isInCoveredRange(wordPos)) {
          const ow = oldWords[i].replace(/^[^a-zA-Z'(]+|[^a-zA-Z')]+$/g, "");
          const nw = newWords[i].replace(/^[^a-zA-Z'(]+|[^a-zA-Z')]+$/g, "");
          if (ow.length > 1 && nw.length > 1) {
            replacements.set(ow, nw);
          }
        }
      }
    }
    return Array.from(replacements.entries()).map(([find, replace]) => ({ find, replace }));
  }, []);

  const validateAndPrepareReplacements = useCallback(async (replacements: { find: string; replace: string }[]) => {
    setValidationLoading(true);
    try {
      const validations = [];
      for (const r of replacements) {
        try {
          const res = await apiRequest("POST", "/api/admin/validate-name-change", { oldName: r.find, newName: r.replace });
          const data = await res.json();
          validations.push({ ...data, find: r.find, replace: r.replace, pronunciation: "" });
        } catch {
          validations.push({ find: r.find, replace: r.replace, affectedVerses: 0, strongsEntries: [], pronunciation: "" });
        }
      }
      setPendingReplacements({ replacements, validations });
    } catch {
      toast({ title: "Failed to validate name changes", variant: "destructive" });
    } finally {
      setValidationLoading(false);
    }
  }, [toast]);

  const confirmGlobalReplacements = useCallback(async () => {
    if (!pendingReplacements) return;
    let totalCount = 0;
    let failures = 0;
    for (let i = 0; i < pendingReplacements.replacements.length; i++) {
      const r = pendingReplacements.replacements[i];
      const v = pendingReplacements.validations[i];
      try {
        const res = await apiRequest("POST", "/api/admin/replace-all-verses", {
          ...r,
          pronunciation: v?.pronunciation || "",
        });
        const data = await res.json();
        totalCount += data.count;
      } catch {
        failures++;
      }
    }
    if (totalCount > 0) {
      queryClient.invalidateQueries({ queryKey: ['chapter'] });
      queryClient.invalidateQueries({ queryKey: ['/api/name-pronunciations'] });
      toast({ title: `Applied change to ${totalCount} more verse${totalCount === 1 ? "" : "s"} globally` });
    }
    if (failures > 0) {
      toast({ title: `${failures} replacement${failures === 1 ? "" : "s"} failed to apply globally`, variant: "destructive" });
    }
    setPendingReplacements(null);
  }, [pendingReplacements, toast]);

  const verseEditMutation = useMutation({
    mutationFn: async ({ id, text, originalText }: { id: number; text: string; originalText: string }) => {
      const res = await apiRequest("PUT", `/api/verses/${id}`, { text });
      return { result: await res.json(), originalText };
    },
    onSuccess: ({ originalText }, { text }) => {
      queryClient.invalidateQueries({ queryKey: ['chapter', selectedBookId, selectedChapter] });
      setEditingVerseId(null);
      toast({ title: "Verse updated" });
      const replacements = detectWordReplacements(originalText, text);
      if (replacements.length > 0) {
        validateAndPrepareReplacements(replacements);
      }
    },
    onError: (err: any) => {
      toast({ title: err.message || "Failed to update verse", variant: "destructive" });
    },
  });

  const { data: bookmarkCheck } = useTanQuery<{ bookmarked: boolean }>({
    queryKey: ["/api/bookmarks/check", selectedBookId, selectedChapter],
    queryFn: async () => {
      if (!selectedBookId || !user) return { bookmarked: false };
      const res = await fetch(`/api/bookmarks/check?bookId=${selectedBookId}&chapter=${selectedChapter}`, { credentials: "include" });
      if (!res.ok) return { bookmarked: false };
      return res.json();
    },
    enabled: !!selectedBookId && !!user,
  });

  const isCurrentChapterBookmarked = bookmarkCheck?.bookmarked ?? false;

  const toggleBookmark = useMutation({
    mutationFn: async () => {
      if (isCurrentChapterBookmarked) {
        const allBms = await fetch("/api/bookmarks", { credentials: "include" }).then(r => r.json());
        const match = allBms.find((b: any) => b.bookId === selectedBookId && b.chapter === selectedChapter && !b.verse);
        if (match) await apiRequest("DELETE", `/api/bookmarks/${match.id}`);
      } else {
        await apiRequest("POST", "/api/bookmarks", {
          bookId: selectedBookId,
          chapter: selectedChapter,
          label: selectedChapter === 0 ? `${displayBookName(selectedBook?.name ?? "")} Introduction` : `${displayBookName(selectedBook?.name ?? "")} ${selectedChapter}`,
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bookmarks/check", selectedBookId, selectedChapter] });
      queryClient.invalidateQueries({ queryKey: ["/api/bookmarks"] });
      toast({ title: isCurrentChapterBookmarked ? "Bookmark removed" : "Chapter bookmarked" });
    },
  });

  const highlightMap = new Map<number, Highlight>();
  chapterHighlights?.forEach(h => highlightMap.set(h.verse, h));
  const noteMap = new Map<number, Note>();
  chapterNotes?.forEach(n => noteMap.set(n.verse, n));

  const handleNextChapterRef = useRef<() => void>(() => {});
  const handlePrevChapterRef = useRef<() => void>(() => {});

  const selectedBook = books?.find((b) => b.id === selectedBookId);
  const chapterCount = selectedBook?.chapterCount ?? 50;

  const getSelectedText = useCallback(() => {
    if (!selectedRange || !verses) return { text: "", ref: "" };
    const bookName = displayBookName(selectedBook?.name ?? "");
    const selectedVerses = verses.filter(v => v.verse >= selectedRange.start && v.verse <= selectedRange.end);
    const text = selectedVerses.map(v => `${v.verse} ${v.text}`).join("\n");
    const ref = selectedRange.start === selectedRange.end
      ? `${bookName} ${selectedChapter}:${selectedRange.start}`
      : `${bookName} ${selectedChapter}:${selectedRange.start}-${selectedRange.end}`;
    return { text, ref };
  }, [selectedRange, verses, selectedBook, selectedChapter, displayBookName]);

  const isLexicon = version === "lexicon";
  const supportsContextualStrongs = version === "isb" || version === "kjv" || isLexicon;
  const [lexiconDisplayMode, setLexiconDisplayMode] = useState<LexiconDisplayMode>("english");
  const customSacredNamesKey = sacredNameStyle === "custom"
    ? JSON.stringify(customSacredNames)
    : "";
  const {
    data: lexiconData,
    isLoading: chapterStrongsLoading,
    isError: chapterStrongsError,
    refetch: retryChapterStrongs,
  } = useTanQuery<ChapterStrongsResponse>({
    queryKey: [
      "/api/strongs/chapter",
      selectedBookId,
      selectedChapter,
      version,
      sacredNameStyle,
      customSacredNamesKey,
    ],
    queryFn: async () => {
      if (!selectedBookId) return { source: null, verses: {} };
      const params = new URLSearchParams({
        bookId: String(selectedBookId),
        chapter: String(selectedChapter),
        version,
      });
      if (sacredNameStyle !== "yahawah") {
        params.set("nameStyle", sacredNameStyle);
      }
      if (sacredNameStyle === "custom") {
        if (customSacredNames.god) params.set("cGod", customSacredNames.god);
        if (customSacredNames.messiah) params.set("cMessiah", customSacredNames.messiah);
        if (customSacredNames.elohim) params.set("cElohim", customSacredNames.elohim);
        if (customSacredNames.israel) params.set("cIsrael", customSacredNames.israel);
      }
      const res = await fetch(`/api/strongs/chapter?${params}`);
      if (!res.ok) throw new Error("Failed to load chapter concordance");
      return res.json();
    },
    enabled: supportsContextualStrongs && !!selectedBookId,
    staleTime: 1000 * 60 * 10,
  });

  const popupNumbers = resolveTappedStrongsNumbers(lexiconData, popupVerseRef, popupStrongsNumbers);
  const clickedNumbers = resolveTappedStrongsNumbers(lexiconData, clickedWordLocation, clickedStrongsNumbers);
  const retryConcordance = () => {
    void retryChapterStrongs();
    void queryClient.invalidateQueries({ queryKey: ["/api/strongs/contextual"] });
  };

  useEffect(() => {
    setPopupWord(null);
    setPopupVerseRef(null);
    setPopupStrongsNumbers(undefined);
    setPanelOpen(false);
    setClickedWordLocation(null);
    setClickedStrongsNumbers(undefined);
    setActiveStrongsPhrase(null);
  }, [selectedBookId, selectedChapter, version, sacredNameStyle, customSacredNamesKey]);

  const getPhraseForWord = useCallback(
    (verseNum: number, wordIndex: number, verseText: string): ActiveStrongsPhrase | null => {
      const phrase = resolveStrongsPhrase(
        lexiconData?.verses[verseNum],
        wordIndex,
        splitVerseWords(verseText),
      );
      return phrase ? { ...phrase, verseNum } : null;
    },
    [lexiconData],
  );

  useEffect(() => {
    if (!popupWord && !panelOpen) {
      setActiveStrongsPhrase(null);
    }
  }, [popupWord, panelOpen]);

  const tts = useTTS(verses, {
    onChapterComplete: () => handleNextChapterRef.current(),
    onNextTrack: () => handleNextChapterRef.current(),
    onPrevTrack: () => handlePrevChapterRef.current(),
    bookName: spokenBookName(selectedBook?.name ?? ""),
    chapter: selectedChapter,
    isSpanish,
  });

  useEffect(() => {
    if (tts.currentVerseIndex >= 0) {
      const el = verseRefs.current.get(tts.currentVerseIndex);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  }, [tts.currentVerseIndex]);

  useEffect(() => {
    if (scrollToVerse !== null && verses && verses.length > 0) {
      const idx = verses.findIndex(v => v.verse === scrollToVerse);
      if (idx >= 0) {
        setTimeout(() => {
          const el = verseRefs.current.get(idx);
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "center" });
            el.classList.add("ring-2", "ring-primary", "ring-offset-2", "ring-offset-background");
            setTimeout(() => {
              el.classList.remove("ring-2", "ring-primary", "ring-offset-2", "ring-offset-background");
            }, 3000);
          }
        }, 200);
      }
      setScrollToVerse(null);
    }
  }, [scrollToVerse, verses]);

  useEffect(() => {
    if (highlightStrongsWord && verses && verses.length > 0 && scrollToVerse === null) {
      const timer = setTimeout(() => setHighlightStrongsWord(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [highlightStrongsWord, verses, scrollToVerse]);

  const handleVerseNavigate = useCallback((bookId: number, chapter: number, verse: number, highlightHint?: string) => {
    setSelectedBookId(bookId);
    setSelectedChapter(chapter);
    setScrollToVerse(verse);
    setPanelOpen(false);
    setPopupWord(null);
    setActiveStrongsPhrase(null);
    setAnnotationMenu(null);
    const wordToHighlight = highlightHint || clickedWord;
    if (wordToHighlight) {
      setHighlightStrongsWord(wordToHighlight);
    }
  }, [clickedWord]);

  const chapters = [0, ...Array.from({ length: chapterCount }, (_, i) => i + 1)];

  const handleWordTap = useCallback(
    (
      word: string,
      x: number,
      y: number,
      vRef?: VerseRef,
      strongsNumbers?: string[],
      phrase?: ActiveStrongsPhrase | null,
    ) => {
      setPopupWord(word);
      setPopupStrongsNumbers(strongsNumbers);
      setPopupPos({ x, y });
      setPopupVerseRef(vRef ?? null);
      setActiveStrongsPhrase(phrase || null);
      setPanelOpen(false);
    },
    []
  );

  const handleMultiTap = useCallback((word: string, verseId: number): "single" | "double" | "triple" => {
    const now = Date.now();
    if (singleTapTimerRef.current) {
      clearTimeout(singleTapTimerRef.current);
      singleTapTimerRef.current = null;
    }
    if (multiTapRef.current && multiTapRef.current.word === word && multiTapRef.current.verseId === verseId && now - multiTapRef.current.time < DOUBLE_TAP_DELAY) {
      const newCount = multiTapRef.current.count + 1;
      if (newCount >= 3) {
        multiTapRef.current = null;
        setPronunciationWord(word);
        setPopupWord(null);
        setAnnotationMenu(null);
        return "triple";
      }
      multiTapRef.current = { word, verseId, count: newCount, time: now };
      if (newCount === 2 && user?.isAdmin) {
        setEditingVerseId(verseId);
        setPopupWord(null);
        setAnnotationMenu(null);
        return "double";
      }
      return "double";
    } else {
      multiTapRef.current = { word, verseId, count: 1, time: now };
      return "single";
    }
  }, [user?.isAdmin]);

  const handleWordLongPress = useCallback((
    word: string,
    strongsNumbers?: string[],
    phrase?: ActiveStrongsPhrase | null,
    location?: StrongsWordLocation,
  ) => {
    setPopupWord(null);
    setClickedWord(word);
    setClickedStrongsNumbers(strongsNumbers);
    setClickedWordLocation(location ?? null);
    setActiveStrongsPhrase(phrase || null);
    setPanelOpen(true);
  }, []);

  const ttsStopRef = useRef(tts.stop);
  ttsStopRef.current = tts.stop;

  const handleNextChapter = useCallback(() => {
    if (selectedChapter < chapterCount) {
      setSelectedChapter((prev) => prev + 1);
    } else {
      const currentIdx = books?.findIndex((b) => b.id === selectedBookId) ?? -1;
      if (books && currentIdx >= 0 && currentIdx < books.length - 1) {
        setSelectedBookId(books[currentIdx + 1].id);
        setSelectedChapter(0);
      } else {
        ttsStopRef.current();
      }
    }
  }, [selectedChapter, chapterCount, books, selectedBookId]);

  handleNextChapterRef.current = handleNextChapter;

  const handlePrevChapter = useCallback(() => {
    if (selectedChapter > 0) {
      setSelectedChapter((prev) => prev - 1);
    } else {
      const currentIdx = books?.findIndex((b) => b.id === selectedBookId) ?? -1;
      if (books && currentIdx > 0) {
        const prevBook = books[currentIdx - 1];
        setSelectedBookId(prevBook.id);
        setSelectedChapter(prevBook.chapterCount);
      }
    }
  }, [selectedChapter, books, selectedBookId]);

  handlePrevChapterRef.current = handlePrevChapter;

  const [swipeDirection, setSwipeDirection] = useState<"left" | "right" | null>(null);

  const swipeHandlers = useSwipe({
    onSwipeLeft: () => {
      const canGoNext =
        selectedChapter < chapterCount ||
        (books?.findIndex((b) => b.id === selectedBookId) ?? -1) < (books?.length ?? 0) - 1;
      if (!canGoNext) return;
      setSwipeDirection("left");
      setTimeout(() => {
        handleNextChapter();
        setSwipeDirection(null);
      }, 200);
    },
    onSwipeRight: () => {
      const canGoPrev =
        selectedChapter > 0 ||
        (books?.findIndex((b) => b.id === selectedBookId) ?? -1) > 0;
      if (!canGoPrev) return;
      setSwipeDirection("right");
      setTimeout(() => {
        handlePrevChapter();
        setSwipeDirection(null);
      }, 200);
    },
  });

  const otBooks = books?.filter((b) => b.testament === "OT") ?? [];
  const ntBooks = books?.filter((b) => b.testament === "NT") ?? [];
  const apocryphaBooks = books?.filter((b) => b.testament === "Apocrypha") ?? [];

  return (
    <>
      <div className="flex flex-col h-full bg-background relative">
        {/* Top Navigation Bar */}
        <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border/50 py-3 px-4 sm:px-8 flex flex-wrap items-center justify-between gap-2 shadow-sm">
          <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0 flex-wrap">
            {booksLoading ? (
              <Skeleton className="h-10 w-[180px] rounded-md" />
            ) : (
              <Select
                value={selectedBookId?.toString()}
                onValueChange={(v) => {
                  setSelectedBookId(Number(v));
                  setSelectedChapter(1);
                }}
              >
                <SelectTrigger data-testid="select-book" className="min-w-[120px] max-w-[220px] flex-1 font-sans font-medium bg-card border-border hover:border-primary/50 transition-colors">
                  <SelectValue placeholder="Select Book" />
                </SelectTrigger>
                <SelectContent className="max-h-[400px]">
                  {otBooks.length > 0 && (
                    <SelectGroup>
                      <SelectLabel className="font-sans text-xs uppercase tracking-wider text-muted-foreground">
                        Old Testament
                      </SelectLabel>
                      {otBooks.map((book) => (
                        <SelectItem key={book.id} value={book.id.toString()} className="font-sans">
                          {displayBookName(book.name)}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  )}
                  {apocryphaBooks.length > 0 && (
                    <SelectGroup>
                      <SelectLabel className="font-sans text-xs uppercase tracking-wider text-muted-foreground">
                        Apocrypha / Deuterocanon
                      </SelectLabel>
                      {apocryphaBooks.map((book) => (
                        <SelectItem key={book.id} value={book.id.toString()} className="font-sans">
                          {displayBookName(book.name)}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  )}
                  {ntBooks.length > 0 && (
                    <SelectGroup>
                      <SelectLabel className="font-sans text-xs uppercase tracking-wider text-muted-foreground">
                        New Testament
                      </SelectLabel>
                      {ntBooks.map((book) => (
                        <SelectItem key={book.id} value={book.id.toString()} className="font-sans">
                          {displayBookName(book.name)}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  )}
                </SelectContent>
              </Select>
            )}

            <Select
              value={selectedChapter.toString()}
              onValueChange={(v) => setSelectedChapter(Number(v))}
            >
              <SelectTrigger data-testid="select-chapter" className="min-w-[70px] w-auto font-sans font-medium bg-card border-border hover:border-primary/50 transition-colors">
                <SelectValue placeholder={t.read.chapter} />
              </SelectTrigger>
              <SelectContent className="max-h-[300px]">
                {chapters.map((ch) => (
                  <SelectItem key={ch} value={ch.toString()} className="font-sans">
                    {ch === 0 ? (isSpanish ? "Introducción" : "Introduction") : `${t.read.chapter} ${ch}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value=""
              onValueChange={(v) => {
                const vNum = Number(v);
                if (vNum > 0) setScrollToVerse(vNum);
              }}
            >
              <SelectTrigger data-testid="select-verse" className="min-w-[60px] w-auto font-sans font-medium bg-card border-border hover:border-primary/50 transition-colors">
                <SelectValue placeholder={t.read.verse} />
              </SelectTrigger>
              <SelectContent className="max-h-[300px]">
                {verses && verses.length > 0 ? (
                  verses.map((v) => (
                    <SelectItem key={v.verse} value={v.verse.toString()} className="font-sans">
                      {t.read.verse} {v.verse}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="0" disabled className="font-sans text-muted-foreground">
                    Loading...
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {user && (
              <Button
                data-testid="button-bookmark-chapter"
                variant="ghost"
                size="icon"
                onClick={() => toggleBookmark.mutate()}
                disabled={toggleBookmark.isPending}
                className={isCurrentChapterBookmarked ? "text-primary" : "text-muted-foreground hover:text-foreground"}
                title={isCurrentChapterBookmarked ? "Remove bookmark" : "Bookmark this chapter"}
              >
                {isCurrentChapterBookmarked ? (
                  <BookmarkCheck className="h-5 w-5" />
                ) : (
                  <Bookmark className="h-5 w-5" />
                )}
              </Button>
            )}
            <Button
              data-testid="button-audio-toggle"
              variant={tts.isPlaying ? "default" : "ghost"}
              size="icon"
              onClick={() => setShowTTSControls(v => !v)}
              className={tts.isPlaying ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}
              title="Audio read-along"
            >
              <Volume2 className="h-5 w-5" />
            </Button>
            <Button
              data-testid="button-prev-chapter"
              variant="ghost"
              size="icon"
              onClick={handlePrevChapter}
              disabled={
                selectedChapter <= 0 &&
                books?.findIndex((b) => b.id === selectedBookId) === 0
              }
              className="text-muted-foreground hover:text-foreground"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <Button
              data-testid="button-next-chapter"
              variant="ghost"
              size="icon"
              onClick={handleNextChapter}
              disabled={
                selectedChapter >= chapterCount &&
                books?.findIndex((b) => b.id === selectedBookId) ===
                  (books?.length ?? 0) - 1
              }
              className="text-muted-foreground hover:text-foreground"
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Verse Jump Bar */}
        <div ref={verseJumpBarRef} className="bg-background/60 backdrop-blur-sm border-b border-border/30 px-4 sm:px-8 py-1.5">
          <div className="relative max-w-sm">
            <SearchIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none z-10" />
            <input
              ref={verseJumpRef}
              data-testid="input-verse-jump"
              type="text"
              value={verseJumpInput}
              onChange={(e) => setVerseJumpInput(e.target.value)}
              onFocus={() => setVerseJumpFocused(true)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleVerseJump();
                if (e.key === "Escape") { setVerseJumpFocused(false); verseJumpRef.current?.blur(); }
              }}
              placeholder={t.read.goToVerse}
              className="w-full h-8 pl-8 pr-14 text-sm font-sans rounded-md border border-border/50 bg-card/80 text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-primary/50 focus:border-primary/50 transition-colors"
            />
            {verseJumpInput && (
              <button
                data-testid="button-verse-jump-go"
                onClick={() => handleVerseJump()}
                className="absolute right-1 top-1/2 -translate-y-1/2 px-2 py-0.5 text-xs font-sans font-medium rounded bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                {t.read.go}
              </button>
            )}
            {verseJumpFocused && !verseJumpInput && verseJumpHistory.length > 0 && (
              <div
                data-testid="verse-jump-history-dropdown"
                className="absolute top-full left-0 right-0 mt-1 bg-card border border-border/60 rounded-lg shadow-lg z-50 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150"
              >
                <div className="flex items-center justify-between px-3 py-1.5 border-b border-border/30">
                  <span className="text-[10px] font-sans font-semibold uppercase tracking-wider text-muted-foreground">Recent</span>
                  <button
                    data-testid="button-clear-verse-history"
                    onClick={clearVerseJumpHistory}
                    className="text-[10px] font-sans text-muted-foreground hover:text-destructive transition-colors"
                  >
                    Clear All
                  </button>
                </div>
                <div className="max-h-48 overflow-y-auto">
                  {verseJumpHistory.map((term) => (
                    <div
                      key={term}
                      className="group/vh flex items-center justify-between px-3 py-1.5 hover:bg-accent/50 cursor-pointer transition-colors"
                      data-testid={`verse-history-item-${term.replace(/\s+/g, "-").toLowerCase()}`}
                    >
                      <button
                        data-testid={`button-verse-history-${term.replace(/\s+/g, "-").toLowerCase()}`}
                        onClick={() => handleVerseJump(term)}
                        className="flex-1 text-left text-sm font-sans text-foreground truncate"
                      >
                        {term}
                      </button>
                      <button
                        data-testid={`button-remove-verse-history-${term.replace(/\s+/g, "-").toLowerCase()}`}
                        onClick={(e) => { e.stopPropagation(); removeVerseJumpHistory(term); }}
                        className="p-0.5 rounded text-muted-foreground/40 hover:text-destructive opacity-0 group-hover/vh:opacity-100 transition-all ml-2 shrink-0"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Audio Controls Bar */}
        {showTTSControls && (
          <div className="bg-card/90 backdrop-blur-sm border-b border-border/50 px-4 sm:px-8 py-2.5 flex flex-wrap items-center gap-3 animate-in slide-in-from-top-2 duration-200">
            <div className="flex items-center gap-1.5">
              <Button
                data-testid="button-play-pause"
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={tts.togglePlayPause}
              >
                {tts.isPlaying && !tts.isPaused ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
              </Button>
              {tts.isPlaying && (
                <Button
                  data-testid="button-stop"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={tts.stop}
                >
                  <Square className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <label className="text-[10px] font-sans uppercase tracking-wider text-muted-foreground whitespace-nowrap">Voice</label>
              <select
                data-testid="select-voice"
                className="text-xs font-sans bg-background border border-border/60 rounded-md px-2 py-1 text-foreground"
                value={tts.voice}
                onChange={(e) => tts.setVoice(e.target.value as any)}
              >
                <option value="onyx">Onyx (Deep)</option>
                <option value="echo">Echo (Warm)</option>
                <option value="fable">Fable (Narrative)</option>
                <option value="alloy">Alloy (Balanced)</option>
                <option value="nova">Nova (Bright)</option>
                <option value="shimmer">Shimmer (Soft)</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <label className="text-[10px] font-sans uppercase tracking-wider text-muted-foreground whitespace-nowrap">Speed</label>
              <select
                data-testid="select-speed"
                className="text-xs font-sans bg-background border border-border/60 rounded-md px-2 py-1 text-foreground"
                value={tts.rate}
                onChange={(e) => tts.setRate(Number(e.target.value))}
              >
                <option value={0.5}>0.5x</option>
                <option value={0.75}>0.75x</option>
                <option value={1}>1x</option>
                <option value={1.25}>1.25x</option>
                <option value={1.5}>1.5x</option>
                <option value={2}>2x</option>
              </select>
            </div>
          </div>
        )}

        {/* Reading Area */}
        <div
          className="flex-1 overflow-y-auto"
          {...swipeHandlers}
        >
          <article
            className={`reading-container transition-all duration-200 ${
              swipeDirection === "left"
                ? "opacity-0 -translate-x-8"
                : swipeDirection === "right"
                ? "opacity-0 translate-x-8"
                : ""
            }`}
          >
            {versesLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-10 w-1/3 mb-8" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-[90%]" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-[85%]" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-[95%]" />
              </div>
            ) : !verses || verses.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <p className="text-xl font-serif text-muted-foreground">
                  {version === "gnt" && selectedBook?.testament === "Apocrypha"
                    ? "This book is not available in the Good News Translation. Switch to ISB to read it."
                    : "This chapter appears to be empty or does not exist."}
                </p>
              </div>
            ) : (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
                <div className="flex items-center gap-2 mb-2">
                  {editingBookName !== null ? (
                    <form
                      className="flex items-center gap-2 flex-1"
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (editingBookName.trim() && selectedBookId) {
                          bookNameMutation.mutate({ bookId: selectedBookId, name: editingBookName.trim() });
                        }
                      }}
                    >
                      <Input
                        data-testid="input-book-name"
                        value={editingBookName}
                        onChange={(e) => setEditingBookName(e.target.value)}
                        className="font-sans text-2xl sm:text-3xl font-bold text-primary h-auto py-1 px-2 flex-1"
                        autoFocus
                      />
                      <Button
                        type="submit"
                        size="sm"
                        disabled={bookNameMutation.isPending || !editingBookName.trim()}
                        data-testid="button-save-book-name"
                      >
                        {bookNameMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => setEditingBookName(null)}
                        data-testid="button-cancel-book-name"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </form>
                  ) : (
                    <>
                      <h1 className="font-sans text-3xl sm:text-4xl font-bold text-primary tracking-tight" data-testid="text-chapter-title">
                        {displayBookName(selectedBook?.name ?? "")} {isIntroChapter ? (isSpanish ? "— Introducción" : "— Introduction") : selectedChapter}
                      </h1>
                      {user?.isAdmin && (
                        <button
                          onClick={() => setEditingBookName(selectedBook?.name ?? "")}
                          className="text-muted-foreground/40 hover:text-primary transition-colors p-1"
                          title="Edit book name"
                          data-testid="button-edit-book-name"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                      )}
                    </>
                  )}
                </div>

                {selectedBook && (
                  <div className="mb-6 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {version === "lexicon" ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-sans font-semibold uppercase tracking-widest px-2 py-0.5 rounded-full border border-purple-500/40 text-purple-700 dark:text-purple-400 bg-purple-50/60 dark:bg-purple-950/20" data-testid="badge-lexicon">
                          {selectedBook?.testament === "OT" ? "Hebrew Interlinear" : "Greek Interlinear"}
                        </span>
                      ) : version === "gnt" ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-sans font-semibold uppercase tracking-widest px-2 py-0.5 rounded-full border border-emerald-500/40 text-emerald-700 dark:text-emerald-400 bg-emerald-50/60 dark:bg-emerald-950/20">
                          {t.read.goodNewsTranslation}
                        </span>
                      ) : (
                        <>
                          {selectedBook.testament === "OT" && (
                            <>
                              <span className="inline-flex items-center gap-1 text-[11px] font-sans font-semibold uppercase tracking-widest px-2 py-0.5 rounded-full border border-amber-500/40 text-amber-700 dark:text-amber-400 bg-amber-50/60 dark:bg-amber-950/20">
                                {t.sidebar.masoretic}
                              </span>
                              <span className="inline-flex items-center gap-1 text-[11px] font-sans font-semibold uppercase tracking-widest px-2 py-0.5 rounded-full border border-amber-400/30 text-amber-600/80 dark:text-amber-500/80 bg-amber-50/40 dark:bg-amber-950/10">
                                {t.sidebar.confirmedDSS}
                              </span>
                            </>
                          )}
                          {selectedBook.testament === "NT" && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-sans font-semibold uppercase tracking-widest px-2 py-0.5 rounded-full border border-blue-500/40 text-blue-700 dark:text-blue-400 bg-blue-50/60 dark:bg-blue-950/20">
                              {t.sidebar.textusReceptus}
                            </span>
                          )}
                          {selectedBook.testament === "Apocrypha" && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-sans font-semibold uppercase tracking-widest px-2 py-0.5 rounded-full border border-violet-500/40 text-violet-700 dark:text-violet-400 bg-violet-50/60 dark:bg-violet-950/20">
                              {t.sidebar.septuagint}
                            </span>
                          )}
                        </>
                      )}
                    </div>
                    <p className="text-xs font-sans text-muted-foreground italic">
                      {version === "isb" || version === "isb-es" || version === "lexicon" || version === "ts2009" ? (
                        <>
                          {selectedBook.testament === "OT" && t.read.tapHebrewAramaic}
                          {selectedBook.testament === "Apocrypha" && t.read.tapGreek}
                          {selectedBook.testament === "NT" && t.read.tapGreek}
                          {" · " + t.read.tapVerseNumber}
                        </>
                      ) : (
                        t.read.tapVerseNumber
                      )}
                    </p>
                  </div>
                )}

                {isIntroChapter ? (
                  <div className="py-6 space-y-6" data-testid="book-introduction">
                    {introLoading ? (
                      <div className="space-y-4 animate-pulse">
                        <div className="h-4 bg-muted rounded w-3/4" />
                        <div className="h-4 bg-muted rounded w-full" />
                        <div className="h-4 bg-muted rounded w-5/6" />
                        <div className="h-4 bg-muted rounded w-2/3" />
                      </div>
                    ) : editingIntro !== null ? (
                      <div className="space-y-3">
                        <textarea
                          data-testid="textarea-edit-intro"
                          className="w-full min-h-[200px] p-4 text-sm font-serif leading-relaxed rounded-lg border border-amber-300/40 dark:border-amber-700/30 bg-amber-50/30 dark:bg-amber-950/15 text-foreground resize-y focus:outline-none focus:ring-2 focus:ring-primary/40"
                          value={editingIntro}
                          onChange={(e) => setEditingIntro(e.target.value)}
                        />
                        <div className="flex gap-2 justify-end">
                          <Button
                            data-testid="button-cancel-intro"
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditingIntro(null)}
                          >
                            {isSpanish ? "Cancelar" : "Cancel"}
                          </Button>
                          <Button
                            data-testid="button-save-intro"
                            size="sm"
                            disabled={introMutation.isPending || !editingIntro.trim()}
                            onClick={() => {
                              if (editingIntro.trim() && selectedBookId) {
                                introMutation.mutate({ bookId: selectedBookId, introduction: editingIntro.trim() });
                              }
                            }}
                          >
                            {introMutation.isPending ? (isSpanish ? "Guardando..." : "Saving...") : (isSpanish ? "Guardar" : "Save")}
                          </Button>
                        </div>
                      </div>
                    ) : bookIntroduction?.introduction ? (
                      <div className="space-y-4">
                        <div className="relative p-5 rounded-lg border border-amber-300/40 dark:border-amber-700/30 bg-amber-50/30 dark:bg-amber-950/15">
                          {user?.isAdmin && (
                            <button
                              data-testid="button-edit-intro"
                              onClick={() => setEditingIntro(bookIntroduction.introduction)}
                              className="absolute top-3 right-3 text-muted-foreground/40 hover:text-primary transition-colors p-1"
                              title="Edit introduction"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                          )}
                          <p className="text-base leading-[1.9] text-foreground/85 font-serif" style={{ textAlign: "justify", textIndent: "1.5em" }}>
                            {(version === "isb" || version === "isb-es")
                              ? applyIntroSacredNames(bookIntroduction.introduction)
                              : bookIntroduction.introduction}
                          </p>
                        </div>
                        <p className="text-[10px] font-sans text-muted-foreground text-center">
                          {isSpanish ? "Adaptado de los argumentos de la Biblia King James (Sociedad Bíblica Americana)" : "Adapted from the King James Bible arguments (American Bible Society)"}
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <p className="text-sm text-muted-foreground italic text-center py-8">
                          {isSpanish ? "No hay introducción disponible para este libro." : "No introduction available for this book."}
                        </p>
                        {user?.isAdmin && (
                          <div className="text-center">
                            <Button
                              data-testid="button-add-intro"
                              variant="outline"
                              size="sm"
                              onClick={() => setEditingIntro("")}
                            >
                              <Pencil className="w-3 h-3 mr-1" /> {isSpanish ? "Agregar introducción" : "Add Introduction"}
                            </Button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ) : isLexicon ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-center gap-1 p-1 rounded-lg bg-card border border-border/50" data-testid="lexicon-language-toggle">
                      {(
                        [
                          { mode: "english" as LexiconDisplayMode, label: t.read.lexiconEnglish },
                          { mode: "hebrew" as LexiconDisplayMode, label: t.read.lexiconHebrew },
                          { mode: "greek" as LexiconDisplayMode, label: t.read.lexiconGreek },
                        ] as const
                      ).map((item) => (
                        <button
                          key={item.mode}
                          data-testid={`button-lexicon-${item.mode}`}
                          onClick={() => setLexiconDisplayMode(item.mode)}
                          className={`px-3 py-1.5 text-xs font-sans rounded-md transition-all ${
                            lexiconDisplayMode === item.mode
                              ? "bg-primary text-primary-foreground font-semibold shadow-sm"
                              : "text-muted-foreground hover:text-foreground hover:bg-primary/10"
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                    {verses.map((verse, verseIdx) => {
                      const hl = highlightMap.get(verse.verse);
                      const nt = noteMap.get(verse.verse);
                      const hlClass = hl ? getHighlightBg(hl.color) : "";
                      const redLetterWords = new Set(verse.redLetterWordIndices ?? []);
                      const sectionHeadingRaw = selectedBookId ? getHeadingForVerse(selectedBookId, selectedChapter, verse.verse) : null;
                      const sectionHeading = sectionHeadingRaw ? applyNameReplacements(sectionHeadingRaw) : null;
                      return (
                        <Fragment key={verse.id}>
                        {sectionHeading && (
                          <h3
                            className="font-sans text-base sm:text-lg font-bold text-primary/90 mt-4 mb-1 border-b border-primary/20 pb-1"
                            data-testid={`section-heading-${verse.verse}`}
                          >
                            <ScriptureText text={sectionHeading} />
                          </h3>
                        )}
                        <div
                          ref={(el) => { if (el) verseRefs.current.set(verseIdx, el); }}
                          className={`flex flex-wrap items-end gap-y-2 gap-x-0 p-2 rounded-lg border transition-colors duration-300 ${isVerseSelected(verse.verse) ? "border-primary bg-primary/15 ring-1 ring-primary/30" : `border-border/30 ${hlClass} ${tts.currentVerseIndex === verseIdx && !hl ? "bg-primary/10" : "bg-card/40"}`}`}
                          data-testid={`verse-span-${verse.verse}`}
                        >
                          <span
                            className={`font-sans text-sm font-bold mr-2 self-start mt-0.5 cursor-pointer select-none ${isVerseSelected(verse.verse) ? "text-primary-foreground bg-primary rounded-full w-6 h-6 flex items-center justify-center text-xs" : "text-primary"}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (selectionStart !== null) {
                                handleVerseSelect(verse.verse);
                                return;
                              }
                              setPopupWord(null);
                              setAnnotationMenu(
                                annotationMenu?.verse === verse.verse ? null : { verse: verse.verse, x: e.clientX, y: e.clientY }
                              );
                            }}
                            onDoubleClick={(e) => {
                              e.stopPropagation();
                              if (user?.isAdmin) {
                                setEditingVerseId(verse.id);
                                setPopupWord(null);
                                setAnnotationMenu(null);
                              }
                            }}
                            data-testid={`verse-number-${verse.verse}`}
                          >
                            {verse.verse}
                            {nt && <StickyNote className="inline w-2.5 h-2.5 ml-0.5 text-amber-600 dark:text-amber-400" />}
                          </span>
                          {splitVerseWords(verse.text).map((word, wi) => {
                            const cleanW = normaliseWord(word);
                            const entry = cleanW ? lexiconData?.verses[verse.verse]?.[wi] : undefined;
                            const phrase = entry
                              ? getPhraseForWord(verse.verse, wi, verse.text)
                              : null;
                            const isPhraseSelected =
                              activeStrongsPhrase?.verseNum === verse.verse &&
                              activeStrongsPhrase.wordIndices.includes(wi);
                            return (
                              <InterlinearWord
                                key={wi}
                                word={word}
                                entry={entry}
                                isRedLetter={redLetterWords.has(wi)}
                                displayMode={lexiconDisplayMode}
                                highlightWord={highlightStrongsWord}
                                isPhraseSelected={isPhraseSelected}
                                onTap={(w, x, y, strongsNumbers) => {
                                  const tapResult = handleMultiTap(w, verse.id);
                                  if (tapResult === "single") {
                                    singleTapTimerRef.current = setTimeout(() => {
                                      handleWordTap(phrase?.text || w, x, y, {
                                        bookName: displayBookName(selectedBook?.name ?? ""),
                                        chapter: selectedChapter,
                                        verseNum: verse.verse,
                                        wordIndex: wi,
                                        text: verse.text,
                                      }, phrase?.strongsNumbers || strongsNumbers, phrase);
                                    }, DOUBLE_TAP_DELAY);
                                  }
                                }}
                                onLongPress={(w, strongsNumbers) =>
                                  handleWordLongPress(
                                    phrase?.text || w,
                                    phrase?.strongsNumbers || strongsNumbers,
                                    phrase,
                                    { verseNum: verse.verse, wordIndex: wi },
                                  )
                                }
                              />
                            );
                          })}
                          <div
                            className="flex items-center cursor-pointer select-none self-end mb-1"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPopupWord(null);
                              setAnnotationMenu(null);
                              setCrossRefVerse(crossRefVerse === verse.verse ? null : verse.verse);
                              setCrossRefPos({ x: e.clientX, y: e.clientY });
                            }}
                            data-testid={`cross-ref-icon-${verse.verse}`}
                          >
                            <MessageSquareText className={`w-3.5 h-3.5 ${crossRefMap?.[verse.verse] ? "text-blue-500/70 hover:text-blue-500" : "text-muted-foreground/20 hover:text-muted-foreground/50"}`} />
                          </div>
                        </div>
                        </Fragment>
                      );
                    })}
                  </div>
                ) : (
                  <div
                    className="font-serif text-lg sm:text-xl leading-relaxed text-foreground text-justify"
                    style={{ textIndent: "1.5em" }}
                  >
                    {verses.map((verse, verseIdx) => {
                      const hl = highlightMap.get(verse.verse);
                      const nt = noteMap.get(verse.verse);
                      const hlClass = hl ? getHighlightBg(hl.color) : "";
                      const redLetterWords = new Set(verse.redLetterWordIndices ?? []);
                      const sectionHeadingRaw = selectedBookId ? getHeadingForVerse(selectedBookId, selectedChapter, verse.verse) : null;
                      const sectionHeading = sectionHeadingRaw ? applyNameReplacements(sectionHeadingRaw) : null;

                      if (editingVerseId === verse.id) {
                        return (
                          <VerseEditor
                            key={verse.id}
                            verse={verse}
                            onSave={(id, text, originalText) => verseEditMutation.mutate({ id, text, originalText })}
                            onCancel={() => setEditingVerseId(null)}
                            isSaving={verseEditMutation.isPending}
                          />
                        );
                      }

                      return (
                        <Fragment key={verse.id}>
                          {sectionHeading && (
                            <span className="block w-full" style={{ textIndent: 0 }}>
                              <h3
                                className="font-sans text-base sm:text-lg font-bold text-primary/90 mt-5 mb-2 border-b border-primary/20 pb-1"
                                data-testid={`section-heading-${verse.verse}`}
                              >
                                <ScriptureText text={sectionHeading} />
                              </h3>
                            </span>
                          )}
                          <span
                            ref={(el) => { if (el) verseRefs.current.set(verseIdx, el); }}
                            className={`inline group transition-colors duration-300 rounded-sm ${isVerseSelected(verse.verse) ? "bg-primary/15 ring-1 ring-primary/30 rounded" : `${hlClass} ${tts.currentVerseIndex === verseIdx && !hl ? "bg-primary/15" : ""}`}`}
                            data-testid={`verse-span-${verse.verse}`}
                          >
                            <sup
                              className={`ml-1 mr-1 text-xs sm:text-sm font-sans font-medium select-none transition-colors cursor-pointer hover:scale-110 ${isVerseSelected(verse.verse) ? "text-primary font-bold" : tts.currentVerseIndex === verseIdx ? "text-primary font-bold" : "text-muted-foreground group-hover:text-primary"}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (selectionStart !== null) {
                                  handleVerseSelect(verse.verse);
                                  return;
                                }
                                setPopupWord(null);
                                setAnnotationMenu(
                                  annotationMenu?.verse === verse.verse ? null : { verse: verse.verse, x: e.clientX, y: e.clientY }
                                );
                              }}
                              onDoubleClick={(e) => {
                                e.stopPropagation();
                                if (user?.isAdmin) {
                                  setEditingVerseId(verse.id);
                                  setPopupWord(null);
                                  setAnnotationMenu(null);
                                }
                              }}
                              data-testid={`verse-number-${verse.verse}`}
                            >
                              {verse.verse}
                              {nt && <StickyNote className="inline w-2.5 h-2.5 ml-0.5 text-amber-600 dark:text-amber-400" />}
                            </sup>
                            {splitVerseWords(verse.text).map((word, wi) => {
                              const entry = lexiconData?.verses[verse.verse]?.[wi];
                              const phrase = entry
                                ? getPhraseForWord(verse.verse, wi, verse.text)
                                : null;
                              const isPhraseSelected =
                                activeStrongsPhrase?.verseNum === verse.verse &&
                                activeStrongsPhrase.wordIndices.includes(wi);
                              return (
                                <WordToken
                                  key={wi}
                                  word={word}
                                  strongsNumbers={entry?.strongsNumbers}
                                  isRedLetter={redLetterWords.has(wi)}
                                  highlightWord={highlightStrongsWord}
                                  isPhraseSelected={isPhraseSelected}
                                  onTap={(w, x, y, strongsNumbers) => {
                                    const tapResult = handleMultiTap(w, verse.id);
                                    if (tapResult === "single") {
                                      singleTapTimerRef.current = setTimeout(() => {
                                        handleWordTap(phrase?.text || w, x, y, {
                                          bookName: displayBookName(selectedBook?.name ?? ""),
                                          chapter: selectedChapter,
                                          verseNum: verse.verse,
                                          wordIndex: wi,
                                          text: verse.text,
                                        }, phrase?.strongsNumbers || strongsNumbers, phrase);
                                      }, DOUBLE_TAP_DELAY);
                                    }
                                  }}
                                  onLongPress={(w, strongsNumbers) =>
                                    handleWordLongPress(
                                      phrase?.text || w,
                                      phrase?.strongsNumbers || strongsNumbers,
                                      phrase,
                                      { verseNum: verse.verse, wordIndex: wi },
                                    )
                                  }
                                />
                              );
                            })}
                            <sup
                              className="inline-flex items-center ml-0.5 cursor-pointer select-none"
                              onClick={(e) => {
                                e.stopPropagation();
                                setPopupWord(null);
                                setAnnotationMenu(null);
                                setCrossRefVerse(crossRefVerse === verse.verse ? null : verse.verse);
                                setCrossRefPos({ x: e.clientX, y: e.clientY });
                              }}
                              data-testid={`cross-ref-icon-${verse.verse}`}
                            >
                              <MessageSquareText className={`w-3 h-3 ${crossRefMap?.[verse.verse] ? "text-blue-500/70 hover:text-blue-500" : "text-muted-foreground/20 hover:text-muted-foreground/50"}`} />
                            </sup>
                          </span>
                        </Fragment>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </article>

          <div className="h-32" />
        </div>
      </div>

      {crossRefVerse !== null && selectedBookId && (
        <CrossRefPopup
          bookId={selectedBookId}
          chapter={selectedChapter}
          verse={crossRefVerse}
          position={crossRefPos}
          books={books}
          onClose={() => setCrossRefVerse(null)}
          onNavigate={(bookName, ch, vs) => {
            const normalizedSearch = bookName.toLowerCase().replace(/\s*\([^)]*\)/g, "").trim();
            const target = books?.find(b => {
              const normalizedBook = b.name.toLowerCase().replace(/\s*\([^)]*\)/g, "").trim();
              return normalizedBook === normalizedSearch
                || normalizedBook === normalizedSearch + "s"
                || normalizedBook + "s" === normalizedSearch
                || normalizedBook.startsWith(normalizedSearch);
            });
            if (target) {
              setSelectedBookId(target.id);
              setSelectedChapter(ch);
              setScrollToVerse(vs);
            }
            setCrossRefVerse(null);
          }}
        />
      )}

      {annotationMenu && selectedBookId && (
        <VerseAnnotationMenu
          bookId={selectedBookId}
          chapter={selectedChapter}
          verseNum={annotationMenu.verse}
          highlight={highlightMap.get(annotationMenu.verse)}
          note={noteMap.get(annotationMenu.verse)}
          position={{ x: annotationMenu.x, y: annotationMenu.y }}
          onClose={() => setAnnotationMenu(null)}
          bookName={selectedBook?.name}
          verseText={verses?.find(v => v.verse === annotationMenu.verse)?.text}
          onReadAloud={() => {
            const idx = verses?.findIndex(v => v.verse === annotationMenu.verse) ?? -1;
            if (idx >= 0) tts.speakSingle(idx);
          }}
          onStartSelection={(vn) => {
            handleVerseSelect(vn);
          }}
        />
      )}

      {selectedRange && (
        <>
          {shareSelectionImageOpen && (
            <ShareVerseImage
              open={shareSelectionImageOpen}
              onOpenChange={setShareSelectionImageOpen}
              verseText={getSelectedText().text}
              verseRef={getSelectedText().ref}
              verseLink={`${window.location.origin}/?book=${selectedBookId}&chapter=${selectedChapter}&verse=${selectedRange.start}`}
            />
          )}
          {!shareSelectionImageOpen && (
            <div
              className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-3 rounded-2xl border border-primary/30 bg-card/95 backdrop-blur-md shadow-2xl animate-in slide-in-from-bottom-4 fade-in duration-200"
              data-testid="share-selection-bar"
            >
              <div className="flex flex-col mr-1" data-testid="text-selection-range">
                <span className="text-xs font-sans font-semibold text-foreground">
                  {getSelectedText().ref}
                </span>
                {selectedRange.start === selectedRange.end && (
                  <span className="text-[10px] font-sans text-muted-foreground">
                    {t.read.tapToExtendSelection}
                  </span>
                )}
              </div>
              <button
                onClick={async () => {
                  const { text, ref } = getSelectedText();
                  const shareText = `${ref}\n\n${text}\n\n— Israelite Study Bible`;
                  if (navigator.share) {
                    try {
                      await navigator.share({ title: ref, text: shareText });
                    } catch (e: any) {
                      if (e.name !== "AbortError") {
                        try {
                          await navigator.clipboard.writeText(shareText);
                          toast({ title: t.bookmarks.copiedToClipboard });
                        } catch { toast({ title: t.bookmarks.copiedToClipboard }); }
                      }
                    }
                  } else {
                    try {
                      await navigator.clipboard.writeText(shareText);
                      toast({ title: t.bookmarks.copiedToClipboard });
                    } catch { toast({ title: t.bookmarks.copiedToClipboard }); }
                  }
                }}
                data-testid="button-share-selection"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground font-sans text-sm font-medium hover:bg-primary/90 transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" />
                {t.common.share}
              </button>
              <button
                onClick={() => setShareSelectionImageOpen(true)}
                data-testid="button-share-selection-image"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary font-sans text-sm font-medium hover:bg-primary/20 transition-colors"
                title={t.read.shareAsImage}
              >
                <ImagePlus className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={async () => {
                  const { text, ref } = getSelectedText();
                  const copyText = `${ref}\n\n${text}`;
                  try {
                    await navigator.clipboard.writeText(copyText);
                  } catch {}
                  toast({ title: t.bookmarks.copiedToClipboard });
                }}
                data-testid="button-copy-selection"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary font-sans text-sm font-medium hover:bg-primary/20 transition-colors"
                title={t.read.copyVerse}
              >
                <BookOpen className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={clearSelection}
                data-testid="button-clear-selection"
                className="flex items-center justify-center w-7 h-7 rounded-full bg-muted hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </>
      )}

      {/* Single-tap word popup */}
      {popupWord && !panelOpen && (
        <WordPopup
          word={popupWord}
          strongsNumbers={popupNumbers}
          lookupLoading={chapterStrongsLoading}
          lookupError={chapterStrongsError}
          onRetry={retryConcordance}
          position={popupPos}
          testament={selectedBook?.testament}
          verseRef={popupVerseRef}
          onOpenConcordance={() => {
            setClickedWord(popupWord);
            setClickedStrongsNumbers(popupNumbers);
            setClickedWordLocation(popupVerseRef);
            setPopupWord(null);
            setPanelOpen(true);
          }}
          onClose={() => {
            setPopupWord(null);
            setActiveStrongsPhrase(null);
          }}
        />
      )}

      {/* Strong's Lookup Sheet */}
      <Sheet
        open={panelOpen}
        onOpenChange={(open) => {
          setPanelOpen(open);
          if (!open) setActiveStrongsPhrase(null);
        }}
      >
        <SheetContent side="right" className="w-full sm:max-w-md p-0 flex flex-col" hideClose>
          {clickedWord && (
            <StrongsPanel
              word={clickedWord}
              strongsNumbers={clickedNumbers}
              lookupLoading={chapterStrongsLoading}
              lookupError={chapterStrongsError}
              onRetry={retryConcordance}
              testament={selectedBook?.testament}
              onClose={() => {
                setPanelOpen(false);
                setActiveStrongsPhrase(null);
              }}
              onVerseNavigate={handleVerseNavigate}
            />
          )}
        </SheetContent>
      </Sheet>

      <PronunciationDialog
        word={pronunciationWord}
        existingPronunciation={pronunciationWord ? pronunciationMap.get(pronunciationWord.toLowerCase()) ?? null : null}
        onClose={() => setPronunciationWord(null)}
        onSave={(name, pronunciation) => setPronunciationMutation.mutate({ name, pronunciation })}
        onDelete={(name) => deletePronunciationMutation.mutate(name)}
        isSaving={setPronunciationMutation.isPending}
      />

      <Dialog open={!!pendingReplacements} onOpenChange={(open) => { if (!open) setPendingReplacements(null); }}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto" data-testid="strongs-validation-dialog">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-serif">
              <BookOpenCheck className="h-5 w-5 text-primary" />
              Strong's Validation
            </DialogTitle>
          </DialogHeader>
          {pendingReplacements && (
            <div className="space-y-4 py-2">
              <p className="text-sm text-muted-foreground">
                Review the Strong's concordance entries below to confirm the name change aligns with scripture before applying everywhere.
              </p>
              {pendingReplacements.validations.map((v, idx) => (
                <div key={idx} className="space-y-3 border border-border rounded-lg p-3" data-testid={`validation-entry-${idx}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-sm font-medium text-muted-foreground">{v.find}</span>
                      <span className="text-sm text-muted-foreground mx-2">→</span>
                      <span className="text-sm font-bold text-foreground">{v.replace}</span>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {v.affectedVerses} verse{v.affectedVerses !== 1 ? "s" : ""}
                    </Badge>
                  </div>

                  {v.strongsEntries.length > 0 ? (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-green-600 dark:text-green-400 flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Strong's entries found
                      </p>
                      {v.strongsEntries.map((entry, eIdx) => (
                        <div key={eIdx} className="bg-muted/50 rounded-md p-2.5 text-xs space-y-1" data-testid={`strongs-entry-${idx}-${eIdx}`}>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-[10px] font-mono">{entry.strongsNumber}</Badge>
                            <span className="font-serif font-medium">{entry.originalWord}</span>
                            {entry.pronunciation && (
                              <span className="text-muted-foreground italic">({entry.pronunciation})</span>
                            )}
                          </div>
                          {entry.gloss && (
                            <p className="text-muted-foreground"><span className="font-semibold">Gloss:</span> {entry.gloss}</p>
                          )}
                          <p className="text-muted-foreground leading-relaxed">{entry.definition}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      No matching Strong's entries found — proceed with caution
                    </p>
                  )}

                  <div>
                    <Label htmlFor={`pronunciation-${idx}`} className="text-xs text-muted-foreground">
                      TTS Pronunciation (optional)
                    </Label>
                    <Input
                      id={`pronunciation-${idx}`}
                      data-testid={`input-pronunciation-${idx}`}
                      value={v.pronunciation}
                      onChange={(e) => {
                        setPendingReplacements(prev => {
                          if (!prev) return null;
                          const updated = { ...prev };
                          updated.validations = [...updated.validations];
                          updated.validations[idx] = { ...updated.validations[idx], pronunciation: e.target.value };
                          return updated;
                        });
                      }}
                      placeholder="e.g. Ya-ra-wa-sa-lam"
                      className="mt-1 text-sm font-serif"
                    />
                  </div>
                </div>
              ))}
              <div className="flex gap-2 justify-end pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPendingReplacements(null)}
                  data-testid="button-cancel-replacements"
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={confirmGlobalReplacements}
                  data-testid="button-confirm-replacements"
                >
                  Apply to All {pendingReplacements.validations.reduce((sum, v) => sum + v.affectedVerses, 0)} Verses
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {validationLoading && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" data-testid="validation-loading">
          <div className="bg-card rounded-xl p-6 flex flex-col items-center gap-3 shadow-xl">
            <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-medium text-foreground">Checking Strong's concordance...</p>
          </div>
        </div>
      )}

    </>
  );
}
