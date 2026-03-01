import { useState, useEffect } from "react";
import { BookOpen, X, ExternalLink, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useLocation } from "wouter";
import { getLeviticalFeasts, type MoonType } from "@/lib/hebrew-calendar";

const VOTD_SEEN_KEY = "isb-votd-seen";

function getTodayKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function getCalendarSettings(): { moonType: MoonType } {
  try {
    const raw = localStorage.getItem("isb_calendar_settings");
    if (raw) {
      const parsed = JSON.parse(raw);
      return { moonType: parsed.moonType || "dark" };
    }
  } catch {}
  return { moonType: "dark" };
}

function getTodaysFeastIds(): { feastId: string; name: string }[] {
  const settings = getCalendarSettings();
  const now = new Date();
  const feasts = getLeviticalFeasts(now.getFullYear(), settings.moonType);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  return feasts
    .filter(f => {
      const fDate = new Date(f.gregorianDate.getFullYear(), f.gregorianDate.getMonth(), f.gregorianDate.getDate());
      return fDate.getTime() === today.getTime();
    })
    .reduce((acc: { feastId: string; name: string }[], f) => {
      if (!acc.find(a => a.feastId === f.feastId)) {
        acc.push({ feastId: f.feastId, name: f.name });
      }
      return acc;
    }, []);
}

type Verse = { book: string; chapter: number; verse: number; text: string };
type VotdResponse = Verse & { feastVerses: Record<string, Verse> };

const bookMap: Record<string, number> = {
  "Genesis": 1, "Exodus": 2, "Leviticus": 3, "Numbers": 4, "Deuteronomy": 5,
  "Joshua": 6, "Psalms": 19, "Proverbs": 20, "Ecclesiastes": 21,
  "Isaiah": 22, "Jeremiah": 23, "Lamentations": 24, "Daniel": 26,
  "Joel": 28, "Micah": 32, "Habakkuk": 34, "Zechariah": 37, "Malachi": 38,
  "Matthew": 39, "John": 42, "Romans": 44, "1 Corinthians": 45,
  "2 Corinthians": 46, "Galatians": 47, "Ephesians": 48,
  "Philippians": 49, "Colossians": 50, "2 Timothy": 54,
  "Hebrews": 57, "James": 58, "1 Peter": 59, "1 John": 61,
  "Revelation": 65, "Wisdom of Solomon": 72, "Sirach": 73,
  "Acts": 43, "1 Maccabees": 74,
};

export function VerseOfTheDay() {
  const [open, setOpen] = useState(false);
  const [verse, setVerse] = useState<Verse | null>(null);
  const [feastVerse, setFeastVerse] = useState<{ verse: Verse; feastName: string } | null>(null);
  const [, navigate] = useLocation();

  useEffect(() => {
    const todayKey = getTodayKey();
    const lastSeen = localStorage.getItem(VOTD_SEEN_KEY);
    if (lastSeen === todayKey) return;

    fetch("/api/votd")
      .then(res => res.json())
      .then((data: VotdResponse) => {
        const { feastVerses, ...mainVerse } = data;
        setVerse(mainVerse);

        const todaysFeasts = getTodaysFeastIds();
        if (todaysFeasts.length > 0 && feastVerses) {
          for (const feast of todaysFeasts) {
            const fv = feastVerses[feast.feastId];
            if (fv) {
              setFeastVerse({ verse: fv, feastName: feast.name });
              break;
            }
          }
        }

        setTimeout(() => setOpen(true), 1200);
      })
      .catch(() => {});
  }, []);

  const handleClose = () => {
    localStorage.setItem(VOTD_SEEN_KEY, getTodayKey());
    setOpen(false);
  };

  const navigateToVerse = (v: Verse) => {
    handleClose();
    const bookId = bookMap[v.book] || 1;
    navigate(`/?book=${bookId}&chapter=${v.chapter}`);
  };

  if (!verse) return null;

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) handleClose(); }}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto" data-testid="votd-dialog">
        <button
          onClick={handleClose}
          className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none"
          data-testid="button-votd-close"
        >
          <X className="h-4 w-4" />
        </button>
        <DialogHeader className="text-center pb-2">
          <div className="mx-auto w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-3">
            <BookOpen className="w-7 h-7 text-primary" />
          </div>
          <DialogTitle className="font-serif text-lg" data-testid="text-votd-title">
            Verse of the Day
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground mt-0.5 font-sans">
            {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-2 mb-2">
          <blockquote className="relative pl-4 border-l-2 border-primary/30">
            <p className="font-serif text-base leading-relaxed text-foreground italic" data-testid="text-votd-verse">
              "{verse.text}"
            </p>
          </blockquote>
          <p className="mt-3 text-right font-sans text-sm font-semibold text-primary" data-testid="text-votd-reference">
            — {verse.book} {verse.chapter}:{verse.verse}
          </p>
        </div>

        {feastVerse && (
          <div className="mt-1 mb-2 pt-3 border-t border-border" data-testid="votd-feast-section">
            <div className="flex items-center gap-2 mb-2">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span className="font-sans text-sm font-semibold text-amber-700 dark:text-amber-400" data-testid="text-feast-name">
                {feastVerse.feastName}
              </span>
            </div>
            <blockquote className="relative pl-4 border-l-2 border-amber-400/50">
              <p className="font-serif text-base leading-relaxed text-foreground italic" data-testid="text-feast-verse">
                "{feastVerse.verse.text}"
              </p>
            </blockquote>
            <p className="mt-3 text-right font-sans text-sm font-semibold text-amber-700 dark:text-amber-400" data-testid="text-feast-reference">
              — {feastVerse.verse.book} {feastVerse.verse.chapter}:{feastVerse.verse.verse}
            </p>
          </div>
        )}

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleClose}
            className="flex-1 font-sans"
            data-testid="button-votd-dismiss"
          >
            Continue
          </Button>
          {feastVerse ? (
            <Button
              onClick={() => navigateToVerse(feastVerse.verse)}
              className="flex-1 gap-1.5 font-sans bg-amber-600 hover:bg-amber-700"
              data-testid="button-votd-read-feast"
            >
              <Star className="w-3.5 h-3.5" />
              Read Feast Chapter
            </Button>
          ) : (
            <Button
              onClick={() => navigateToVerse(verse)}
              className="flex-1 gap-1.5 font-sans"
              data-testid="button-votd-read"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Read Chapter
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
