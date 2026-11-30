import { Platform } from "react-native";
import { Directory, File, FileMode, Paths } from "expo-file-system";
import * as Crypto from "expo-crypto";
import * as Sharing from "expo-sharing";
import { apiOrigin, authenticatedFetch, currentPrincipal, registerSessionCleanup, sessionEpoch } from "./api";

export type LocalPrivateFile = { uri: string; mime: string };
const MAX_FILE = 128 * 1024 * 1024;
const MAX_CACHE = 192 * 1024 * 1024;
const WEB_MAX = 20 * 1024 * 1024;
const operations = new Set<{ abort: AbortController; done: Promise<unknown> }>();
const sharedFiles = new Map<string, Promise<LocalPrivateFile>>();
const blobs = new Map<string, { file: LocalPrivateFile; size: number }>();
const leases = new Map<string, number>();
const issued = new Map<string, number>();
const extension: Record<string, string> = {
  "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp",
  "video/mp4": "mp4", "video/quicktime": "mov", "audio/mpeg": "mp3", "audio/mp4": "m4a",
};
const root = () => new Directory(Paths.cache, "isb-private");
const digest = (value: string) => Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, value);
export function leasePrivateFile(uri: string) {
  if (issued.get(uri) !== sessionEpoch()) throw new Error("Your account changed. Reopen this media.");
  leases.set(uri, (leases.get(uri) ?? 0) + 1);
  let released = false;
  return () => { if (released) return; released = true; const count = (leases.get(uri) ?? 1) - 1; if (count > 0) leases.set(uri, count); else leases.delete(uri); };
}
function issue(file: LocalPrivateFile, epoch: number) { issued.set(file.uri, epoch); return file; }
function guardedOperation<T>(work: (signal: AbortSignal) => Promise<T>): Promise<T> {
  const abort = new AbortController();
  const operation = { abort, done: Promise.resolve() as Promise<unknown> };
  const done = work(abort.signal).finally(() => operations.delete(operation));
  operation.done = done; operations.add(operation);
  return done;
}
function sharedFile(key: string, work: (signal: AbortSignal) => Promise<LocalPrivateFile>) {
  const id = `${sessionEpoch()}:${key}`;
  const existing = sharedFiles.get(id);
  if (existing) return existing;
  const pending = guardedOperation(work);
  sharedFiles.set(id, pending);
  const forget = () => { if (sharedFiles.get(id) === pending) sharedFiles.delete(id); };
  void pending.then(forget, forget);
  return pending;
}
function check(epoch: number, signal: AbortSignal) {
  if (signal.aborted || epoch !== sessionEpoch()) throw new Error("Your account changed. Open the file again.");
}
function privatePath(input: string) {
  const url = new URL(input, apiOrigin());
  if (url.origin !== apiOrigin() || url.username || url.password ||
      !/^\/api\/(?:media\/\d+\/file|clips\/\d+\/file|community\/posts\/\d+\/media)$/.test(url.pathname)) {
    throw new Error("This is not a trusted private media file.");
  }
  return `${url.pathname}${url.searchParams.get("download") === "1" ? "?download=1" : ""}`;
}
async function trimCache(keep: string) {
  const directory = root();
  const files: File[] = [];
  if (!directory.exists) return;
  for (const owner of directory.list()) {
    if (owner instanceof Directory) for (const file of owner.list()) if (file instanceof File) files.push(file);
  }
  let total = files.reduce((sum, file) => sum + file.size, 0);
  for (const file of files.sort((a, b) => (a.modificationTime ?? 0) - (b.modificationTime ?? 0))) {
    if (total <= MAX_CACHE) break;
    if (file.uri === keep || leases.has(file.uri)) continue;
    const size = file.size; file.delete(); total -= size;
  }
  if (total > MAX_CACHE) throw new Error("Close another media preview to free cache space.");
}
async function saveResponse(response: Response, key: string, scope: string, epoch: number, signal: AbortSignal): Promise<LocalPrivateFile> {
  if (!response.ok) {
    throw new Error(response.status === 410 ? "This file is no longer available. Regenerate it in the studio."
      : response.status === 401 || response.status === 403 ? "Sign in with an account that can access this file."
      : `The file could not be loaded (${response.status}).`);
  }
  const mime = (response.headers.get("content-type") ?? "").split(";")[0].trim();
  const ext = extension[mime];
  if (!ext) throw new Error("The server did not return a supported media file.");
  const cap = Platform.OS === "web" ? WEB_MAX : MAX_FILE;
  if (Number(response.headers.get("content-length") ?? 0) > cap) throw new Error("This file is too large for the preview cache.");
  const reader = response.body?.getReader();
  if (!reader) throw new Error("Streaming file downloads are unavailable on this device.");
  let handle: ReturnType<File["open"]> | undefined;
  let target: File | undefined;
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let received = 0;
  try {
    if (Platform.OS !== "web") {
      const folder = new Directory(root(), scope); folder.create({ intermediates: true, idempotent: true });
      target = new File(folder, `${key}.${ext}`);
      target.create({ overwrite: true });
      handle = target.open(FileMode.ReadWrite);
    }
    while (true) {
      check(epoch, signal);
      const part = await reader.read();
      if (part.done) break;
      received += part.value.byteLength;
      if (received > cap) throw new Error("The file exceeded the device cache limit.");
      if (handle) await handle.writeBytes(part.value);
      else chunks.push(new Uint8Array(part.value));
    }
    check(epoch, signal);
    if (!received) throw new Error("The server returned an empty media file.");
    handle?.close(); handle = undefined;
    if (target) { await trimCache(target.uri); return issue({ uri: target.uri, mime }, epoch); }
    const blob = new Blob(chunks, { type: mime });
    const file = { uri: URL.createObjectURL(blob), mime };
    if ([...blobs.values()].reduce((sum, item) => sum + item.size, 0) + blob.size > WEB_MAX * 2) {
      for (const [oldKey, old] of blobs) if (!leases.has(old.file.uri)) { URL.revokeObjectURL(old.file.uri); blobs.delete(oldKey); }
    }
    if ([...blobs.values()].reduce((sum, item) => sum + item.size, 0) + blob.size > WEB_MAX * 2) {
      URL.revokeObjectURL(file.uri);
      throw new Error("Close another media preview to free cache space.");
    }
    blobs.set(`${scope}:${key}`, { file, size: blob.size });
    return issue(file, epoch);
  } catch (error) {
    handle?.close();
    if (target?.exists) target.delete();
    throw error;
  } finally { await reader.cancel().catch(() => {}); reader.releaseLock(); }
}
export function getPrivateFile(input: string): Promise<LocalPrivateFile> {
  return sharedFile(`private:${input}`, async signal => {
    const owner = currentPrincipal();
    if (!owner) throw new Error("Sign in before opening private media.");
    const epoch = sessionEpoch(), path = privatePath(input);
    const scope = await digest(owner), key = await digest(path);
    check(epoch, signal);
    // Revalidate ownership on every open, including cached files.
    const metadata = await authenticatedFetch(path, { method: "HEAD", signal, redirect: "error" });
    if (!metadata.ok) return saveResponse(metadata as unknown as Response, key, scope, epoch, signal);
    check(epoch, signal);
    const mime = (metadata.headers.get("content-type") ?? "").split(";")[0], ext = extension[mime];
    if (ext && Platform.OS !== "web") {
      const cached = new File(root(), scope, `${key}.${ext}`);
      if (cached.exists && cached.size > 0) return issue({ uri: cached.uri, mime }, epoch);
    }
    const browser = blobs.get(`${scope}:${key}`);
    if (browser) return issue(browser.file, epoch);
    const response = await authenticatedFetch(path, { signal, redirect: "error" });
    return saveResponse(response as unknown as Response, key, scope, epoch, signal);
  });
}
export function getSpeechFile(text: string, voice = "onyx", lang = "en"): Promise<LocalPrivateFile> {
  return sharedFile(`speech:${JSON.stringify({ text, voice, lang })}`, async signal => {
    if (!text.trim() || text.length > 3000) throw new Error("Read speech in chunks of at most 3,000 characters.");
    const epoch = sessionEpoch(), body = JSON.stringify({ text, voice, lang });
    const scope = await digest(currentPrincipal() ?? "anonymous-speech"), key = await digest(body);
    check(epoch, signal);
    if (Platform.OS !== "web") {
      const cached = new File(root(), scope, `${key}.mp3`);
      if (cached.exists && cached.size > 0) return issue({ uri: cached.uri, mime: "audio/mpeg" }, epoch);
    } else {
      const cached = blobs.get(`${scope}:${key}`);
      if (cached) return issue(cached.file, epoch);
    }
    const response = await authenticatedFetch("/api/tts", { method: "POST", headers: { "Content-Type": "application/json" }, body, signal });
    return saveResponse(response as unknown as Response, key, scope, epoch, signal);
  });
}
export async function sharePrivateFile(path: string) {
  const file = await getPrivateFile(path);
  if (Platform.OS === "web") {
    const anchor = document.createElement("a");
    anchor.href = file.uri; anchor.download = `isb-creation.${extension[file.mime] ?? "bin"}`; anchor.click(); return;
  }
  if (!(await Sharing.isAvailableAsync())) throw new Error("Sharing is not available on this device.");
  const release = leasePrivateFile(file.uri);
  try { await Sharing.shareAsync(file.uri, { mimeType: file.mime }); }
  finally { release(); }
}
export type NativeUpload = { uri: string; name?: string; fileName?: string | null; mimeType?: string | null; size?: number; file?: Blob };
export async function appendNativeUpload(form: FormData, field: string, asset: NativeUpload) {
  const blob = Platform.OS === "web" ? (asset.file ?? await (await fetch(asset.uri)).blob()) : new File(asset.uri);
  const mime = asset.mimeType || blob.type;
  const cap = mime.startsWith("video/") ? 100 * 1024 * 1024 : 20 * 1024 * 1024;
  if (!/^(image\/(?:jpeg|png|webp)|video\/(?:mp4|quicktime|webm))$/.test(mime) || blob.size > cap) {
    throw new Error("Choose a supported image up to 20 MB or video up to 100 MB.");
  }
  form.append(field, blob, asset.name || asset.fileName || `upload.${extension[mime] ?? "bin"}`);
}
registerSessionCleanup(async () => {
  const pending = [...operations];
  for (const operation of pending) operation.abort.abort();
  await Promise.allSettled(pending.map(operation => operation.done));
  for (const { file } of blobs.values()) URL.revokeObjectURL(file.uri);
  blobs.clear(); sharedFiles.clear(); leases.clear(); issued.clear();
  if (Platform.OS !== "web") { const directory = root(); if (directory.exists) directory.delete(); }
});
