import { useState, useRef, useEffect, useCallback } from "react";
import { Play, Pause, Volume2, VolumeX, Radio, Music, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";

const STREAM_URL = "https://usa19.fastcast4u.com/truthmuzic";
const API_BASE = "https://usa19.fastcast4u.com:6310";
const FORECAST_URL = `${API_BASE}/api/v2/forecast/?server=1`;

interface Track {
  artist: string;
  title: string;
  image: string | null;
  track_length_formatted: string;
  start_time: string;
}

function TrackCard({ track, isCurrent }: { track: Track; isCurrent?: boolean }) {
  const imgUrl = track.image ? `${API_BASE}${track.image}` : null;

  return (
    <div
      className={cn(
        "flex items-center gap-3 p-3 rounded-xl transition-colors",
        isCurrent ? "bg-primary/10 border border-primary/30" : "bg-card border border-border/50"
      )}
      data-testid={`track-${isCurrent ? "current" : "upcoming"}-${track.title.slice(0, 20).replace(/\s/g, '-')}`}
    >
      {imgUrl ? (
        <img src={imgUrl} alt={track.title} className="w-12 h-12 rounded-lg object-cover shrink-0" />
      ) : (
        <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
          <Music className="h-5 w-5 text-primary" />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className={cn("text-sm font-medium truncate", isCurrent ? "text-primary" : "text-foreground")} data-testid={`text-track-title`}>
          {track.title}
        </p>
        <p className="text-xs text-muted-foreground truncate" data-testid={`text-track-artist`}>
          {track.artist}
        </p>
      </div>
      <span className="text-[10px] text-muted-foreground shrink-0">{track.track_length_formatted}</span>
    </div>
  );
}

export default function MusicPage() {
  const { t } = useLanguage();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(80);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [upcoming, setUpcoming] = useState<Track[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchForecast = useCallback(async () => {
    try {
      const res = await fetch(FORECAST_URL);
      const data: Track[] = await res.json();
      if (data.length > 0) {
        setCurrentTrack(data[0]);
        setUpcoming(data.slice(1, 10));
      }
    } catch {
    }
  }, []);

  useEffect(() => {
    fetchForecast();
    const interval = setInterval(fetchForecast, 30000);
    return () => clearInterval(interval);
  }, [fetchForecast]);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
        audioRef.current = null;
      }
      setIsPlaying(false);
    } else {
      setIsLoading(true);
      const audio = new Audio(STREAM_URL);
      audio.volume = isMuted ? 0 : volume / 100;
      audioRef.current = audio;

      audio.addEventListener("playing", () => {
        setIsPlaying(true);
        setIsLoading(false);
      });
      audio.addEventListener("error", () => {
        setIsLoading(false);
        setIsPlaying(false);
      });

      audio.play().catch(() => {
        setIsLoading(false);
      });
    }
  }, [isPlaying, volume, isMuted]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume / 100;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
        audioRef.current = null;
      }
    };
  }, []);

  const currentImg = currentTrack?.image ? `${API_BASE}${currentTrack.image}` : null;

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-foreground" data-testid="text-page-title">{t.music.title}</h1>
          <p className="font-sans text-sm text-muted-foreground mt-1">
            {t.music.subtitle}
          </p>
        </div>
        <a
          href="https://truthmuzic.com/radio/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-muted-foreground hover:text-primary transition-colors"
          data-testid="link-truthmuzic"
        >
          <ExternalLink className="h-4 w-4" />
        </a>
      </div>

      <div className="bg-card border border-border/50 rounded-2xl overflow-hidden">
        <div className="relative">
          {currentImg ? (
            <div className="relative h-48 sm:h-56">
              <img src={currentImg} alt={currentTrack?.title} className="w-full h-full object-cover" data-testid="img-album-art" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <div className="flex items-center gap-1.5 mb-1">
                  <Radio className="h-3 w-3 text-red-400 animate-pulse" />
                  <span className="text-[10px] text-red-300 uppercase tracking-wider font-semibold">{t.music.live}</span>
                </div>
                <p className="text-white font-serif font-bold text-lg leading-tight truncate" data-testid="text-now-playing-title">
                  {currentTrack?.title || t.music.title}
                </p>
                <p className="text-white/70 text-sm truncate" data-testid="text-now-playing-artist">
                  {currentTrack?.artist || t.common.loading}
                </p>
              </div>
            </div>
          ) : (
            <div className="h-48 sm:h-56 bg-gradient-to-br from-primary/20 to-primary/5 flex flex-col items-center justify-center">
              <Radio className="h-12 w-12 text-primary/40 mb-3" />
              <p className="text-foreground font-serif font-bold text-lg" data-testid="text-now-playing-title">
                {currentTrack?.title || t.music.title}
              </p>
              <p className="text-muted-foreground text-sm" data-testid="text-now-playing-artist">
                {currentTrack?.artist || t.music.tapToListen}
              </p>
            </div>
          )}
        </div>

        <div className="p-4 space-y-3">
          <div className="flex items-center gap-4">
            <Button
              data-testid="button-play-pause"
              size="icon"
              className="h-14 w-14 rounded-full shrink-0"
              onClick={togglePlay}
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="h-5 w-5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
              ) : isPlaying ? (
                <Pause className="h-6 w-6" />
              ) : (
                <Play className="h-6 w-6 ml-0.5" />
              )}
            </Button>

            <div className="flex items-center gap-2 flex-1">
              <Button
                data-testid="button-mute"
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0"
                onClick={() => setIsMuted(!isMuted)}
              >
                {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </Button>
              <Slider
                data-testid="slider-volume"
                value={[isMuted ? 0 : volume]}
                max={100}
                step={1}
                onValueChange={([v]) => {
                  setVolume(v);
                  if (v > 0) setIsMuted(false);
                }}
                className="flex-1"
              />
            </div>
          </div>
        </div>
      </div>

      {upcoming.length > 0 && (
        <div>
          <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-3">{t.music.comingUp}</p>
          <div className="space-y-2">
            {upcoming.map((track, i) => (
              <TrackCard key={`${track.title}-${i}`} track={track} />
            ))}
          </div>
        </div>
      )}

      <div className="text-center pt-2">
        <a
          href="https://truthmuzic.com/radio/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-muted-foreground hover:text-primary transition-colors"
          data-testid="link-visit-truthmuzic"
        >
          {t.music.visitTruthMuzic}
        </a>
      </div>
    </div>
  );
}
