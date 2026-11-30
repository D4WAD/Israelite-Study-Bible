import { customResponseFetch as fetch } from "@workspace/api-client-react";
import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import {
  Languages,
  Loader2,
  Sparkles,
  BookOpen,
  Type as TypeIcon,
  ArrowRight,
  Copy,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import type { Book, Verse } from "@shared/schema";

type WordEntry = {
  original: string;
  transliteration: string;
  meaning: string;
  strongs: string | null;
  partOfSpeech: string;
};

type TranslateResult = {
  detectedLanguage: "Hebrew" | "Aramaic" | "Greek" | "Other";
  originalText: string;
  translation: string;
  transliteration: string;
  wordBreakdown: WordEntry[];
  notes: string;
};

function normalizeResult(raw: any): TranslateResult {
  const allowedLangs = ["Hebrew", "Aramaic", "Greek", "Other"] as const;
  const lang = allowedLangs.includes(raw?.detectedLanguage)
    ? (raw.detectedLanguage as TranslateResult["detectedLanguage"])
    : "Other";
  const str = (v: any) => (typeof v === "string" ? v : "");
  const wb = Array.isArray(raw?.wordBreakdown) ? raw.wordBreakdown : [];
  return {
    detectedLanguage: lang,
    originalText: str(raw?.originalText),
    translation: str(raw?.translation),
    transliteration: str(raw?.transliteration),
    wordBreakdown: wb.slice(0, 60).map((w: any) => ({
      original: str(w?.original),
      transliteration: str(w?.transliteration),
      meaning: str(w?.meaning),
      strongs: typeof w?.strongs === "string" ? w.strongs : null,
      partOfSpeech: str(w?.partOfSpeech),
    })),
    notes: str(raw?.notes),
  };
}

function detectScript(s: string): "Hebrew" | "Greek" | "Other" {
  if (/[\u0590-\u05FF]/.test(s)) return "Hebrew";
  if (/[\u0370-\u03FF\u1F00-\u1FFF]/.test(s)) return "Greek";
  return "Other";
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="h-7 px-2 text-xs gap-1"
      data-testid={`button-copy-${label}`}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {}
      }}
    >
      {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
      {copied ? "Copied" : "Copy"}
    </Button>
  );
}

function ResultPanel({ result }: { result: TranslateResult }) {
  const isRtl = result.detectedLanguage === "Hebrew" || result.detectedLanguage === "Aramaic";
  return (
    <div className="space-y-4">
      {result.originalText && (
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <CardTitle className="text-base">Original Text</CardTitle>
              <Badge variant="secondary" data-testid="badge-detected-language">
                {result.detectedLanguage}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <p
              className={cn(
                "text-lg font-serif leading-relaxed",
                isRtl ? "text-right" : "text-left",
              )}
              dir={isRtl ? "rtl" : "ltr"}
              data-testid="text-original-result"
            >
              {result.originalText}
            </p>
            <CopyButton text={result.originalText} label="original-result" />
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            English Translation
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-base leading-relaxed" data-testid="text-translation">
            {result.translation || "—"}
          </p>
          {result.translation && (
            <CopyButton text={result.translation} label="translation" />
          )}
        </CardContent>
      </Card>

      {result.transliteration && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Transliteration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-sm leading-relaxed font-mono" data-testid="text-transliteration">
              {result.transliteration}
            </p>
            <CopyButton text={result.transliteration} label="transliteration" />
          </CardContent>
        </Card>
      )}

      {result.wordBreakdown.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Word-by-Word</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {result.wordBreakdown.map((w, i) => {
                const wScript = detectScript(w.original);
                return (
                  <div
                    key={i}
                    className="rounded-md border border-border/60 bg-card/50 p-2.5 hover-elevate"
                    data-testid={`card-word-${i}`}
                  >
                    <div
                      className={cn(
                        "text-lg font-serif",
                        wScript === "Hebrew" ? "text-right" : "text-left",
                      )}
                      dir={wScript === "Hebrew" ? "rtl" : "ltr"}
                    >
                      {w.original}
                    </div>
                    <div className="text-xs text-muted-foreground italic">
                      {w.transliteration}
                    </div>
                    <div className="text-sm mt-1">{w.meaning}</div>
                    <div className="flex items-center gap-1 mt-1 flex-wrap">
                      {w.strongs && (
                        <Badge variant="outline" className="text-[10px] py-0 px-1.5">
                          {w.strongs}
                        </Badge>
                      )}
                      {w.partOfSpeech && (
                        <span className="text-[10px] text-muted-foreground">
                          {w.partOfSpeech}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {result.notes && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p
              className="text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap"
              data-testid="text-notes"
            >
              {result.notes}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function CustomTextTab() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<string>("auto");
  const [result, setResult] = useState<TranslateResult | null>(null);
  const { toast } = useToast();

  const mutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/translator/translate", {
        text: input,
        mode,
      });
      return normalizeResult(await res.json());
    },
    onSuccess: (data) => setResult(data),
    onError: (err: any) => {
      toast({
        title: "Translation failed",
        description: err?.message || "Could not translate the text. Please try again.",
        variant: "destructive",
      });
    },
  });

  const detected = detectScript(input);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <TypeIcon className="h-4 w-4 text-primary" />
            Paste Hebrew, Greek, or Aramaic
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste any Hebrew, Greek, or Aramaic passage here — for example, ‎בְּרֵאשִׁית בָּרָא אֱלֹהִים — and we'll translate it for you."
            rows={5}
            dir={detected === "Hebrew" ? "rtl" : "ltr"}
            className={cn(
              "font-serif text-base leading-relaxed resize-y min-h-32",
              detected === "Hebrew" && "text-right",
            )}
            data-testid="input-custom-text"
          />
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Source language:</span>
              <Select value={mode} onValueChange={setMode}>
                <SelectTrigger className="w-36 h-8 text-xs" data-testid="select-source-language">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="auto">Auto-detect</SelectItem>
                  <SelectItem value="Hebrew">Hebrew</SelectItem>
                  <SelectItem value="Aramaic">Aramaic</SelectItem>
                  <SelectItem value="Greek">Greek</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button
              onClick={() => mutation.mutate()}
              disabled={!input.trim() || mutation.isPending}
              data-testid="button-translate-custom"
              className="gap-2"
            >
              {mutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              Translate
            </Button>
          </div>
        </CardContent>
      </Card>

      {mutation.isPending && (
        <Card>
          <CardContent className="py-10 flex flex-col items-center justify-center gap-2">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Translating…</p>
          </CardContent>
        </Card>
      )}

      {result && !mutation.isPending && <ResultPanel result={result} />}
    </div>
  );
}

function ReconstructionDisclaimer() {
  return (
    <p
      className="text-[11px] text-muted-foreground italic px-1"
      data-testid="text-reconstruction-disclaimer"
    >
      The original Hebrew/Greek shown here is reconstructed by AI from the
      English text. For verse-by-verse word study, please cross-reference with
      Strong's Concordance or a critical edition.
    </p>
  );
}

function VerseLookupTab() {
  const [bookId, setBookId] = useState<string>("");
  const [chapter, setChapter] = useState<string>("");
  const [verseNum, setVerseNum] = useState<string>("");
  const [submitted, setSubmitted] = useState<{
    bookId: number;
    chapter: number;
    verse: number;
  } | null>(null);
  const [result, setResult] = useState<TranslateResult | null>(null);
  const { toast } = useToast();

  const { data: books } = useQuery<Book[]>({ queryKey: ["/api/books"] });

  const selectedBook = useMemo(
    () => books?.find((b) => String(b.id) === bookId),
    [books, bookId],
  );

  const submittedBook = useMemo(
    () => books?.find((b) => b.id === submitted?.bookId),
    [books, submitted],
  );

  const { data: chapterVerses, isLoading: loadingChapter } = useQuery<Verse[]>({
    queryKey: [
      "/api/books",
      submitted?.bookId,
      "chapters",
      submitted?.chapter,
      "isb",
    ],
    queryFn: async () => {
      if (!submitted) return [];
      const res = await fetch(
        `/api/books/${submitted.bookId}/chapters/${submitted.chapter}?version=isb`,
        { credentials: "include" },
      );
      if (!res.ok) throw new Error("Failed to load chapter");
      return res.json();
    },
    enabled: !!submitted,
  });

  const targetVerse = useMemo(() => {
    if (!chapterVerses || !submitted) return undefined;
    return chapterVerses.find((v) => v.verse === submitted.verse);
  }, [chapterVerses, submitted]);

  const englishText = targetVerse?.text || "";

  const mutation = useMutation({
    mutationFn: async () => {
      if (!targetVerse || !submittedBook || !submitted) {
        throw new Error("Verse not loaded");
      }
      const reference = `${submittedBook.name} ${submitted.chapter}:${submitted.verse}`;
      const res = await apiRequest("POST", "/api/translator/translate", {
        text: englishText,
        mode: "reference",
        reference,
        testament: (submittedBook as any).testament || "",
      });
      return normalizeResult(await res.json());
    },
    onSuccess: (data) => setResult(data),
    onError: (err: any) => {
      toast({
        title: "Translation failed",
        description: err?.message || "Could not translate this verse.",
        variant: "destructive",
      });
    },
  });

  function handleLookup() {
    const b = parseInt(bookId, 10);
    const c = parseInt(chapter, 10);
    const v = parseInt(verseNum, 10);
    if (!b || !c || !v) {
      toast({
        title: "Missing reference",
        description: "Please pick a book and enter a chapter and verse.",
        variant: "destructive",
      });
      return;
    }
    setResult(null);
    setSubmitted({ bookId: b, chapter: c, verse: v });
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-primary" />
            Pick a Verse
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-[2fr_1fr_1fr_auto] gap-2 items-end">
            <div>
              <label htmlFor="translator-book" className="text-xs text-muted-foreground">
                Book
              </label>
              <Select value={bookId} onValueChange={setBookId}>
                <SelectTrigger id="translator-book" data-testid="select-book">
                  <SelectValue placeholder="Choose a book" />
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  {books?.map((b) => (
                    <SelectItem key={b.id} value={String(b.id)}>
                      {b.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label htmlFor="translator-chapter" className="text-xs text-muted-foreground">
                Chapter
              </label>
              <input
                id="translator-chapter"
                type="number"
                min={1}
                value={chapter}
                onChange={(e) => setChapter(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                data-testid="input-chapter"
              />
            </div>
            <div>
              <label htmlFor="translator-verse" className="text-xs text-muted-foreground">
                Verse
              </label>
              <input
                id="translator-verse"
                type="number"
                min={1}
                value={verseNum}
                onChange={(e) => setVerseNum(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                data-testid="input-verse"
              />
            </div>
            <Button
              onClick={handleLookup}
              data-testid="button-lookup-verse"
              className="gap-1"
            >
              <ArrowRight className="h-4 w-4" />
              Look up
            </Button>
          </div>
          {selectedBook && (
            <p className="text-xs text-muted-foreground">
              Books are translated from their original language: Old Testament from
              Hebrew/Aramaic, New Testament from Greek, Apocrypha primarily from
              Greek (Septuagint).
            </p>
          )}
        </CardContent>
      </Card>

      {submitted && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">
              {submittedBook?.name} {submitted.chapter}:{submitted.verse}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {loadingChapter && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading verse…
              </div>
            )}
            {!loadingChapter && !targetVerse && (
              <p className="text-sm text-muted-foreground" data-testid="text-no-verse">
                We couldn't find that verse. Double-check the chapter and verse numbers.
              </p>
            )}
            {targetVerse && (
              <>
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">
                    English (ISB)
                  </p>
                  <p
                    className="text-base leading-relaxed rounded-md bg-muted/40 p-3"
                    data-testid="text-english"
                  >
                    {englishText}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <CopyButton text={englishText} label="english" />
                  <Button
                    onClick={() => mutation.mutate()}
                    disabled={mutation.isPending || !englishText}
                    data-testid="button-translate-verse"
                    className="gap-2"
                  >
                    {mutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="h-4 w-4" />
                    )}
                    Show original & translate
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {mutation.isPending && (
        <Card>
          <CardContent className="py-10 flex flex-col items-center justify-center gap-2">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">
              Reconstructing original-language text…
            </p>
          </CardContent>
        </Card>
      )}

      {result && !mutation.isPending && (
        <>
          <ReconstructionDisclaimer />
          <ResultPanel result={result} />
        </>
      )}
    </div>
  );
}

export default function OriginalTranslatorPage() {
  return (
    <div className="container max-w-4xl mx-auto p-4 space-y-4">
      <header className="space-y-1">
        <h1 className="font-serif text-2xl sm:text-3xl font-bold flex items-center gap-2">
          <Languages className="h-6 w-6 text-primary" />
          Original-Text Translator
        </h1>
        <p className="text-sm text-muted-foreground">
          Look up any verse and see the original Hebrew, Aramaic, or Greek with a
          fresh English translation — or paste your own passage in any of those
          languages and get it translated word-by-word.
        </p>
      </header>

      <Tabs defaultValue="verse" className="w-full">
        <TabsList className="grid w-full grid-cols-2" data-testid="tabs-translator">
          <TabsTrigger value="verse" data-testid="tab-verse">
            <BookOpen className="h-4 w-4 mr-2" />
            Verse Lookup
          </TabsTrigger>
          <TabsTrigger value="custom" data-testid="tab-custom">
            <TypeIcon className="h-4 w-4 mr-2" />
            Custom Text
          </TabsTrigger>
        </TabsList>
        <TabsContent value="verse" className="mt-4">
          <VerseLookupTab />
        </TabsContent>
        <TabsContent value="custom" className="mt-4">
          <CustomTextTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
