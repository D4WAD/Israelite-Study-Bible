import { useState, useEffect, useCallback, useRef } from "react";

export interface TTSState {
  isPlaying: boolean;
  isPaused: boolean;
  currentVerseIndex: number;
  rate: number;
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
  const abortRef = useRef<AbortController | null>(null);

  versesRef.current = verses;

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
    stop();
  }, [verses]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  }, [rate]);

  const speakVerse = useCallback(async (index: number) => {
    const v = versesRef.current;
    if (!v || index >= v.length || index < 0) {
      setIsPlaying(false);
      setIsPaused(false);
      setCurrentVerseIndex(-1);
      isPlayingRef.current = false;
      currentIndexRef.current = -1;
      return;
    }

    const cleanText = v[index].text
      .replace(/^#\s*/, "")
      .replace(/\[([^\]]+)\]/g, "$1");

    try {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const response = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: cleanText }),
        signal: controller.signal,
      });

      if (!response.ok) throw new Error("TTS request failed");

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      if (audioRef.current) {
        audioRef.current.pause();
      }

      const audio = new Audio(url);
      audio.playbackRate = rate;
      audioRef.current = audio;

      audio.onended = () => {
        URL.revokeObjectURL(url);
        if (isPlayingRef.current) {
          const next = currentIndexRef.current + 1;
          currentIndexRef.current = next;
          setCurrentVerseIndex(next);
          speakVerse(next);
        }
      };

      audio.onerror = () => {
        URL.revokeObjectURL(url);
        setIsPlaying(false);
        setIsPaused(false);
        isPlayingRef.current = false;
      };

      setCurrentVerseIndex(index);
      currentIndexRef.current = index;
      await audio.play();
    } catch (e: any) {
      if (e.name === "AbortError") return;
      console.error("TTS error:", e);
      setIsPlaying(false);
      setIsPaused(false);
      isPlayingRef.current = false;
    }
  }, [rate]);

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
    speakVerse(startIdx);
  }, [speakVerse]);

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

  const stop = useCallback(() => {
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

      const response = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: cleanText }),
        signal: controller.signal,
      });

      if (!response.ok) throw new Error("TTS request failed");

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.playbackRate = rate;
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
        setIsPlaying(false);
        setIsPaused(false);
        isPlayingRef.current = false;
      };

      await audio.play();
    } catch (e: any) {
      if (e.name === "AbortError") return;
      console.error("TTS error:", e);
      setIsPlaying(false);
      setIsPaused(false);
      isPlayingRef.current = false;
    }
  }, [rate]);

  return {
    isPlaying,
    isPaused,
    currentVerseIndex,
    rate,
    setRate,
    play,
    pause,
    resume,
    stop,
    togglePlayPause,
    speakSingle,
  };
}
