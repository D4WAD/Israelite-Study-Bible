import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import OpenAI from "openai";
import { db } from "./db";
import { mediaCreations, type MediaCreation } from "@shared/schema";
import { eq } from "drizzle-orm";
import { uploadToObjectStore, MEDIA_PREFIX } from "./object-store";
import { textToSpeech } from "./replit_integrations/audio/client";
import { withOwnedMediaJob } from "./account-lifecycle";
import { trackMediaFile } from "./media-cleanup";

const MEDIA_DIR = path.resolve(process.cwd(), "generated_media");
export const MEDIA_UPLOADS_DIR = path.join(MEDIA_DIR, "uploads");
const SEGMENT_SECONDS = 4; // per image segment in videos
const MAX_UPLOAD_VIDEO_SEGMENT_SECONDS = 10;
const MAX_TOTAL_VIDEO_SECONDS = 60;
const VIDEO_W = 1280;
const VIDEO_H = 720;

export function ensureMediaDirs() {
  if (!fs.existsSync(MEDIA_DIR)) fs.mkdirSync(MEDIA_DIR, { recursive: true });
  if (!fs.existsSync(MEDIA_UPLOADS_DIR)) fs.mkdirSync(MEDIA_UPLOADS_DIR, { recursive: true });
}

export function mediaFilePath(fileName: string): string {
  const resolved = path.resolve(MEDIA_DIR, fileName);
  if (!resolved.startsWith(MEDIA_DIR + path.sep)) throw new Error("Invalid file path");
  return resolved;
}

export function uploadFilePath(fileName: string): string {
  const resolved = path.resolve(MEDIA_UPLOADS_DIR, fileName);
  if (!resolved.startsWith(MEDIA_UPLOADS_DIR + path.sep)) throw new Error("Invalid file path");
  return resolved;
}

// ===== Doctrine-grounded prompt styling =====
// Mirrors the app's ISB doctrine: sacred names, melanated Israelites, 82-book canon themes.
const DOCTRINE_STYLE = [
  "Biblically faithful Hebrew Israelite depiction rooted in scripture.",
  "The Israelites of the Bible — including the patriarchs, prophets, the twelve tribes, and the Messiah — are depicted as melanated people of color with rich brown skin tones, in accurate ancient Hebrew garments (fringed garments with blue ribband per Numbers 15:38, head coverings, sandals).",
  "Ancient Near-Eastern setting: Jerusalem, the wilderness, the tabernacle, stone dwellings — historically grounded, never European medieval imagery.",
  "Reverent, dignified, warm cinematic lighting with a sepia-toned earthy palette (deep browns, golds, indigo blue accents).",
  "No modern anachronisms unless the prompt asks for them. Avoid any text, letters, or writing in the image.",
].join(" ");

function styledPrompt(userPrompt: string): string {
  return `${userPrompt.trim()}\n\nStyle and doctrinal guidelines: ${DOCTRINE_STYLE}`;
}

function openaiConfig() {
  return {
    apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
    baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  };
}

async function updateStatus(id: number, fields: Partial<MediaCreation>) {
  await db.update(mediaCreations).set(fields).where(eq(mediaCreations.id, id));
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

// ===== Image generation via AI gateway =====
async function generateDoctrineImage(prompt: string, inputImagePaths: string[]): Promise<Buffer> {
  const cfg = openaiConfig();
  if (inputImagePaths.length > 0) {
    // Image edit: uploaded picture(s) + prompt
    const form = new FormData();
    form.append("model", "gpt-image-1");
    form.append("prompt", styledPrompt(prompt));
    form.append("quality", "medium");
    form.append("size", "1024x1024");
    for (const p of inputImagePaths.slice(0, 4)) {
      const buf = fs.readFileSync(p);
      const ext = path.extname(p).toLowerCase();
      const mime = ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
      form.append("image[]", new Blob([new Uint8Array(buf)], { type: mime }), path.basename(p));
    }
    const resp = await fetch(`${cfg.baseURL}/images/edits`, {
      method: "POST",
      headers: { Authorization: `Bearer ${cfg.apiKey}` },
      body: form,
    });
    const json: any = await resp.json();
    if (!resp.ok || !json?.data?.[0]?.b64_json) {
      throw new Error(json?.error?.message || `Image edit failed (${resp.status})`);
    }
    return Buffer.from(json.data[0].b64_json, "base64");
  }
  const openai = new OpenAI(cfg);
  const result = await openai.images.generate({
    model: "gpt-image-1",
    prompt: styledPrompt(prompt),
    size: "1536x1024",
    quality: "medium",
  });
  const b64 = result.data?.[0]?.b64_json;
  if (!b64) throw new Error("The image service returned no image.");
  return Buffer.from(b64, "base64");
}

// ===== Scene planning for videos =====
async function planVideoScenes(prompt: string, sceneCount: number): Promise<string[]> {
  const openai = new OpenAI(openaiConfig());
  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-5-mini",
      messages: [
        {
          role: "system",
          content:
            "You are a storyboard writer for reverent Hebrew Israelite biblical videos. " +
            "Given a video concept, write distinct visual scene descriptions (one per line, no numbering, no extra text). " +
            "Each scene must be a self-contained image description faithful to scripture, depicting the Israelites as melanated people of color in accurate ancient Hebrew garments. " +
            "Do not include any text or lettering in the scenes.",
        },
        { role: "user", content: `Video concept: ${prompt}\n\nWrite exactly ${sceneCount} scene descriptions.` },
      ],
      max_completion_tokens: 1500,
      reasoning_effort: "minimal",
    } as any);
    const lines = (completion.choices[0]?.message?.content || "")
      .split("\n").map(l => l.trim()).filter(l => l.length > 10);
    if (lines.length >= 1) return lines.slice(0, sceneCount);
  } catch (err) {
    console.error("[media-studio] Scene planning failed, using base prompt:", err);
  }
  return Array.from({ length: sceneCount }, (_, i) => `${prompt} — scene ${i + 1} of ${sceneCount}, a distinct moment in the story`);
}

// ===== Video assembly with ffmpeg =====
async function imageToKenBurnsSegment(imageFile: string, outFile: string, zoomIn: boolean): Promise<void> {
  const frames = SEGMENT_SECONDS * 30;
  const zoomExpr = zoomIn
    ? `min(zoom+0.0009,1.12)`
    : `if(eq(on,1),1.12,max(zoom-0.0009,1.0))`;
  const res = await run("ffmpeg", [
    "-y", "-loop", "1", "-i", imageFile,
    "-vf",
    `scale=${VIDEO_W * 2}:${VIDEO_H * 2}:force_original_aspect_ratio=increase,crop=${VIDEO_W * 2}:${VIDEO_H * 2},` +
    `zoompan=z='${zoomExpr}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=${VIDEO_W}x${VIDEO_H}:fps=30,format=yuv420p`,
    "-t", String(SEGMENT_SECONDS), "-r", "30",
    "-c:v", "libx264", "-preset", "veryfast", "-an",
    outFile,
  ], 120000);
  if (res.code !== 0) throw new Error(`ffmpeg failed on image segment: ${res.stderr.slice(-300)}`);
}

async function normalizeVideoSegment(videoFile: string, outFile: string): Promise<void> {
  const res = await run("ffmpeg", [
    "-y", "-i", videoFile,
    "-t", String(MAX_UPLOAD_VIDEO_SEGMENT_SECONDS),
    "-vf",
    `scale=${VIDEO_W}:${VIDEO_H}:force_original_aspect_ratio=decrease,pad=${VIDEO_W}:${VIDEO_H}:(ow-iw)/2:(oh-ih)/2,fps=30,format=yuv420p`,
    "-r", "30", "-c:v", "libx264", "-preset", "veryfast", "-an",
    outFile,
  ], 180000);
  if (res.code !== 0) throw new Error(`ffmpeg failed on uploaded video: ${res.stderr.slice(-300)}`);
}

async function concatSegments(segmentFiles: string[], outFile: string): Promise<void> {
  const listFile = outFile + ".txt";
  fs.writeFileSync(listFile, segmentFiles.map(f => `file '${f.replace(/'/g, "'\\''")}'`).join("\n"));
  try {
    const res = await run("ffmpeg", [
      "-y", "-f", "concat", "-safe", "0", "-i", listFile,
      "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-an",
      outFile,
    ], 240000);
    if (res.code !== 0) throw new Error(`ffmpeg failed to join segments: ${res.stderr.slice(-300)}`);
  } finally {
    try { fs.unlinkSync(listFile); } catch {}
  }
}

function trimToWords(text: string, maxWords: number): string {
  const words = text.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  const trimmed = words.slice(0, maxWords).join(" ");
  return words.length > maxWords ? `${trimmed.replace(/[,:;.!?]+$/, "")}.` : trimmed;
}

async function generateNarrationScript(prompt: string, scenes: string[], durationSeconds: number): Promise<string> {
  const maxWords = Math.max(12, Math.min(120, Math.floor(durationSeconds * 2)));
  const openai = new OpenAI(openaiConfig());
  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-5-mini",
      messages: [
        {
          role: "system",
          content:
            "Write a natural, reverent voice-over for a short biblical video. " +
            "Base it only on the supplied concept and scenes, use the same language as the concept, " +
            "and never mention scenes, cameras, visual directions, or production instructions. " +
            `Return only the spoken narration, with no more than ${maxWords} words.`,
        },
        {
          role: "user",
          content: JSON.stringify({ concept: prompt, scenes }),
        },
      ],
      max_completion_tokens: 500,
      reasoning_effort: "minimal",
    } as any);
    const script = completion.choices[0]?.message?.content?.trim();
    if (script) return trimToWords(script, maxWords);
  } catch (err) {
    console.error("[media-studio] Narration writing failed, using concept text:", err);
  }
  return trimToWords(prompt, maxWords);
}

async function videoDurationSeconds(videoFile: string): Promise<number> {
  const res = await run("ffprobe", [
    "-v", "error",
    "-show_entries", "format=duration",
    "-of", "default=noprint_wrappers=1:nokey=1",
    videoFile,
  ], 30000);
  const duration = Number.parseFloat(res.stdout.trim());
  return res.code === 0 && Number.isFinite(duration) && duration > 0 ? duration : SEGMENT_SECONDS;
}

async function generateBackgroundMusic(outFile: string, durationSeconds: number): Promise<void> {
  const duration = Math.max(1, durationSeconds);
  const fadeDuration = Math.min(1.5, duration / 3);
  const fadeOutStart = Math.max(0, duration - fadeDuration);
  const res = await run("ffmpeg", [
    "-y",
    "-f", "lavfi", "-i", `sine=frequency=146.83:sample_rate=44100:duration=${duration}`,
    "-f", "lavfi", "-i", `sine=frequency=174.61:sample_rate=44100:duration=${duration}`,
    "-f", "lavfi", "-i", `sine=frequency=220:sample_rate=44100:duration=${duration}`,
    "-filter_complex",
    `[0:a]volume=0.75[low];[1:a]volume=0.5[mid];[2:a]volume=0.35[high];` +
    `[low][mid][high]amix=inputs=3:normalize=0,highpass=f=80,lowpass=f=1200,` +
    `afade=t=in:st=0:d=${fadeDuration},afade=t=out:st=${fadeOutStart}:d=${fadeDuration},` +
    "volume=0.7,alimiter=limit=0.95[music]",
    "-map", "[music]", "-ac", "2", "-c:a", "pcm_s16le",
    outFile,
  ], 120000);
  if (res.code !== 0) throw new Error(`ffmpeg failed to create background music: ${res.stderr.slice(-300)}`);
}

async function addAudioTrack(
  videoFile: string,
  narrationFile: string | null,
  musicFile: string | null,
  outFile: string,
): Promise<void> {
  const args = ["-y", "-i", videoFile];
  let narrationInput: number | null = null;
  let musicInput: number | null = null;
  if (narrationFile) {
    narrationInput = args.filter(arg => arg === "-i").length;
    args.push("-i", narrationFile);
  }
  if (musicFile) {
    musicInput = args.filter(arg => arg === "-i").length;
    args.push("-i", musicFile);
  }

  let audioFilter: string;
  if (narrationInput !== null && musicInput !== null) {
    audioFilter =
      `[${narrationInput}:a]volume=1[narration];` +
      `[${musicInput}:a]volume=0.22[music];` +
      "[narration][music]amix=inputs=2:duration=longest:dropout_transition=2:normalize=0," +
      "alimiter=limit=0.95,apad[audio]";
  } else if (narrationInput !== null) {
    audioFilter = `[${narrationInput}:a]apad[audio]`;
  } else if (musicInput !== null) {
    audioFilter = `[${musicInput}:a]volume=0.45,apad[audio]`;
  } else {
    throw new Error("No audio source was provided.");
  }

  // apad keeps an audio stream present through the whole slideshow; -shortest
  // retains the video duration whether the narration is shorter or longer.
  args.push(
    "-filter_complex", audioFilter,
    "-map", "0:v:0", "-map", "[audio]",
    "-c:v", "copy", "-c:a", "aac", "-b:a", "128k",
    "-shortest", "-movflags", "+faststart",
    outFile,
  );
  const res = await run("ffmpeg", args, 180000);
  if (res.code !== 0) throw new Error(`ffmpeg failed to add audio: ${res.stderr.slice(-300)}`);
}

const IMAGE_EXTS = new Set([".png", ".jpg", ".jpeg", ".webp"]);
const VIDEO_EXTS = new Set([".mp4", ".mov", ".webm", ".m4v"]);

/** Sniff the real content type from magic bytes; returns 'image' | 'video' | null. */
export function sniffUploadKind(filePath: string): "image" | "video" | null {
  let fd: number | undefined;
  try {
    fd = fs.openSync(filePath, "r");
    const buf = Buffer.alloc(16);
    fs.readSync(fd, buf, 0, 16, 0);
    // PNG
    if (buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image";
    // JPEG
    if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image";
    // WebP (RIFF....WEBP)
    if (buf.slice(0, 4).toString("ascii") === "RIFF" && buf.slice(8, 12).toString("ascii") === "WEBP") return "image";
    // MP4 / MOV / M4V (ftyp box)
    if (buf.slice(4, 8).toString("ascii") === "ftyp") return "video";
    // WebM / Matroska (EBML)
    if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) return "video";
    return null;
  } catch {
    return null;
  } finally {
    if (fd !== undefined) { try { fs.closeSync(fd); } catch {} }
  }
}

export function isImageUpload(fileName: string): boolean {
  return IMAGE_EXTS.has(path.extname(fileName).toLowerCase());
}
export function isVideoUpload(fileName: string): boolean {
  return VIDEO_EXTS.has(path.extname(fileName).toLowerCase());
}

// ===== Job processors =====
export async function processImageCreation(creation: MediaCreation): Promise<void> {
  return withOwnedMediaJob("media", creation.id, creation.userId, () => runImageCreation(creation));
}

async function runImageCreation(creation: MediaCreation): Promise<void> {
  ensureMediaDirs();
  try {
    await updateStatus(creation.id, { status: "processing" });
    const inputs = (creation.inputFiles || []).filter(isImageUpload).map(uploadFilePath).filter(fs.existsSync);
    const buf = await generateDoctrineImage(creation.prompt, inputs);
    const fileName = `media-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.png`;
    await trackMediaFile(creation.userId, "media", fileName, true);
    fs.writeFileSync(mediaFilePath(fileName), buf);
    await uploadToObjectStore(MEDIA_PREFIX + fileName, mediaFilePath(fileName));
    await updateStatus(creation.id, { status: "ready", filePath: fileName });
  } catch (err: any) {
    console.error("[media-studio] Image job failed:", err);
    await updateStatus(creation.id, { status: "error", error: String(err?.message || err).slice(0, 500) });
  } finally {
    cleanupUploads(creation);
  }
}

export async function processVideoCreation(
  creation: MediaCreation,
  aiSceneCount: number,
  narrate = false,
  addMusic = false,
): Promise<void> {
  return withOwnedMediaJob("media", creation.id, creation.userId, () => runVideoCreation(creation, aiSceneCount, narrate, addMusic));
}

async function runVideoCreation(
  creation: MediaCreation, aiSceneCount: number, narrate: boolean, addMusic: boolean,
): Promise<void> {
  ensureMediaDirs();
  const tmpFiles: string[] = [];
  let finalVideoPath: string | null = null;
  let keepFinalVideo = false;
  try {
    await updateStatus(creation.id, { status: "processing" });
    const uploads = (creation.inputFiles || []).map(f => ({ name: f, path: uploadFilePath(f) })).filter(u => fs.existsSync(u.path));
    const uploadedImages = uploads.filter(u => isImageUpload(u.name));
    const uploadedVideos = uploads.filter(u => isVideoUpload(u.name));

    // Budget the total runtime.
    let budget = MAX_TOTAL_VIDEO_SECONDS;
    budget -= uploadedVideos.length * MAX_UPLOAD_VIDEO_SEGMENT_SECONDS;
    const maxImageSegments = Math.max(1, Math.floor(budget / SEGMENT_SECONDS));
    const sceneCount = Math.min(aiSceneCount, Math.max(0, maxImageSegments - uploadedImages.length));

    // 1. AI scenes -> images
    const sceneImages: string[] = [];
    let scenes: string[] = [];
    if (sceneCount > 0) {
      scenes = await planVideoScenes(creation.prompt, sceneCount);
      for (const scene of scenes) {
        const buf = await generateDoctrineImage(scene, []);
        const f = mediaFilePath(`tmp-scene-${creation.id}-${sceneImages.length}.png`);
        await trackMediaFile(creation.userId, "media", path.basename(f));
        fs.writeFileSync(f, buf);
        tmpFiles.push(f);
        sceneImages.push(f);
      }
    }

    // 2. Build segments: uploaded videos first (as-is order), then images interleaved
    const segments: string[] = [];
    let idx = 0;
    const addImageSegment = async (img: string) => {
      const seg = mediaFilePath(`tmp-seg-${creation.id}-${idx}.mp4`);
      await trackMediaFile(creation.userId, "media", path.basename(seg));
      await imageToKenBurnsSegment(img, seg, idx % 2 === 0);
      tmpFiles.push(seg);
      segments.push(seg);
      idx++;
    };
    for (const u of uploadedVideos) {
      const seg = mediaFilePath(`tmp-seg-${creation.id}-${idx}.mp4`);
      await trackMediaFile(creation.userId, "media", path.basename(seg));
      await normalizeVideoSegment(u.path, seg);
      tmpFiles.push(seg);
      segments.push(seg);
      idx++;
    }
    for (const u of uploadedImages) await addImageSegment(u.path);
    for (const img of sceneImages) await addImageSegment(img);

    if (segments.length === 0) throw new Error("No usable content for the video.");

    const fileName = `media-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.mp4`;
    const videoPath = mediaFilePath(fileName);
    await trackMediaFile(creation.userId, "media", fileName, true);
    await trackMediaFile(creation.userId, "media", `${fileName}.txt`);
    finalVideoPath = videoPath;
    await concatSegments(segments, videoPath);
    if (narrate || addMusic) {
      const duration = await videoDurationSeconds(videoPath);
      let narrationPath: string | null = null;
      let musicPath: string | null = null;
      if (narrate) {
        narrationPath = mediaFilePath(`tmp-narration-${creation.id}.wav`);
        await trackMediaFile(creation.userId, "media", path.basename(narrationPath));
        tmpFiles.push(narrationPath);
        const script = await generateNarrationScript(creation.prompt, scenes, duration);
        fs.writeFileSync(narrationPath, await textToSpeech(script, "onyx", "wav"));
      }
      if (addMusic) {
        musicPath = mediaFilePath(`tmp-music-${creation.id}.wav`);
        await trackMediaFile(creation.userId, "media", path.basename(musicPath));
        tmpFiles.push(musicPath);
        await generateBackgroundMusic(musicPath, duration);
      }
      const narratedVideoPath = mediaFilePath(`tmp-narrated-${creation.id}.mp4`);
      await trackMediaFile(creation.userId, "media", path.basename(narratedVideoPath));
      tmpFiles.push(narratedVideoPath);
      await addAudioTrack(videoPath, narrationPath, musicPath, narratedVideoPath);
      fs.renameSync(narratedVideoPath, videoPath);
      tmpFiles.splice(tmpFiles.indexOf(narratedVideoPath), 1);
    }
    await uploadToObjectStore(MEDIA_PREFIX + fileName, videoPath);
    await updateStatus(creation.id, { status: "ready", filePath: fileName });
    keepFinalVideo = true;
  } catch (err: any) {
    console.error("[media-studio] Video job failed:", err);
    await updateStatus(creation.id, { status: "error", error: String(err?.message || err).slice(0, 500) });
  } finally {
    for (const f of tmpFiles) { try { fs.unlinkSync(f); } catch {} }
    if (finalVideoPath && !keepFinalVideo) {
      try { fs.unlinkSync(finalVideoPath); } catch {}
    }
    cleanupUploads(creation);
  }
}

function cleanupUploads(creation: MediaCreation) {
  for (const f of creation.inputFiles || []) {
    try { fs.unlinkSync(uploadFilePath(f)); } catch {}
  }
}
