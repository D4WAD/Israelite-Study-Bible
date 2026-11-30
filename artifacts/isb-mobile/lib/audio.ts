import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from "expo-audio";
import { registerSessionCleanup, sessionEpoch } from "./api";
import { getSpeechFile, leasePrivateFile } from "./native-files";

/** Same API as the reader helper, backed by bounded streaming/app-private files. */
export async function synthesize(text: string, lang: "en" | "es"): Promise<string> {
  return (await getSpeechFile(text, "onyx", lang)).uri;
}
const active = new Set<ClipPlayer>();
export class ClipPlayer {
  private player: AudioPlayer | null = null;
  private finish: (() => void) | null = null;
  private releaseLease: (() => void) | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private operation = 0;
  private rate = 1;
  setRate(value: number) {
    if (!Number.isFinite(value) || value < 0.5 || value > 3) throw new Error("Choose a reading speed between 0.5× and 3×.");
    this.rate = value;
    this.player?.setPlaybackRate(value, "high");
  }
  async play(uri: string) {
    this.stop();
    const operation = ++this.operation, epoch = sessionEpoch();
    const releaseLease = leasePrivateFile(uri);
    this.releaseLease = releaseLease;
    try { await setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true }); }
    catch (error) { releaseLease(); if (operation === this.operation) this.release(); throw error; }
    if (operation !== this.operation || epoch !== sessionEpoch()) { releaseLease(); return; }
    let player: AudioPlayer;
    try {
      player = createAudioPlayer(uri);
      this.player = player; active.add(this);
      player.shouldCorrectPitch = true;
      player.setPlaybackRate(this.rate, "high");
      player.setActiveForLockScreen(true, { title: "Israelite Study Bible", artist: "Scripture audio" });
    } catch (error) { this.release(); throw error; }
    return new Promise<void>((resolve, reject) => {
      this.finish = resolve;
      let last = -1;
      const watchdog = () => {
        if (this.timer) clearTimeout(this.timer);
        this.timer = setTimeout(() => {
          if (operation !== this.operation || this.player !== player) return;
          this.release(); reject(new Error("Audio playback stalled. Try again."));
        }, 30_000);
      };
      watchdog();
      player.addListener("playbackStatusUpdate", status => {
        if (operation !== this.operation || this.player !== player) return;
        if (status.didJustFinish) { this.release(); resolve(); return; }
        if (status.playbackState === "error") { this.release(); reject(new Error("This audio could not be played.")); return; }
        if (status.currentTime !== last) { last = status.currentTime; watchdog(); }
      });
      player.play();
    });
  }
  private release() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    try { this.player?.setActiveForLockScreen(false); this.player?.remove(); } catch { /* Native player already released. */ }
    this.player = null; this.finish = null;
    this.releaseLease?.(); this.releaseLease = null;
    active.delete(this);
  }
  stop() { this.operation++; const finish = this.finish; this.release(); finish?.(); }
}
registerSessionCleanup(() => { for (const player of [...active]) player.stop(); });
