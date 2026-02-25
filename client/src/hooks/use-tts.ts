import { useState, useEffect, useCallback, useRef } from "react";

export interface TTSState {
  isPlaying: boolean;
  isPaused: boolean;
  currentVerseIndex: number;
  voices: SpeechSynthesisVoice[];
  selectedVoice: SpeechSynthesisVoice | null;
  rate: number;
}

export function useTTS(verses: { id: number; verse: number; text: string }[] | undefined) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentVerseIndex, setCurrentVerseIndex] = useState(-1);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(0.85);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const versesRef = useRef(verses);
  const currentIndexRef = useRef(-1);
  const isPlayingRef = useRef(false);

  versesRef.current = verses;

  useEffect(() => {
    const loadVoices = () => {
      const available = speechSynthesis.getVoices();
      if (available.length > 0) {
        setVoices(available);
        const english = available.filter(v => v.lang.startsWith("en"));
        const preferred = english.find(v => v.name.includes("Aaron")) ||
                          english.find(v => v.name.includes("James")) ||
                          english.find(v => /\bMale\b/i.test(v.name) && /deep|bass|baritone/i.test(v.name)) ||
                          english.find(v => /\bMale\b/i.test(v.name)) ||
                          english.find(v => v.name.includes("Daniel")) ||
                          english.find(v => v.name.includes("David")) ||
                          english.find(v => v.name.includes("Fred")) ||
                          english.find(v => v.name.includes("Google US English")) ||
                          english[0] ||
                          available[0];
        setSelectedVoice(prev => prev || preferred || null);
      }
    };

    loadVoices();
    speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => {
      speechSynthesis.removeEventListener("voiceschanged", loadVoices);
    };
  }, []);

  useEffect(() => {
    return () => {
      speechSynthesis.cancel();
    };
  }, []);

  useEffect(() => {
    stop();
  }, [verses]);

  const speakVerse = useCallback((index: number) => {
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

    const utter = new SpeechSynthesisUtterance(cleanText);
    if (selectedVoice) utter.voice = selectedVoice;
    utter.rate = rate;
    utter.pitch = pitch;

    utter.onend = () => {
      if (isPlayingRef.current) {
        const next = currentIndexRef.current + 1;
        currentIndexRef.current = next;
        setCurrentVerseIndex(next);
        speakVerse(next);
      }
    };

    utter.onerror = (e) => {
      if (e.error !== "canceled") {
        setIsPlaying(false);
        setIsPaused(false);
        isPlayingRef.current = false;
      }
    };

    utteranceRef.current = utter;
    setCurrentVerseIndex(index);
    currentIndexRef.current = index;
    speechSynthesis.speak(utter);
  }, [selectedVoice, rate, pitch]);

  const play = useCallback((fromIndex?: number) => {
    speechSynthesis.cancel();
    const startIdx = fromIndex ?? 0;
    setIsPlaying(true);
    setIsPaused(false);
    isPlayingRef.current = true;
    currentIndexRef.current = startIdx;
    setCurrentVerseIndex(startIdx);

    setTimeout(() => speakVerse(startIdx), 50);
  }, [speakVerse]);

  const pause = useCallback(() => {
    if (speechSynthesis.speaking) {
      speechSynthesis.pause();
      setIsPaused(true);
    }
  }, []);

  const resume = useCallback(() => {
    if (speechSynthesis.paused) {
      speechSynthesis.resume();
      setIsPaused(false);
    }
  }, []);

  const stop = useCallback(() => {
    speechSynthesis.cancel();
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

  const speakSingle = useCallback((verseIndex: number) => {
    speechSynthesis.cancel();
    const v = versesRef.current;
    if (!v || verseIndex < 0 || verseIndex >= v.length) return;

    const cleanText = v[verseIndex].text
      .replace(/^#\s*/, "")
      .replace(/\[([^\]]+)\]/g, "$1");

    const utter = new SpeechSynthesisUtterance(cleanText);
    if (selectedVoice) utter.voice = selectedVoice;
    utter.rate = rate;
    utter.pitch = pitch;

    setIsPlaying(true);
    setIsPaused(false);
    isPlayingRef.current = false;
    setCurrentVerseIndex(verseIndex);
    currentIndexRef.current = verseIndex;

    utter.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
      setCurrentVerseIndex(-1);
      isPlayingRef.current = false;
      currentIndexRef.current = -1;
    };

    utter.onerror = (e) => {
      if (e.error !== "canceled") {
        setIsPlaying(false);
        setIsPaused(false);
        isPlayingRef.current = false;
      }
    };

    utteranceRef.current = utter;
    setTimeout(() => speechSynthesis.speak(utter), 50);
  }, [selectedVoice, rate, pitch]);

  return {
    isPlaying,
    isPaused,
    currentVerseIndex,
    voices,
    selectedVoice,
    rate,
    pitch,
    setSelectedVoice,
    setRate,
    setPitch,
    play,
    pause,
    resume,
    stop,
    togglePlayPause,
    speakSingle,
  };
}
