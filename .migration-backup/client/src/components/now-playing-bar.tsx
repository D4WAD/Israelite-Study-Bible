import { Play, Pause, Square, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAudioPlayer } from "@/lib/audio-player-context";
import { useLanguage } from "@/lib/i18n";
import { Link } from "wouter";

function cleanDisplayName(name: string): string {
  return name.replace(/\s*\([^)]*\)\s*/g, " ").trim();
}

export function NowPlayingBar() {
  const { state, togglePlayPause, stopPlayback } = useAudioPlayer();
  const { t } = useLanguage();

  if (!state.isPlaying) return null;

  const displayBook = cleanDisplayName(state.bookName);
  const verseNum = state.verses && state.currentVerseIndex >= 0 && state.currentVerseIndex < state.verses.length
    ? state.verses[state.currentVerseIndex].verse
    : null;

  return (
    <div
      data-testid="now-playing-bar"
      className="fixed bottom-12 md:bottom-0 left-0 right-0 z-40 bg-primary text-primary-foreground shadow-lg"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex items-center gap-3 px-3 py-2 max-w-4xl mx-auto">
        <div className="flex items-center gap-2 shrink-0">
          <Volume2 className="h-4 w-4 animate-pulse" />
        </div>

        <Link href="/" className="flex-1 min-w-0 cursor-pointer">
          <div className="flex flex-col min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider opacity-80" data-testid="text-now-playing-label">
              {t.audioPlayer.nowPlaying}
            </p>
            <p className="text-sm font-bold truncate" data-testid="text-now-playing-info">
              {displayBook} — {t.audioPlayer.chapter} {state.chapter}
              {verseNum !== null && <span className="font-normal opacity-80">:{verseNum}</span>}
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-1 shrink-0">
          <Button
            data-testid="button-now-playing-toggle"
            variant="ghost"
            size="icon"
            className="h-9 w-9 text-primary-foreground hover:bg-primary-foreground/20"
            onClick={togglePlayPause}
          >
            {state.isPaused ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
          </Button>
          <Button
            data-testid="button-now-playing-stop"
            variant="ghost"
            size="icon"
            className="h-9 w-9 text-primary-foreground hover:bg-primary-foreground/20"
            onClick={stopPlayback}
          >
            <Square className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
