import { useState, useEffect, useCallback, useRef } from "react";

async function fetchTTSWithRetry(
  text: string,
  signal: AbortSignal,
  retries = 2
): Promise<Blob> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const response = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
      signal,
    });
    if (response.ok) {
      return response.blob();
    }
    if (attempt < retries) {
      await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
    } else {
      throw new Error(`TTS request failed with status ${response.status}`);
    }
  }
  throw new Error("TTS request failed");
}

export function useTTS(verses: { id: number; verse: number; text: string }[] | undefined) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentVerseIndex, setCurrentVerseIndex] = useState(-1);
  const [rate, setRate] = useState(1);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const versesRef = useRef(verses);
  const currentIndexRef = useRef(-1);
  const isPlayingRef = useRef(false);
  const rateRef = useRef(rate);
  const abortRef = useRef<AbortController | null>(null);
  const speakVerseRef = useRef<(index: number) => void>(() => {});
  const prevVersesIdRef = useRef<string>("");

  versesRef.current = verses;
  rateRef.current = rate;

  const versesId = verses && verses.length > 0 ? `${verses[0].id}-${verses.length}` : "";

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      abortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (prevVersesIdRef.current && prevVersesIdRef.current !== versesId) {
      stopPlayback();
    }
    prevVersesIdRef.current = versesId;
  }, [versesId]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  }, [rate]);

  const stopPlayback = useCallback(() => {
    abortRef.current?.abort();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setIsPlaying(false);
    setIsPaused(false);
    setCurrentVerseIndex(-1);
    isPlayingRef.current = false;
    currentIndexRef.current = -1;
  }, []);

  speakVerseRef.current = async (index: number) => {
    const v = versesRef.current;
    if (!v || index >= v.length || index < 0) {
      stopPlayback();
      return;
    }

    if (!isPlayingRef.current) return;

    const cleanText = v[index].text
      .replace(/^#\s*/, "")
      .replace(/\[([^\]]+)\]/g, "$1");

    try {
      const controller = new AbortController();
      abortRef.current = controller;

      const blob = await fetchTTSWithRetry(cleanText, controller.signal);
      const url = URL.createObjectURL(blob);

      if (!isPlayingRef.current) {
        URL.revokeObjectURL(url);
        return;
      }

      if (audioRef.current) {
        audioRef.current.pause();
      }

      const audio = new Audio(url);
      audio.playbackRate = rateRef.current;
      audioRef.current = audio;

      audio.onended = () => {
        URL.revokeObjectURL(url);
        if (isPlayingRef.current) {
          const next = currentIndexRef.current + 1;
          currentIndexRef.current = next;
          setCurrentVerseIndex(next);
          setTimeout(() => {
            speakVerseRef.current(next);
          }, 150);
        }
      };

      audio.onerror = () => {
        URL.revokeObjectURL(url);
        if (isPlayingRef.current) {
          const next = currentIndexRef.current + 1;
          currentIndexRef.current = next;
          setCurrentVerseIndex(next);
          setTimeout(() => {
            speakVerseRef.current(next);
          }, 500);
        }
      };

      setCurrentVerseIndex(index);
      currentIndexRef.current = index;
      await audio.play();
    } catch (e: any) {
      if (e.name === "AbortError") return;
      console.error("TTS error:", e);
      if (isPlayingRef.current) {
        const next = currentIndexRef.current + 1;
        currentIndexRef.current = next;
        setCurrentVerseIndex(next);
        setTimeout(() => {
          speakVerseRef.current(next);
        }, 1000);
      }
    }
  };

  const play = useCallback((fromIndex?: number) => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    const startIdx = fromIndex ?? 0;
    setIsPlaying(true);
    setIsPaused(false);
    isPlayingRef.current = true;
    currentIndexRef.current = startIdx;
    setCurrentVerseIndex(startIdx);
    speakVerseRef.current(startIdx);
  }, []);

  const pause = useCallback(() => {
    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
      setIsPaused(true);
    }
  }, []);

  const resume = useCallback(() => {
    if (audioRef.current && audioRef.current.paused) {
      audioRef.current.play();
      setIsPaused(false);
    }
  }, []);

  const togglePlayPause = useCallback(() => {
    if (!isPlaying) {
      play(0);
    } else if (isPaused) {
      resume();
    } else {
      pause();
    }
  }, [isPlaying, isPaused, play, pause, resume]);

  const speakSingle = useCallback(async (verseIndex: number) => {
    abortRef.current?.abort();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }

    const v = versesRef.current;
    if (!v || verseIndex < 0 || verseIndex >= v.length) return;

    const cleanText = v[verseIndex].text
      .replace(/^#\s*/, "")
      .replace(/\[([^\]]+)\]/g, "$1");

    setIsPlaying(true);
    setIsPaused(false);
    isPlayingRef.current = false;
    setCurrentVerseIndex(verseIndex);
    currentIndexRef.current = verseIndex;

    try {
      const controller = new AbortController();
      abortRef.current = controller;

      const blob = await fetchTTSWithRetry(cleanText, controller.signal);
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.playbackRate = rateRef.current;
      audioRef.current = audio;

      audio.onended = () => {
        URL.revokeObjectURL(url);
        setIsPlaying(false);
        setIsPaused(false);
        setCurrentVerseIndex(-1);
        isPlayingRef.current = false;
        currentIndexRef.current = -1;
      };

      audio.onerror = () => {
        URL.revokeObjectURL(url);
        stopPlayback();
      };

      await audio.play();
    } catch (e: any) {
      if (e.name === "AbortError") return;
      console.error("TTS error:", e);
      stopPlayback();
    }
  }, [stopPlayback]);

  return {
    isPlaying,
    isPaused,
    currentVerseIndex,
    rate,
    setRate,
    play,
    pause,
    resume,
    stop: stopPlayback,
    togglePlayPause,
    speakSingle,
  };
}
