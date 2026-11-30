import { customResponseFetch as fetch } from "@workspace/api-client-react";
import { useState, useEffect, useCallback, useRef } from "react";

export type TTSVoice = "alloy" | "echo" | "fable" | "onyx" | "nova" | "shimmer";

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
    .replace(/Sha'awal/g, "Sha-ah-wal")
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
    .replace(/Sha'awal/g, "Sha-ah-wal")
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

interface UseTTSOptions {
  onChapterComplete?: () => void;
  onNextTrack?: () => void;
  onPrevTrack?: () => void;
  bookName?: string;
  chapter?: number;
  isSpanish?: boolean;
}

function createSilentWavBlob(durationSecs = 2): Blob {
  const sampleRate = 22050;
  const numSamples = sampleRate * durationSecs;
  const dataSize = numSamples * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);
  const w = (o: number, s: string) => { for (let i = 0; i < s.length; i++) view.setUint8(o + i, s.charCodeAt(i)); };
  w(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  w(8, "WAVE");
  w(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  w(36, "data");
  view.setUint32(40, dataSize, true);
  return new Blob([buffer], { type: "audio/wav" });
}

let _silentBlobUrl: string | null = null;
function getSilentAudioUrl(): string {
  if (!_silentBlobUrl) {
    _silentBlobUrl = URL.createObjectURL(createSilentWavBlob(2));
  }
  return _silentBlobUrl;
}

function applyDynamicPronunciations(text: string, pronunciations: { name: string; pronunciation: string }[]): string {
  let result = text;
  const sorted = [...pronunciations].sort((a, b) => b.name.length - a.name.length);
  for (const p of sorted) {
    const escaped = p.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    result = result.replace(new RegExp(`\\b${escaped}\\b`, 'gi'), p.pronunciation);
  }
  return result;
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

export function useTTS(
  verses: { id: number; verse: number; text: string }[] | undefined,
  options?: UseTTSOptions
) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentVerseIndex, setCurrentVerseIndex] = useState(-1);
  const [rate, setRate] = useState(() => {
    try {
      const saved = localStorage.getItem("isb_tts_rate");
      if (saved) {
        const parsed = parseFloat(saved);
        if (!isNaN(parsed) && parsed >= 0.5 && parsed <= 2) return parsed;
      }
    } catch {}
    return 1;
  });
  const [voice, setVoice] = useState<TTSVoice>(() => {
    try {
      const saved = localStorage.getItem("isb_tts_voice");
      if (saved && ["alloy", "echo", "fable", "onyx", "nova", "shimmer"].includes(saved)) {
        return saved as TTSVoice;
      }
    } catch {}
    return "onyx";
  });
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const versesRef = useRef(verses);
  const currentIndexRef = useRef(-1);
  const isPlayingRef = useRef(false);
  const rateRef = useRef(rate);
  const abortRef = useRef<AbortController | null>(null);
  const prefetchAbortRef = useRef<AbortController | null>(null);
  const speakVerseRef = useRef<(index: number, skipAnnounce?: boolean) => void>(() => {});
  const prevVersesIdRef = useRef<string>("");
  const currentBlobUrlRef = useRef<string | null>(null);
  const endedHandledRef = useRef(false);
  const listenersRef = useRef<{ ended?: () => void; timeupdate?: () => void; error?: () => void }>({});
  const prefetchedRef = useRef<{ index: number; url: string } | null>(null);
  const onChapterCompleteRef = useRef(options?.onChapterComplete);
  const onNextTrackRef = useRef(options?.onNextTrack);
  const onPrevTrackRef = useRef(options?.onPrevTrack);
  const waitingForNextChapterRef = useRef(false);
  const waitingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bookNameRef = useRef(options?.bookName ?? "");
  const chapterRef = useRef(options?.chapter ?? 1);
  const lastAnnouncedKeyRef = useRef<string>("");
  const silentAudioRef = useRef<HTMLAudioElement | null>(null);
  const silentIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const voiceRef = useRef<TTSVoice>(voice);
  const isSpanishRef = useRef(options?.isSpanish ?? false);
  const dynamicPronunciationsRef = useRef<{ name: string; pronunciation: string }[]>([]);

  useEffect(() => {
    fetch("/api/name-pronunciations")
      .then(r => r.ok ? r.json() : [])
      .then((data: { name: string; pronunciation: string }[]) => {
        dynamicPronunciationsRef.current = data;
      })
      .catch(() => {});
  }, []);

  versesRef.current = verses;
  rateRef.current = rate;
  voiceRef.current = voice;
  isSpanishRef.current = options?.isSpanish ?? false;
  onChapterCompleteRef.current = options?.onChapterComplete;
  onNextTrackRef.current = options?.onNextTrack;
  onPrevTrackRef.current = options?.onPrevTrack;
  bookNameRef.current = options?.bookName ?? "";
  chapterRef.current = options?.chapter ?? 1;

  const versesId = verses && verses.length > 0 ? `${verses[0].id}-${verses.length}` : "";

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

  const startSilentKeepalive = useCallback(() => {
    if (silentAudioRef.current) return;
    try {
      const silent = new Audio(getSilentAudioUrl());
      silent.loop = true;
      silent.volume = 0.01;
      silentAudioRef.current = silent;
      silent.play().catch(() => {});
      silentIntervalRef.current = setInterval(() => {
        if (silentAudioRef.current && silentAudioRef.current.paused) {
          silentAudioRef.current.play().catch(() => {});
        }
      }, 5000);
    } catch {}
  }, []);

  const stopSilentKeepalive = useCallback(() => {
    if (silentIntervalRef.current) {
      clearInterval(silentIntervalRef.current);
      silentIntervalRef.current = null;
    }
    if (silentAudioRef.current) {
      silentAudioRef.current.pause();
      silentAudioRef.current.removeAttribute("src");
      silentAudioRef.current = null;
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

    const baseClean = isSpanishRef.current ? cleanSpanishVerseText(v[nextIndex].text) : cleanVerseText(v[nextIndex].text);
    const cleanText = applyDynamicPronunciations(baseClean, dynamicPronunciationsRef.current);
    const lang = isSpanishRef.current ? "es" : "en";
    fetchTTSWithRetry(cleanText, controller.signal, voiceRef.current, 2, lang)
      .then((blob) => {
        if (controller.signal.aborted) return;
        if (prefetchedRef.current) {
          URL.revokeObjectURL(prefetchedRef.current.url);
        }
        prefetchedRef.current = { index: nextIndex, url: URL.createObjectURL(blob) };
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeAttribute("src");
        audioRef.current = null;
      }
      cleanupBlobUrl();
      cleanupPrefetch();
      stopSilentKeepalive();
      abortRef.current?.abort();
      if (waitingTimeoutRef.current) clearTimeout(waitingTimeoutRef.current);
    };
  }, [cleanupBlobUrl, cleanupPrefetch, stopSilentKeepalive]);

  useEffect(() => {
    if (prevVersesIdRef.current && prevVersesIdRef.current !== versesId) {
      if (waitingForNextChapterRef.current) {
        if (versesId) {
          waitingForNextChapterRef.current = false;
          if (waitingTimeoutRef.current) {
            clearTimeout(waitingTimeoutRef.current);
            waitingTimeoutRef.current = null;
          }
          stopSilentKeepalive();
          cleanupPrefetch();
          currentIndexRef.current = 0;
          setCurrentVerseIndex(0);
          speakVerseRef.current(0);
          prevVersesIdRef.current = versesId;
        }
        return;
      } else {
        stopPlayback();
      }
    }
    prevVersesIdRef.current = versesId;
  }, [versesId]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
    try { localStorage.setItem("isb_tts_rate", String(rate)); } catch {}
  }, [rate]);

  useEffect(() => {
    try { localStorage.setItem("isb_tts_voice", voice); } catch {}
  }, [voice]);

  const stopPlayback = useCallback(() => {
    abortRef.current?.abort();
    cleanupPrefetch();
    stopSilentKeepalive();
    waitingForNextChapterRef.current = false;
    if (waitingTimeoutRef.current) {
      clearTimeout(waitingTimeoutRef.current);
      waitingTimeoutRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.removeAttribute("src");
    }
    cleanupBlobUrl();
    setIsPlaying(false);
    setIsPaused(false);
    setCurrentVerseIndex(-1);
    isPlayingRef.current = false;
    currentIndexRef.current = -1;
    lastAnnouncedKeyRef.current = "";
  }, [cleanupBlobUrl, cleanupPrefetch, stopSilentKeepalive]);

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
        setCurrentVerseIndex(next);
        speakVerseRef.current(next);
      }
    };

    const onTimeUpdate = () => {
      if (endedHandledRef.current) return;
      if (audio.duration > 0 && audio.currentTime >= audio.duration - 0.05) {
        onEnded();
      }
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
        setCurrentVerseIndex(next);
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
    setCurrentVerseIndex(index);
    currentIndexRef.current = index;
    audio.play().then(() => {
      audio.playbackRate = rateRef.current;
    }).catch((e) => {
      if (e.name !== "AbortError") {
        console.error("Audio play error:", e);
        onError();
      }
    });

    prefetchNext(index + 1);
  }, [getOrCreateAudio, cleanupBlobUrl, prefetchNext]);

  const playAnnouncement = useCallback(async (text: string): Promise<void> => {
    if (!isPlayingRef.current) return;
    try {
      const controller = new AbortController();
      abortRef.current = controller;
      const announceLang = isSpanishRef.current ? "es" : "en";
      const blob = await fetchTTSWithRetry(text, controller.signal, voiceRef.current, 2, announceLang);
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
        audio.play().then(() => {
          audio.playbackRate = rateRef.current;
        }).catch(() => { cleanup(); resolve(); });
      });
    } catch (e: any) {
      if (e.name === "AbortError") return;
      console.error("Announcement TTS error:", e);
    }
  }, [getOrCreateAudio, cleanupBlobUrl]);

  speakVerseRef.current = async (index: number, skipAnnounce?: boolean) => {
    const v = versesRef.current;
    if (!v || index >= v.length || index < 0) {
      if (isPlayingRef.current && onChapterCompleteRef.current) {
        cleanupPrefetch();
        waitingForNextChapterRef.current = true;
        startSilentKeepalive();
        if (waitingTimeoutRef.current) clearTimeout(waitingTimeoutRef.current);
        waitingTimeoutRef.current = setTimeout(() => {
          if (waitingForNextChapterRef.current) {
            waitingForNextChapterRef.current = false;
            stopPlayback();
          }
        }, 60000);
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

    const baseClean = isSpanishRef.current ? cleanSpanishVerseText(v[index].text) : cleanVerseText(v[index].text);
    const cleanText = applyDynamicPronunciations(baseClean, dynamicPronunciationsRef.current);
    const verseLang = isSpanishRef.current ? "es" : "en";

    try {
      const controller = new AbortController();
      abortRef.current = controller;

      const blob = await fetchTTSWithRetry(cleanText, controller.signal, voiceRef.current, 2, verseLang);
      const url = URL.createObjectURL(blob);

      if (!isPlayingRef.current) {
        URL.revokeObjectURL(url);
        return;
      }

      playVerseAudio(url, index);
    } catch (e: any) {
      if (e.name === "AbortError") return;
      console.error("TTS error:", e);
      if (isPlayingRef.current) {
        const next = currentIndexRef.current + 1;
        currentIndexRef.current = next;
        setCurrentVerseIndex(next);
        setTimeout(() => speakVerseRef.current(next), 500);
      }
    }
  };

  const wakeLockRef = useRef<WakeLockSentinel | null>(null);

  useEffect(() => {
    if ("mediaSession" in navigator) {
      if (isPlaying) {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: bookNameRef.current
            ? `${bookNameRef.current.replace(/\s*\([^)]*\)\s*/g, " ").trim()} - Chapter ${chapterRef.current}`
            : "Israelite Study Bible",
          artist: "ISB Audiobook",
          album: "Israelite Study Bible",
        });
        navigator.mediaSession.playbackState = isPaused ? "paused" : "playing";
        navigator.mediaSession.setActionHandler("pause", () => {
          if (audioRef.current && !audioRef.current.paused) {
            audioRef.current.pause();
            setIsPaused(true);
          }
        });
        navigator.mediaSession.setActionHandler("play", () => {
          if (audioRef.current && audioRef.current.paused) {
            audioRef.current.play();
            setIsPaused(false);
          }
        });
        navigator.mediaSession.setActionHandler("stop", () => {
          stopPlayback();
        });
        navigator.mediaSession.setActionHandler("nexttrack", () => {
          if (onNextTrackRef.current) onNextTrackRef.current();
        });
        navigator.mediaSession.setActionHandler("previoustrack", () => {
          if (onPrevTrackRef.current) onPrevTrackRef.current();
        });
      } else {
        navigator.mediaSession.playbackState = "none";
        navigator.mediaSession.setActionHandler("pause", null);
        navigator.mediaSession.setActionHandler("play", null);
        navigator.mediaSession.setActionHandler("stop", null);
        navigator.mediaSession.setActionHandler("nexttrack", null);
        navigator.mediaSession.setActionHandler("previoustrack", null);
      }
    }
  }, [isPlaying, isPaused, stopPlayback]);

  useEffect(() => {
    const acquireWakeLock = async () => {
      if (isPlaying && !isPaused && "wakeLock" in navigator) {
        try {
          wakeLockRef.current = await navigator.wakeLock.request("screen");
        } catch {}
      }
    };
    const releaseWakeLock = () => {
      wakeLockRef.current?.release().catch(() => {});
      wakeLockRef.current = null;
    };

    if (isPlaying && !isPaused) {
      acquireWakeLock();
      const onVisChange = () => {
        if (document.visibilityState === "visible" && isPlaying && !isPaused) {
          acquireWakeLock();
        }
      };
      document.addEventListener("visibilitychange", onVisChange);
      return () => {
        document.removeEventListener("visibilitychange", onVisChange);
        releaseWakeLock();
      };
    } else {
      releaseWakeLock();
    }
  }, [isPlaying, isPaused]);

  const play = useCallback((fromIndex?: number) => {
    const audio = getOrCreateAudio();
    audio.pause();
    audio.removeAttribute("src");
    cleanupBlobUrl();
    cleanupPrefetch();
    waitingForNextChapterRef.current = false;
    const startIdx = fromIndex ?? 0;
    setIsPlaying(true);
    setIsPaused(false);
    isPlayingRef.current = true;
    currentIndexRef.current = startIdx;
    setCurrentVerseIndex(startIdx);
    speakVerseRef.current(startIdx);
  }, [getOrCreateAudio, cleanupBlobUrl, cleanupPrefetch]);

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

  const speakSingle = useCallback((verseIndex: number) => {
    play(verseIndex);
  }, [play]);

  return {
    isPlaying,
    isPaused,
    currentVerseIndex,
    rate,
    setRate,
    voice,
    setVoice,
    play,
    pause,
    resume,
    stop: stopPlayback,
    togglePlayPause,
    speakSingle,
  };
}
