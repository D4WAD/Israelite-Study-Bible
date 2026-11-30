import { customResponseFetch as fetch } from "@workspace/api-client-react";
import { createContext, useContext, useState, useCallback, useRef, useEffect } from "react";
import type { TTSVoice } from "@/hooks/use-tts";

type AudioPlayerState = {
  isPlaying: boolean;
  isPaused: boolean;
  currentVerseIndex: number;
  bookName: string;
  chapter: number;
  verses: { id: number; verse: number; text: string }[] | null;
  rate: number;
  voice: TTSVoice;
  isSpanish: boolean;
};

type AudioPlayerContextType = {
  state: AudioPlayerState;
  startPlayback: (params: {
    verses: { id: number; verse: number; text: string }[];
    bookName: string;
    chapter: number;
    isSpanish: boolean;
    fromIndex?: number;
    onChapterComplete?: () => void;
  }) => void;
  stopPlayback: () => void;
  pause: () => void;
  resume: () => void;
  togglePlayPause: () => void;
  speakSingle: (index: number) => void;
  setRate: (rate: number) => void;
  setVoice: (voice: TTSVoice) => void;
  setOnChapterComplete: (fn: (() => void) | undefined) => void;
  updateVerses: (verses: { id: number; verse: number; text: string }[], bookName: string, chapter: number) => void;
};

const AudioPlayerContext = createContext<AudioPlayerContextType | null>(null);

export function useAudioPlayer() {
  const ctx = useContext(AudioPlayerContext);
  if (!ctx) throw new Error("useAudioPlayer must be used within AudioPlayerProvider");
  return ctx;
}

function cleanVerseText(text: string): string {
  return text
    .replace(/^#\s*/, "")
    .replace(/\[([^\]]+)\]/g, "$1")
    .replace(/\w+\s*\(([^)]+)\)/g, "$1")
    .replace(/YAHAWASHI/g, "Yaha-wa-shy")
    .replace(/Yahawashi/g, "Yaha-wa-shy")
    .replace(/HaMashiach/g, "Ha-Ma-shee-akh")
    .replace(/\bYahawah\b/g, "Yah-haw-ah")
    .replace(/Ahlahayam/g, "Ah-la-ha-yam")
    .replace(/ahlahayam/g, "ah-la-ha-yam")
    .replace(/Ahlawah/g, "Ah-law-ah")
    .replace(/ahlawah/g, "ah-law-ah")
    .replace(/Yasharahlites/g, "Ya-sha-rah-lites")
    .replace(/Yasharahlite/g, "Ya-sha-rah-lite")
    .replace(/Yasharahla/g, "Ya-sha-rah-la")
    .replace(/Yahawadah/g, "Ya-how-ah-dah")
    .replace(/Ahparyam/g, "Ah-par-yam")
    .replace(/Nachamayah/g, "Na-cha-ma-yah")
    .replace(/Shamawala/g, "Sha-ma-wa-la")
    .replace(/Bara'ahshayath/g, "Ba-ra ah-sha-yath")
    .replace(/Shamawath/g, "Sha-ma-wath")
    .replace(/Wayaqara/g, "Wa-ya-qa-ra")
    .replace(/Bamadabar/g, "Ba-ma-da-bar")
    .replace(/Dabarayam/g, "Da-ba-ra-yam")
    .replace(/Malakyam/g, "Ma-lak-yam")
    .replace(/Qahalatha/g, "Qa-ha-la-tha")
    .replace(/Mashayawa/g, "Ma-sha-ya-wa")
    .replace(/Zamayar/g, "Za-ma-yar")
    .replace(/Asathar/g, "A-sa-thar")
    .replace(/Ayawab/g, "A-ya-wab")
    .replace(/Raiwath/g, "Rai-wath")
    .replace(/Palayal/g, "Pa-la-yal")
    .replace(/Izara/g, "I-za-ra")
    .replace(/Shalamah/g, "Sha-la-mah")
    .replace(/Tazayawan/g, "Ta-za-ya-wan")
    .replace(/Yarawasalam/g, "Ya-ra-wa-sa-lam")
    .replace(/Yaiqab/g, "Yai-qwab")
    .replace(/Dawad/g, "Da-wad")
    .replace(/Yawam/g, "Ya-wam")
    .replace(/Abaraham/g, "A-ba-ra-ham")
    .replace(/Abaram/g, "A-ba-ram")
    .replace(/Mashah/g, "Ma-shah")
    .replace(/Chawah/g, "Cha-wah")
    .replace(/Chanawak/g, "Cha-na-wak")
    .replace(/Shalacha/g, "Sha-la-cha")
    .replace(/Qayan/g, "Qa-yan")
    .replace(/Habal/g, "Ha-bal")
    .replace(/Shath/g, "Shath")
    .replace(/Anawasha/g, "A-na-wa-sha")
    .replace(/Chaim/g, "Cha-eem")
    .replace(/Iyalam/g, "I-ya-lam")
    .replace(/Ahdawam/g, "Ah-da-wam")
    .replace(/Ahshawar/g, "Ah-sha-war")
    .replace(/Ahram/g, "Ah-ram")
    .replace(/Ahrapakashara/g, "Ah-ra-pa-ka-sha-ra")
    .replace(/Kawash/g, "Ka-wash")
    .replace(/Matazarayam/g, "Ma-ta-za-ra-yam")
    .replace(/Payat/g, "Pa-yat")
    .replace(/Kanain/g, "Ka-na-in")
    .replace(/Bamarawad/g, "Ba-ma-ra-wad")
    .replace(/Ibar/g, "I-bar")
    .replace(/Sharay/g, "Sha-riy")
    .replace(/Sharah/g, "Sha-rah")
    .replace(/Yatazachaq/g, "Yah-ta-zok")
    .replace(/Yawachanan/g, "Ya-wa-cha-nan")
    .replace(/Iyarad/g, "I-ya-rad")
    .replace(/Yapath/g, "Ya-path")
    .replace(/Lawad/g, "La-wad")
    .replace(/Sha'ahwala/g, "Sha-ah-wa-la")
    .replace(/Shalamah/g, "Sha-law-mawn")
    .replace(/Alayah\b/g, "A-la-yah")
    .replace(/Alayasha/g, "A-la-ya-sha")
    .replace(/Alayazar/g, "A-la-ya-zar")
    .replace(/Yashiyah\b/g, "Ya-shi-yah")
    .replace(/Yaramayah/g, "Ya-ra-ma-yah")
    .replace(/Yachazaqahla/g, "Ya-cha-za-qah-la")
    .replace(/Danayahla/g, "Da-na-yah-la")
    .replace(/Hawashi'a/g, "Ha-wa-shi-ah")
    .replace(/Hawashi\b/g, "Ha-wa-shi")
    .replace(/Yawahla/g, "Ya-wah-la")
    .replace(/Imayas/g, "I-ma-yas")
    .replace(/Ibadayahaw/g, "I-ba-da-ya-haw")
    .replace(/Yawanah/g, "Ya-wa-nah")
    .replace(/Mayakah/g, "Ma-ya-kah")
    .replace(/Nachawam/g, "Na-cha-wam")
    .replace(/Chabaqawaq/g, "Cha-ba-qa-waq")
    .replace(/Tazapanayah/g, "Ta-za-pa-na-yah")
    .replace(/Chagag/g, "Cha-gag")
    .replace(/Zakarayah/g, "Za-ka-ra-yah")
    .replace(/Mala'akaya/g, "Ma-la-ah-ka-ya")
    .replace(/Aharawan/g, "A-ha-ra-wan")
    .replace(/Yawasap/g, "Ya-wa-sap")
    .replace(/Banyaman/g, "Ban-ya-man")
    .replace(/Rawaban/g, "Ra-wa-ban")
    .replace(/Shamayawan/g, "Sha-ma-ya-wan")
    .replace(/Lawy/g, "Law-y")
    .replace(/Naphataly/g, "Na-pha-ta-ly")
    .replace(/Ashar/g, "A-shar")
    .replace(/Zabalawan/g, "Za-ba-la-wan")
    .replace(/Manashah/g, "Ma-na-shah")
    .replace(/Chazaqayah/g, "Cha-za-qa-yah")
    .replace(/Yashayahaw/g, "Ya-sha-ya-haw")
    .replace(/Yahawashapat/g, "Ya-how-ah-sha-pat")
    .replace(/Rachabam/g, "Ra-cha-bam")
    .replace(/Yarabam/g, "Ya-ra-bam")
    .replace(/Achab/g, "A-chab")
    .replace(/Yahawayaqaym/g, "Ya-how-ah-ya-qaym")
    .replace(/Yakanyah/g, "Ya-kan-yah")
    .replace(/Tsadaqayah/g, "Tsa-da-qa-yah")
    .replace(/Yahawachaz/g, "Ya-how-ah-chaz")
    .replace(/Athalyah/g, "A-thal-yah")
    .replace(/Achazayah/g, "A-cha-za-yah")
    .replace(/Amatsayah/g, "A-mat-sa-yah")
    .replace(/Azayah/g, "A-za-yah")
    .replace(/Yawram/g, "Yaw-ram")
    .replace(/Yawash/g, "Ya-wash")
    .replace(/Yahaw\b/g, "Ya-haw")
    .replace(/Amary/g, "A-ma-ry")
    .replace(/Ba'asha/g, "Ba-ah-sha")
    .replace(/Paqachayah/g, "Pa-qa-cha-yah")
    .replace(/Paqach/g, "Pa-qach")
    .replace(/Manacham/g, "Ma-na-cham")
    .replace(/Chalaqayah/g, "Cha-la-qa-yah")
    .replace(/Yahawayada/g, "Ya-how-ah-ya-da")
    .replace(/Yawtham/g, "Yaw-tham")
    .replace(/Achaz\b/g, "A-chaz")
    .replace(/Abayah/g, "A-ba-yah")
    .replace(/Zamary/g, "Za-ma-ry")
    .replace(/Shalawm\b/g, "Sha-lawm")
    .replace(/Amawn/g, "A-mawn")
    .replace(/Nadab/g, "Na-dab")
    .replace(/Alah\b/g, "A-lah")
    .replace(/Shamayah/g, "Sha-ma-yah")
    .replace(/Azarayah/g, "A-za-ra-yah")
    .replace(/Chananay/g, "Cha-na-nay")
    .replace(/Achayah/g, "A-cha-yah")
    .replace(/Yachazayala/g, "Ya-cha-za-ya-la")
    .replace(/Mayakayah/g, "Ma-ya-ka-yah")
    .replace(/Tsadawq/g, "Tsa-dawq")
    .replace(/Abaythar/g, "A-bayt-har")
    .replace(/Achaymalak/g, "A-chay-ma-lak")
    .replace(/Arawayah/g, "A-ra-wa-yah")
    .replace(/Sarayah/g, "Sa-ra-yah")
    .replace(/Yashashakar/g, "Ya-sha-sha-kar");
}

function cleanSpanishVerseText(text: string): string {
  return text
    .replace(/^#\s*/, "")
    .replace(/\[([^\]]+)\]/g, "$1")
    .replace(/\w+\s*\(([^)]+)\)/g, "$1")
    .replace(/YAHAWASHI/g, "Yaha-wa-shy")
    .replace(/Yahawashi/g, "Yaha-wa-shy")
    .replace(/HaMashiach/g, "Ha-Ma-shee-akh")
    .replace(/\bYahawah\b/g, "Yah-haw-ah")
    .replace(/Ahlahayam/g, "Ah-la-ha-yam")
    .replace(/ahlahayam/g, "ah-la-ha-yam")
    .replace(/Ahlawah/g, "Ah-law-ah")
    .replace(/ahlawah/g, "ah-law-ah")
    .replace(/Yasharahlitas/g, "Ya-sha-rah-litas")
    .replace(/Yasharahlita/g, "Ya-sha-rah-lita")
    .replace(/Yasharahla/g, "Ya-sha-rah-la")
    .replace(/Yahawadah/g, "Ya-how-ah-dah")
    .replace(/Ahparyam/g, "Ah-par-yam")
    .replace(/Nachamayah/g, "Na-cha-ma-yah")
    .replace(/Yatazachaq/g, "Yah-ta-zok")
    .replace(/Shalamah/g, "Sha-la-mah")
    .replace(/Tazayawan/g, "Ta-za-ya-wan")
    .replace(/Yarawasalam/g, "Ya-ra-wa-sa-lam")
    .replace(/Yaiqab/g, "Yai-qwab")
    .replace(/Dawad/g, "Da-wad")
    .replace(/Abaraham/g, "A-ba-ra-ham")
    .replace(/Abaram/g, "A-ba-ram")
    .replace(/Mashah/g, "Ma-shah")
    .replace(/Chawah/g, "Cha-wah")
    .replace(/Chanawak/g, "Cha-na-wak")
    .replace(/Qayan/g, "Qa-yan")
    .replace(/Habal/g, "Ha-bal")
    .replace(/Shath/g, "Shath")
    .replace(/Sham\b/g, "Sham")
    .replace(/Chaim/g, "Cha-eem")
    .replace(/Ahdawam/g, "Ah-da-wam")
    .replace(/Yawachanan/g, "Ya-wa-cha-nan")
    .replace(/Izara/g, "I-za-ra")
    .replace(/Asathar/g, "A-sa-thar")
    .replace(/Ayawab/g, "A-ya-wab")
    .replace(/Sharay/g, "Sha-riy")
    .replace(/Sharah/g, "Sha-rah")
    .replace(/Sha'ahwala/g, "Sha-ah-wa-la")
    .replace(/Shalamah/g, "Sha-law-mawn")
    .replace(/Alayah\b/g, "A-la-yah")
    .replace(/Alayasha/g, "A-la-ya-sha")
    .replace(/Alayazar/g, "A-la-ya-zar")
    .replace(/Yashiyah\b/g, "Ya-shi-yah")
    .replace(/Yaramayah/g, "Ya-ra-ma-yah")
    .replace(/Yachazaqahla/g, "Ya-cha-za-qah-la")
    .replace(/Danayahla/g, "Da-na-yah-la")
    .replace(/Hawashi'a/g, "Ha-wa-shi-ah")
    .replace(/Hawashi\b/g, "Ha-wa-shi")
    .replace(/Yawahla/g, "Ya-wah-la")
    .replace(/Imayas/g, "I-ma-yas")
    .replace(/Ibadayahaw/g, "I-ba-da-ya-haw")
    .replace(/Yawanah/g, "Ya-wa-nah")
    .replace(/Mayakah/g, "Ma-ya-kah")
    .replace(/Nachawam/g, "Na-cha-wam")
    .replace(/Chabaqawaq/g, "Cha-ba-qa-waq")
    .replace(/Tazapanayah/g, "Ta-za-pa-na-yah")
    .replace(/Chagag/g, "Cha-gag")
    .replace(/Zakarayah/g, "Za-ka-ra-yah")
    .replace(/Mala'akaya/g, "Ma-la-ah-ka-ya")
    .replace(/Aharawan/g, "A-ha-ra-wan")
    .replace(/Yawasap/g, "Ya-wa-sap")
    .replace(/Banyaman/g, "Ban-ya-man")
    .replace(/Rawaban/g, "Ra-wa-ban")
    .replace(/Shamayawan/g, "Sha-ma-ya-wan")
    .replace(/Shamawala/g, "Sha-ma-wa-la")
    .replace(/Lawy/g, "Law-y")
    .replace(/Naphataly/g, "Na-pha-ta-ly")
    .replace(/Ashar/g, "A-shar")
    .replace(/Zabalawan/g, "Za-ba-la-wan")
    .replace(/Manashah/g, "Ma-na-shah")
    .replace(/Chazaqayah/g, "Cha-za-qa-yah")
    .replace(/Yashayahaw/g, "Ya-sha-ya-haw")
    .replace(/Yahawashapat/g, "Ya-how-ah-sha-pat")
    .replace(/Rachabam/g, "Ra-cha-bam")
    .replace(/Yarabam/g, "Ya-ra-bam")
    .replace(/Achab/g, "A-chab")
    .replace(/Yahawayaqaym/g, "Ya-how-ah-ya-qaym")
    .replace(/Yakanyah/g, "Ya-kan-yah")
    .replace(/Tsadaqayah/g, "Tsa-da-qa-yah")
    .replace(/Yahawachaz/g, "Ya-how-ah-chaz")
    .replace(/Athalyah/g, "A-thal-yah")
    .replace(/Achazayah/g, "A-cha-za-yah")
    .replace(/Amatsayah/g, "A-mat-sa-yah")
    .replace(/Azayah/g, "A-za-yah")
    .replace(/Yawram/g, "Yaw-ram")
    .replace(/Yawash/g, "Ya-wash")
    .replace(/Yahaw\b/g, "Ya-haw")
    .replace(/Amary/g, "A-ma-ry")
    .replace(/Ba'asha/g, "Ba-ah-sha")
    .replace(/Paqachayah/g, "Pa-qa-cha-yah")
    .replace(/Paqach/g, "Pa-qach")
    .replace(/Manacham/g, "Ma-na-cham")
    .replace(/Chalaqayah/g, "Cha-la-qa-yah")
    .replace(/Yahawayada/g, "Ya-how-ah-ya-da")
    .replace(/Yawtham/g, "Yaw-tham")
    .replace(/Achaz\b/g, "A-chaz")
    .replace(/Abayah/g, "A-ba-yah")
    .replace(/Zamary/g, "Za-ma-ry")
    .replace(/Shalawm\b/g, "Sha-lawm")
    .replace(/Amawn/g, "A-mawn")
    .replace(/Nadab/g, "Na-dab")
    .replace(/Alah\b/g, "A-lah")
    .replace(/Shamayah/g, "Sha-ma-yah")
    .replace(/Azarayah/g, "A-za-ra-yah")
    .replace(/Chananay/g, "Cha-na-nay")
    .replace(/Achayah/g, "A-cha-yah")
    .replace(/Yachazayala/g, "Ya-cha-za-ya-la")
    .replace(/Mayakayah/g, "Ma-ya-ka-yah")
    .replace(/Tsadawq/g, "Tsa-dawq")
    .replace(/Abaythar/g, "A-bayt-har")
    .replace(/Achaymalak/g, "A-chay-ma-lak")
    .replace(/Arawayah/g, "A-ra-wa-yah")
    .replace(/Sarayah/g, "Sa-ra-yah")
    .replace(/Yashashakar/g, "Ya-sha-sha-kar");
}

function cleanBookNameForTTS(name: string): string {
  return cleanVerseText(
    name
      .replace(/^1\s/, "1st ")
      .replace(/^2\s/, "2nd ")
      .replace(/^3\s/, "3rd ")
      .replace(/^4\s/, "4th ")
  ).trim();
}

async function fetchTTSWithRetry(
  text: string,
  signal: AbortSignal,
  voice: TTSVoice = "onyx",
  retries = 2,
  lang: string = "en"
): Promise<Blob> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const response = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, voice, lang }),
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

export function AudioPlayerProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AudioPlayerState>({
    isPlaying: false,
    isPaused: false,
    currentVerseIndex: -1,
    bookName: "",
    chapter: 1,
    verses: null,
    rate: (() => {
      try {
        const saved = localStorage.getItem("isb_tts_rate");
        if (saved) { const p = parseFloat(saved); if (!isNaN(p) && p >= 0.5 && p <= 2) return p; }
      } catch {}
      return 1;
    })(),
    voice: (() => {
      try {
        const saved = localStorage.getItem("isb_tts_voice");
        if (saved && ["alloy", "echo", "fable", "onyx", "nova", "shimmer"].includes(saved)) return saved as TTSVoice;
      } catch {}
      return "onyx" as TTSVoice;
    })(),
    isSpanish: false,
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const versesRef = useRef<{ id: number; verse: number; text: string }[] | null>(null);
  const currentIndexRef = useRef(-1);
  const isPlayingRef = useRef(false);
  const rateRef = useRef(state.rate);
  const voiceRef = useRef<TTSVoice>(state.voice);
  const isSpanishRef = useRef(state.isSpanish);
  const abortRef = useRef<AbortController | null>(null);
  const prefetchAbortRef = useRef<AbortController | null>(null);
  const currentBlobUrlRef = useRef<string | null>(null);
  const endedHandledRef = useRef(false);
  const listenersRef = useRef<{ ended?: () => void; timeupdate?: () => void; error?: () => void }>({});
  const prefetchedRef = useRef<{ index: number; url: string } | null>(null);
  const onChapterCompleteRef = useRef<(() => void) | undefined>(undefined);
  const waitingForNextChapterRef = useRef(false);
  const waitingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bookNameRef = useRef("");
  const chapterRef = useRef(1);
  const lastAnnouncedKeyRef = useRef("");
  const speakVerseRef = useRef<(index: number, skipAnnounce?: boolean) => void>(() => {});
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);
  const silentAudioRef = useRef<HTMLAudioElement | null>(null);
  const silentIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  rateRef.current = state.rate;
  voiceRef.current = state.voice;
  isSpanishRef.current = state.isSpanish;

  const getOrCreateAudio = useCallback(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
    }
    return audioRef.current;
  }, []);

  const cleanupBlobUrl = useCallback(() => {
    if (currentBlobUrlRef.current) {
      URL.revokeObjectURL(currentBlobUrlRef.current);
      currentBlobUrlRef.current = null;
    }
  }, []);

  const cleanupPrefetch = useCallback(() => {
    prefetchAbortRef.current?.abort();
    if (prefetchedRef.current) {
      URL.revokeObjectURL(prefetchedRef.current.url);
      prefetchedRef.current = null;
    }
  }, []);

  const prefetchNext = useCallback((nextIndex: number) => {
    const v = versesRef.current;
    if (!v || nextIndex >= v.length || nextIndex < 0) return;
    if (!isPlayingRef.current) return;
    if (prefetchedRef.current?.index === nextIndex) return;

    prefetchAbortRef.current?.abort();
    const controller = new AbortController();
    prefetchAbortRef.current = controller;

    const cleanText = isSpanishRef.current ? cleanSpanishVerseText(v[nextIndex].text) : cleanVerseText(v[nextIndex].text);
    const lang = isSpanishRef.current ? "es" : "en";
    fetchTTSWithRetry(cleanText, controller.signal, voiceRef.current, 2, lang)
      .then((blob) => {
        if (controller.signal.aborted) return;
        if (prefetchedRef.current) URL.revokeObjectURL(prefetchedRef.current.url);
        prefetchedRef.current = { index: nextIndex, url: URL.createObjectURL(blob) };
      })
      .catch(() => {});
  }, []);

  const stopPlayback = useCallback(() => {
    abortRef.current?.abort();
    cleanupPrefetch();
    waitingForNextChapterRef.current = false;
    if (waitingTimeoutRef.current) { clearTimeout(waitingTimeoutRef.current); waitingTimeoutRef.current = null; }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.removeAttribute("src");
    }
    cleanupBlobUrl();
    isPlayingRef.current = false;
    currentIndexRef.current = -1;
    lastAnnouncedKeyRef.current = "";
    setState(s => ({ ...s, isPlaying: false, isPaused: false, currentVerseIndex: -1, verses: null, bookName: "", chapter: 1 }));
  }, [cleanupBlobUrl, cleanupPrefetch]);

  const playVerseAudio = useCallback((url: string, index: number) => {
    cleanupBlobUrl();
    currentBlobUrlRef.current = url;

    const audio = getOrCreateAudio();
    endedHandledRef.current = false;

    const onEnded = () => {
      if (endedHandledRef.current) return;
      endedHandledRef.current = true;
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      if (isPlayingRef.current) {
        const next = currentIndexRef.current + 1;
        currentIndexRef.current = next;
        setState(s => ({ ...s, currentVerseIndex: next }));
        speakVerseRef.current(next);
      }
    };

    const onTimeUpdate = () => {
      if (endedHandledRef.current) return;
      if (audio.duration > 0 && audio.currentTime >= audio.duration - 0.05) onEnded();
    };

    const onError = () => {
      if (endedHandledRef.current) return;
      endedHandledRef.current = true;
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("error", onError);
      cleanupBlobUrl();
      if (isPlayingRef.current) {
        const next = currentIndexRef.current + 1;
        currentIndexRef.current = next;
        setState(s => ({ ...s, currentVerseIndex: next }));
        setTimeout(() => speakVerseRef.current(next), 300);
      }
    };

    if (listenersRef.current.ended) audio.removeEventListener("ended", listenersRef.current.ended);
    if (listenersRef.current.timeupdate) audio.removeEventListener("timeupdate", listenersRef.current.timeupdate);
    if (listenersRef.current.error) audio.removeEventListener("error", listenersRef.current.error);
    listenersRef.current = { ended: onEnded, timeupdate: onTimeUpdate, error: onError };

    audio.addEventListener("ended", onEnded);
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("error", onError);

    audio.src = url;
    audio.playbackRate = rateRef.current;
    currentIndexRef.current = index;
    setState(s => ({ ...s, currentVerseIndex: index }));
    audio.play().then(() => { audio.playbackRate = rateRef.current; }).catch((e) => {
      if (e.name !== "AbortError") onError();
    });

    prefetchNext(index + 1);
  }, [getOrCreateAudio, cleanupBlobUrl, prefetchNext]);

  const playAnnouncement = useCallback(async (text: string): Promise<void> => {
    if (!isPlayingRef.current) return;
    try {
      const controller = new AbortController();
      abortRef.current = controller;
      const lang = isSpanishRef.current ? "es" : "en";
      const blob = await fetchTTSWithRetry(text, controller.signal, voiceRef.current, 2, lang);
      if (!isPlayingRef.current) return;
      const url = URL.createObjectURL(blob);
      return new Promise<void>((resolve) => {
        const audio = getOrCreateAudio();
        cleanupBlobUrl();
        currentBlobUrlRef.current = url;

        const cleanup = () => {
          audio.removeEventListener("ended", onDone);
          audio.removeEventListener("error", onDone);
          audio.removeEventListener("timeupdate", onTU);
        };
        const onDone = () => { cleanup(); resolve(); };
        const onTU = () => {
          if (audio.duration > 0 && audio.currentTime >= audio.duration - 0.05) onDone();
        };

        if (listenersRef.current.ended) audio.removeEventListener("ended", listenersRef.current.ended);
        if (listenersRef.current.timeupdate) audio.removeEventListener("timeupdate", listenersRef.current.timeupdate);
        if (listenersRef.current.error) audio.removeEventListener("error", listenersRef.current.error);
        listenersRef.current = {};

        audio.addEventListener("ended", onDone);
        audio.addEventListener("error", onDone);
        audio.addEventListener("timeupdate", onTU);
        audio.src = url;
        audio.playbackRate = rateRef.current;
        audio.play().then(() => { audio.playbackRate = rateRef.current; }).catch(() => { cleanup(); resolve(); });
      });
    } catch (e: any) {
      if (e.name === "AbortError") return;
    }
  }, [getOrCreateAudio, cleanupBlobUrl]);

  speakVerseRef.current = async (index: number, skipAnnounce?: boolean) => {
    const v = versesRef.current;
    if (!v || index >= v.length || index < 0) {
      if (isPlayingRef.current && onChapterCompleteRef.current) {
        cleanupPrefetch();
        waitingForNextChapterRef.current = true;
        if (waitingTimeoutRef.current) clearTimeout(waitingTimeoutRef.current);
        waitingTimeoutRef.current = setTimeout(() => {
          if (waitingForNextChapterRef.current) {
            waitingForNextChapterRef.current = false;
            stopPlayback();
          }
        }, 15000);
        onChapterCompleteRef.current();
      } else {
        stopPlayback();
      }
      return;
    }

    if (!isPlayingRef.current) return;

    if (index === 0 && !skipAnnounce && bookNameRef.current) {
      const chapterKey = `${bookNameRef.current}:${chapterRef.current}`;
      if (lastAnnouncedKeyRef.current !== chapterKey) {
        lastAnnouncedKeyRef.current = chapterKey;
        const cleanName = cleanBookNameForTTS(bookNameRef.current);
        const announcementText = `${cleanName}, Chapter ${chapterRef.current}.`;
        await playAnnouncement(announcementText);
        if (!isPlayingRef.current) return;
      }
    }

    if (prefetchedRef.current?.index === index) {
      const url = prefetchedRef.current.url;
      prefetchedRef.current = null;
      playVerseAudio(url, index);
      return;
    }

    const cleanText = isSpanishRef.current ? cleanSpanishVerseText(v[index].text) : cleanVerseText(v[index].text);
    const verseLang = isSpanishRef.current ? "es" : "en";

    try {
      const controller = new AbortController();
      abortRef.current = controller;
      const blob = await fetchTTSWithRetry(cleanText, controller.signal, voiceRef.current, 2, verseLang);
      const url = URL.createObjectURL(blob);
      if (!isPlayingRef.current) { URL.revokeObjectURL(url); return; }
      playVerseAudio(url, index);
    } catch (e: any) {
      if (e.name === "AbortError") return;
      if (isPlayingRef.current) {
        const next = currentIndexRef.current + 1;
        currentIndexRef.current = next;
        setState(s => ({ ...s, currentVerseIndex: next }));
        setTimeout(() => speakVerseRef.current(next), 500);
      }
    }
  };

  useEffect(() => {
    if (state.isPlaying && "mediaSession" in navigator) {
      const displayName = bookNameRef.current.replace(/\s*\([^)]*\)\s*/g, " ").trim();
      navigator.mediaSession.metadata = new MediaMetadata({
        title: displayName ? `${displayName} - Chapter ${chapterRef.current}` : "Israelite Study Bible",
        artist: "ISB Audiobook",
        album: "Israelite Study Bible",
      });
      navigator.mediaSession.playbackState = state.isPaused ? "paused" : "playing";
      navigator.mediaSession.setActionHandler("pause", () => {
        if (audioRef.current && !audioRef.current.paused) {
          audioRef.current.pause();
          setState(s => ({ ...s, isPaused: true }));
        }
      });
      navigator.mediaSession.setActionHandler("play", () => {
        if (audioRef.current && audioRef.current.paused) {
          audioRef.current.play();
          setState(s => ({ ...s, isPaused: false }));
        }
      });
      navigator.mediaSession.setActionHandler("stop", () => stopPlayback());
    } else if ("mediaSession" in navigator) {
      navigator.mediaSession.playbackState = "none";
      navigator.mediaSession.setActionHandler("pause", null);
      navigator.mediaSession.setActionHandler("play", null);
      navigator.mediaSession.setActionHandler("stop", null);
    }
  }, [state.isPlaying, state.isPaused, stopPlayback]);

  useEffect(() => {
    const acquireWakeLock = async () => {
      if (state.isPlaying && !state.isPaused && "wakeLock" in navigator) {
        try { wakeLockRef.current = await navigator.wakeLock.request("screen"); } catch {}
      }
    };
    const releaseWakeLock = () => {
      wakeLockRef.current?.release().catch(() => {});
      wakeLockRef.current = null;
    };

    if (state.isPlaying && !state.isPaused) {
      acquireWakeLock();
      const onVisChange = () => {
        if (document.visibilityState === "visible" && isPlayingRef.current) acquireWakeLock();
      };
      document.addEventListener("visibilitychange", onVisChange);
      return () => { document.removeEventListener("visibilitychange", onVisChange); releaseWakeLock(); };
    } else {
      releaseWakeLock();
    }
  }, [state.isPlaying, state.isPaused]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = state.rate;
    try { localStorage.setItem("isb_tts_rate", String(state.rate)); } catch {}
  }, [state.rate]);

  useEffect(() => {
    try { localStorage.setItem("isb_tts_voice", state.voice); } catch {}
  }, [state.voice]);

  const startPlayback = useCallback((params: {
    verses: { id: number; verse: number; text: string }[];
    bookName: string;
    chapter: number;
    isSpanish: boolean;
    fromIndex?: number;
    onChapterComplete?: () => void;
  }) => {
    const audio = getOrCreateAudio();
    audio.pause();
    audio.removeAttribute("src");
    cleanupBlobUrl();
    cleanupPrefetch();
    waitingForNextChapterRef.current = false;

    versesRef.current = params.verses;
    bookNameRef.current = params.bookName;
    chapterRef.current = params.chapter;
    onChapterCompleteRef.current = params.onChapterComplete;

    const startIdx = params.fromIndex ?? 0;
    isPlayingRef.current = true;
    currentIndexRef.current = startIdx;

    setState(s => ({
      ...s,
      isPlaying: true,
      isPaused: false,
      currentVerseIndex: startIdx,
      bookName: params.bookName,
      chapter: params.chapter,
      verses: params.verses,
      isSpanish: params.isSpanish,
    }));

    speakVerseRef.current(startIdx);
  }, [getOrCreateAudio, cleanupBlobUrl, cleanupPrefetch]);

  const pause = useCallback(() => {
    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
      setState(s => ({ ...s, isPaused: true }));
    }
  }, []);

  const resume = useCallback(() => {
    if (audioRef.current && audioRef.current.paused) {
      audioRef.current.play();
      setState(s => ({ ...s, isPaused: false }));
    }
  }, []);

  const togglePlayPause = useCallback(() => {
    if (!isPlayingRef.current) return;
    if (audioRef.current?.paused) {
      resume();
    } else {
      pause();
    }
  }, [pause, resume]);

  const speakSingle = useCallback((index: number) => {
    if (!versesRef.current) return;
    const audio = getOrCreateAudio();
    audio.pause();
    audio.removeAttribute("src");
    cleanupBlobUrl();
    cleanupPrefetch();
    waitingForNextChapterRef.current = false;
    isPlayingRef.current = true;
    currentIndexRef.current = index;
    setState(s => ({ ...s, isPlaying: true, isPaused: false, currentVerseIndex: index }));
    speakVerseRef.current(index, true);
  }, [getOrCreateAudio, cleanupBlobUrl, cleanupPrefetch]);

  const setRate = useCallback((rate: number) => {
    setState(s => ({ ...s, rate }));
  }, []);

  const setVoice = useCallback((voice: TTSVoice) => {
    setState(s => ({ ...s, voice }));
  }, []);

  const setOnChapterComplete = useCallback((fn: (() => void) | undefined) => {
    onChapterCompleteRef.current = fn;
  }, []);

  const updateVerses = useCallback((verses: { id: number; verse: number; text: string }[], bookName: string, chapter: number) => {
    if (waitingForNextChapterRef.current && verses.length > 0) {
      waitingForNextChapterRef.current = false;
      if (waitingTimeoutRef.current) { clearTimeout(waitingTimeoutRef.current); waitingTimeoutRef.current = null; }
      versesRef.current = verses;
      bookNameRef.current = bookName;
      chapterRef.current = chapter;
      cleanupPrefetch();
      currentIndexRef.current = 0;
      setState(s => ({ ...s, verses, bookName, chapter, currentVerseIndex: 0 }));
      speakVerseRef.current(0);
    } else if (isPlayingRef.current) {
      versesRef.current = verses;
      bookNameRef.current = bookName;
      chapterRef.current = chapter;
      setState(s => ({ ...s, verses, bookName, chapter }));
    }
  }, [cleanupPrefetch]);

  return (
    <AudioPlayerContext.Provider value={{
      state,
      startPlayback,
      stopPlayback,
      pause,
      resume,
      togglePlayPause,
      speakSingle,
      setRate,
      setVoice,
      setOnChapterComplete,
      updateVerses,
    }}>
      {children}
    </AudioPlayerContext.Provider>
  );
}
