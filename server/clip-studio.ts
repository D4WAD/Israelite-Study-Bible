import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import dns from "dns/promises";
import net from "net";
import OpenAI from "openai";
import { db } from "./db";
import { videoClips, type VideoClip } from "@shared/schema";
import { eq } from "drizzle-orm";
import { uploadToObjectStore, CLIPS_PREFIX } from "./object-store";
import { withOwnedMediaJob } from "./account-lifecycle";
import { trackMediaFile, withTemporaryOwnedFiles } from "./media-cleanup";

const CLIPS_DIR = path.resolve(process.cwd(), "generated_clips");
const MAX_CLIP_SECONDS = 180;
const MAX_SOURCE_MB = 500;

function ensureClipsDir() {
  if (!fs.existsSync(CLIPS_DIR)) fs.mkdirSync(CLIPS_DIR, { recursive: true });
}

export function clipFilePath(fileName: string): string {
  const resolved = path.resolve(CLIPS_DIR, fileName);
  if (!resolved.startsWith(CLIPS_DIR + path.sep)) throw new Error("Invalid file path");
  return resolved;
}

export function isYouTubeUrl(url: string): boolean {
  try {
    const h = new URL(url).hostname.replace(/^www\./, "");
    return ["youtube.com", "youtu.be", "m.youtube.com", "music.youtube.com"].includes(h);
  } catch {
    return false;
  }
}

export function isValidVideoUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

function isPrivateIp(ip: string): boolean {
  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    if (lower === "::1" || lower === "::") return true;
    if (lower.startsWith("fe80:") || lower.startsWith("fc") || lower.startsWith("fd")) return true;
    if (lower.startsWith("::ffff:")) return isPrivateIp(lower.slice(7));
    return false;
  }
  const parts = ip.split(".").map(Number);
  if (parts.length !== 4 || parts.some(p => isNaN(p))) return true;
  const [a, b] = parts;
  return (
    a === 0 || a === 10 || a === 127 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    a >= 224
  );
}

/** Reject URLs that resolve to private/internal addresses (SSRF guard). */
async function assertPublicHost(url: string): Promise<void> {
  const hostname = new URL(url).hostname;
  if (net.isIP(hostname)) {
    if (isPrivateIp(hostname)) throw new Error("This video URL is not allowed.");
    return;
  }
  let addrs;
  try {
    addrs = await dns.lookup(hostname, { all: true });
  } catch {
    throw new Error("Could not resolve the video URL's hostname.");
  }
  if (addrs.length === 0 || addrs.some(a => isPrivateIp(a.address))) {
    throw new Error("This video URL is not allowed.");
  }
}

// ===== Job limits (per-user + global) =====
const MAX_GLOBAL_JOBS = 3;
const MAX_JOBS_PER_USER = 1;
let globalActiveJobs = 0;
const userActiveJobs = new Map<string, number>();

export function tryAcquireJobSlot(userId: string): boolean {
  const userCount = userActiveJobs.get(userId) || 0;
  if (globalActiveJobs >= MAX_GLOBAL_JOBS || userCount >= MAX_JOBS_PER_USER) return false;
  globalActiveJobs++;
  userActiveJobs.set(userId, userCount + 1);
  return true;
}

export function releaseJobSlot(userId: string): void {
  globalActiveJobs = Math.max(0, globalActiveJobs - 1);
  const count = (userActiveJobs.get(userId) || 1) - 1;
  if (count <= 0) userActiveJobs.delete(userId);
  else userActiveJobs.set(userId, count);
}

function run(cmd: string, args: string[], timeoutMs: number): Promise<{ code: number; stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "", stderr = "";
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error(`${cmd} timed out`));
    }, timeoutMs);
    child.stdout.on("data", d => { stdout += d; });
    child.stderr.on("data", d => { stderr += d; });
    child.on("error", err => { clearTimeout(timer); reject(err); });
    child.on("close", code => {
      clearTimeout(timer);
      resolve({ code: code ?? -1, stdout, stderr });
    });
  });
}

// The Nix-provided yt-dlp can be outdated and fail against YouTube's current
// API. Download the latest standalone binary once and prefer it.
const YTDLP_LOCAL = path.join(CLIPS_DIR, "yt-dlp");
let ytDlpReady: Promise<string> | null = null;

function ensureYtDlp(): Promise<string> {
  if (!ytDlpReady) {
    ytDlpReady = (async () => {
      ensureClipsDir();
      const stat = fs.existsSync(YTDLP_LOCAL) ? fs.statSync(YTDLP_LOCAL) : null;
      const thirtyDays = 30 * 24 * 60 * 60 * 1000;
      if (!stat || Date.now() - stat.mtimeMs > thirtyDays) {
        try {
          const resp = await fetch("https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp_linux");
          if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
          const buf = Buffer.from(await resp.arrayBuffer());
          fs.writeFileSync(YTDLP_LOCAL + ".tmp", buf, { mode: 0o755 });
          fs.renameSync(YTDLP_LOCAL + ".tmp", YTDLP_LOCAL);
          console.log("[clip-studio] Updated yt-dlp binary");
        } catch (err) {
          console.error("[clip-studio] Could not update yt-dlp, falling back to system binary:", err);
          if (!fs.existsSync(YTDLP_LOCAL)) return "yt-dlp";
        }
      }
      return YTDLP_LOCAL;
    })();
    ytDlpReady.catch(() => { ytDlpReady = null; });
  }
  return ytDlpReady;
}

async function downloadSource(url: string, trackTemporary: (filename: string) => Promise<void>): Promise<string> {
  // One owned source per job; AI highlights reuse this path within that job.
  // A process-wide URL cache could otherwise outlive account deletion.
  ensureClipsDir();
  const outFile = path.join(CLIPS_DIR, `src-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.mp4`);
  await trackTemporary(path.basename(outFile));
  await trackTemporary(`${path.basename(outFile)}.part`);

  if (isYouTubeUrl(url)) {
    const ytdlp = await ensureYtDlp();
    const res = await run(ytdlp, [
      "-f", "mp4[height<=720]/best[height<=720]/best",
      "--max-filesize", `${MAX_SOURCE_MB}M`,
      "--no-playlist",
      "-o", outFile,
      url,
    ], 10 * 60 * 1000);
    if (res.code !== 0 || !fs.existsSync(outFile)) {
      throw new Error(`Could not download the YouTube video. ${res.stderr.split("\n").filter(l => l.includes("ERROR")).slice(0, 2).join(" ") || "The video may be private, region-locked, or blocked."}`);
    }
  } else {
    await assertPublicHost(url);
    const resp = await fetch(url, { redirect: "manual" });
    if (resp.status >= 300 && resp.status < 400) {
      throw new Error("This video URL redirects elsewhere. Please use the direct video file URL.");
    }
    if (!resp.ok || !resp.body) throw new Error(`Could not fetch the video (HTTP ${resp.status}).`);
    const len = Number(resp.headers.get("content-length") || 0);
    const maxBytes = MAX_SOURCE_MB * 1024 * 1024;
    if (len > maxBytes) throw new Error(`Video is too large (max ${MAX_SOURCE_MB}MB).`);
    // Stream to disk with a hard byte cap (no full in-memory buffering)
    const ws = fs.createWriteStream(outFile);
    let written = 0;
    try {
      const reader = (resp.body as any).getReader();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        written += value.length;
        if (written > maxBytes) {
          reader.cancel().catch(() => {});
          throw new Error(`Video is too large (max ${MAX_SOURCE_MB}MB).`);
        }
        if (!ws.write(Buffer.from(value))) {
          await new Promise<void>(resolve => ws.once("drain", () => resolve()));
        }
      }
      await new Promise<void>((resolve, reject) => ws.end((err: any) => err ? reject(err) : resolve()));
    } catch (err) {
      ws.destroy();
      try { fs.unlinkSync(outFile); } catch {}
      throw err;
    }
    if (written === 0) throw new Error("The video URL returned no data.");
  }

  return outFile;
}

async function getDurationSeconds(file: string): Promise<number> {
  const res = await run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file], 30000);
  const d = parseFloat(res.stdout.trim());
  if (!isFinite(d) || d <= 0) throw new Error("Could not read video duration.");
  return d;
}

async function cutClip(sourceFile: string, startSec: number, endSec: number, userId: string): Promise<string> {
  ensureClipsDir();
  const fileName = `clip-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.mp4`;
  const outFile = path.join(CLIPS_DIR, fileName);
  await trackMediaFile(userId, "clips", fileName, true);
  const res = await run("ffmpeg", [
    "-ss", String(startSec),
    "-to", String(endSec),
    "-i", sourceFile,
    "-c:v", "libx264", "-preset", "veryfast", "-crf", "26",
    "-c:a", "aac", "-movflags", "+faststart",
    "-y", outFile,
  ], 10 * 60 * 1000);
  if (res.code !== 0 || !fs.existsSync(outFile)) {
    throw new Error("Failed to cut the clip.");
  }
  await uploadToObjectStore(CLIPS_PREFIX + fileName, outFile);
  return fileName;
}

async function getYouTubeVideoTitle(url: string): Promise<string> {
  try {
    const ytdlp = await ensureYtDlp();
    const res = await run(ytdlp, ["--get-title", "--no-playlist", url], 60000);
    return res.stdout.trim().split("\n")[0] || "";
  } catch {
    return "";
  }
}

const TRANSCRIBE_CHUNK_SECONDS = 60;
const MAX_TRANSCRIBE_CHUNKS = 30; // 30 minutes of audio

async function transcribeForHighlights(sourceFile: string, trackTemporary: (filename: string) => Promise<void>): Promise<{ text: string; segments: { start: number; end: number; text: string }[] }> {
  // Split audio into fixed-length chunks; chunk index gives us coarse
  // timestamps (the AI gateway's transcription models don't return them).
  const chunkPattern = sourceFile.replace(/\.mp4$/, "") + "-audio-%03d.mp3";
  for (let i = 0; i < MAX_TRANSCRIBE_CHUNKS; i++) {
    await trackTemporary(path.basename(chunkPattern.replace("%03d", String(i).padStart(3, "0"))));
  }
  const res = await run("ffmpeg", [
    "-i", sourceFile,
    "-t", String(TRANSCRIBE_CHUNK_SECONDS * MAX_TRANSCRIBE_CHUNKS),
    "-vn", "-ac", "1", "-b:a", "48k",
    "-f", "segment", "-segment_time", String(TRANSCRIBE_CHUNK_SECONDS),
    "-y", chunkPattern,
  ], 5 * 60 * 1000);
  const chunkFiles: string[] = [];
  for (let i = 0; i < MAX_TRANSCRIBE_CHUNKS; i++) {
    const f = chunkPattern.replace("%03d", String(i).padStart(3, "0"));
    if (fs.existsSync(f)) chunkFiles.push(f); else break;
  }
  if (res.code !== 0 || chunkFiles.length === 0) {
    throw new Error("Could not extract audio for AI analysis.");
  }
  try {
    const openai = new OpenAI({
      apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
      baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
    });
    const segments: { start: number; end: number; text: string }[] = [];
    for (let i = 0; i < chunkFiles.length; i++) {
      const tr = await openai.audio.transcriptions.create({
        file: fs.createReadStream(chunkFiles[i]),
        model: "gpt-4o-mini-transcribe",
        response_format: "text",
      });
      const text = String(tr || "").trim();
      if (text) {
        segments.push({
          start: i * TRANSCRIBE_CHUNK_SECONDS,
          end: (i + 1) * TRANSCRIBE_CHUNK_SECONDS,
          text,
        });
      }
    }
    return { text: segments.map(s => s.text).join(" "), segments };
  } finally {
    for (const f of chunkFiles) { try { fs.unlinkSync(f); } catch {} }
  }
}

async function pickHighlights(
  segments: { start: number; end: number; text: string }[],
  durationSec: number,
  count: number,
): Promise<{ start: number; end: number; title: string }[]> {
  const openai = new OpenAI({
    apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
    baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  });
  const transcript = segments.map(s => `[${Math.floor(s.start)}-${Math.floor(s.end)}] ${s.text.trim()}`).join("\n").slice(0, 60000);
  const completion = await openai.chat.completions.create({
    model: "gpt-5-mini",
    messages: [
      {
        role: "system",
        content: `You select the most compelling, self-contained highlight moments from a video transcript with timestamps. Return STRICT JSON: {"clips":[{"start":number,"end":number,"title":string}]}. Rules: pick exactly ${count} clips (or fewer if the video is short); each clip 20-90 seconds long; start/end must be within 0 and ${Math.floor(durationSec)} seconds; clips must not overlap; titles are short (max 8 words) and descriptive.`,
      },
      { role: "user", content: transcript || "(no transcript available — pick evenly spaced segments)" },
    ],
    response_format: { type: "json_object" },
  });
  let clips: { start: number; end: number; title: string }[] = [];
  try {
    const parsed = JSON.parse(completion.choices[0]?.message?.content || "{}");
    clips = Array.isArray(parsed.clips) ? parsed.clips : [];
  } catch {}
  clips = clips
    .map(c => ({
      start: Math.max(0, Math.floor(Number(c.start) || 0)),
      end: Math.min(Math.floor(durationSec), Math.ceil(Number(c.end) || 0)),
      title: String(c.title || "Highlight").slice(0, 120),
    }))
    .filter(c => c.end - c.start >= 5 && c.end - c.start <= MAX_CLIP_SECONDS)
    .slice(0, count);
  if (clips.length === 0) {
    // Fallback: evenly spaced 45s clips
    const len = Math.min(45, Math.floor(durationSec));
    const n = Math.min(count, Math.max(1, Math.floor(durationSec / 120)));
    for (let i = 0; i < n; i++) {
      const start = Math.floor((durationSec / (n + 1)) * (i + 1) - len / 2);
      clips.push({ start: Math.max(0, start), end: Math.max(0, start) + len, title: `Highlight ${i + 1}` });
    }
  }
  return clips;
}

async function setClipStatus(id: number, fields: Partial<VideoClip>) {
  await db.update(videoClips).set(fields).where(eq(videoClips.id, id));
}

/** Process a manual clip request in the background. */
export async function processManualClip(clip: VideoClip): Promise<void> {
  return withOwnedMediaJob("clips", clip.id, clip.userId, () =>
    withTemporaryOwnedFiles(clip.userId, "clips", track => runManualClip(clip, track)));
}

async function runManualClip(clip: VideoClip, trackTemporary: (filename: string) => Promise<void>): Promise<void> {
  try {
    await setClipStatus(clip.id, { status: "processing" });
    const source = await downloadSource(clip.sourceUrl, trackTemporary);
    const duration = await getDurationSeconds(source);
    const start = Math.max(0, clip.startSec);
    const end = Math.min(Math.ceil(duration), clip.endSec);
    if (end - start < 1) throw new Error("Clip range is outside the video length.");
    if (end - start > MAX_CLIP_SECONDS) throw new Error(`Clips can be at most ${MAX_CLIP_SECONDS} seconds long.`);
    const fileName = await cutClip(source, start, end, clip.userId);
    let title = clip.title;
    if (!title && isYouTubeUrl(clip.sourceUrl)) title = await getYouTubeVideoTitle(clip.sourceUrl);
    await setClipStatus(clip.id, { status: "ready", filePath: fileName, startSec: start, endSec: end, title: title || clip.title });
  } catch (err: any) {
    await setClipStatus(clip.id, { status: "error", error: String(err?.message || err).slice(0, 500) });
  }
}

/**
 * Process an AI highlights request: transcribe, pick moments, cut clips.
 * The placeholder row (the AI job row) becomes the first clip; extra clips
 * get their own rows.
 */
export async function processAiHighlights(job: VideoClip, count: number): Promise<void> {
  return withOwnedMediaJob("clips", job.id, job.userId, () =>
    withTemporaryOwnedFiles(job.userId, "clips", track => runAiHighlights(job, count, track)));
}

async function runAiHighlights(job: VideoClip, count: number, trackTemporary: (filename: string) => Promise<void>): Promise<void> {
  try {
    await setClipStatus(job.id, { status: "processing" });
    const source = await downloadSource(job.sourceUrl, trackTemporary);
    const duration = await getDurationSeconds(source);
    const { segments } = await transcribeForHighlights(source, trackTemporary);
    const highlights = await pickHighlights(segments, duration, count);
    if (highlights.length === 0) throw new Error("Could not find highlight moments in this video.");

    const videoTitle = isYouTubeUrl(job.sourceUrl) ? await getYouTubeVideoTitle(job.sourceUrl) : "";
    for (let i = 0; i < highlights.length; i++) {
      const h = highlights[i];
      let rowId = job.id;
      if (i > 0) {
        const [row] = await db.insert(videoClips).values({
          userId: job.userId,
          sourceUrl: job.sourceUrl,
          title: h.title,
          startSec: h.start,
          endSec: h.end,
          mode: "ai",
          status: "processing",
        }).returning();
        rowId = row.id;
      }
      try {
        const fileName = await cutClip(source, h.start, h.end, job.userId);
        await setClipStatus(rowId, {
          status: "ready",
          filePath: fileName,
          startSec: h.start,
          endSec: h.end,
          title: h.title || videoTitle || `Highlight ${i + 1}`,
        });
      } catch (err: any) {
        await setClipStatus(rowId, { status: "error", error: String(err?.message || err).slice(0, 500) });
      }
    }
  } catch (err: any) {
    await setClipStatus(job.id, { status: "error", error: String(err?.message || err).slice(0, 500) });
  }
}
