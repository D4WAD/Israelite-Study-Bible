import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import { api } from './api';

/**
 * Public offline Scripture library. Stores the server's public pack items
 * ({url, body}) as individual files keyed by the exact public GET path, so
 * readers can fall back to them when the network is unavailable.
 * Contains only public data — never private/account data — so it survives
 * account switching by design (see runtime contract).
 */
export const offlineSupported = Platform.OS !== 'web' && !!FileSystem.documentDirectory;
const ROOT = (FileSystem.documentDirectory ?? '') + 'isb-public-library/';
const META = ROOT + 'meta.json';
const RECENT = ROOT + 'recent/';
const RECENT_INDEX = RECENT + 'index.json';
const RECENT_LIMIT = 32;
let storageGeneration = 0;
let recentWrites: Promise<void> = Promise.resolve();

/** Never put an account response in the public, cross-account Scripture cache. */
function recentPublicPath(url: string) {
  if (url.length > 1500 || !url.startsWith('/api/')) return false;
  const parsed = new URL(url, 'https://offline.invalid');
  if (!/^\/api\/(?:books(?:\/\d+\/(?:chapters\/\d+|introduction))?|strongs\/(?:chapter|[HG]\d+(?:\/(?:verses|usage))?)|(?:dictionary|crudens)\/[^/]+|name-(?:replacements|pronunciations))$/i.test(parsed.pathname)) return false;
  return [...parsed.searchParams.keys()].every(key =>
    ['version', 'nameStyle', 'cGod', 'cMessiah', 'cElohim', 'cIsrael', 'bookId', 'chapter', 'lang'].includes(key));
}

export interface OfflineManifest {
  revision: string; packs: string[]; requestCount: number; itemCount: number;
  scope: { books: number; chapters: number; strongsEntries: number; dictionaryEntries: number; crudensEntries: number; bibleVersions: string[] };
}
export interface OfflineMeta { revision: string; completed: string[]; updatedAt: number; complete: boolean }

function hash(url: string) {
  let a = 0x811c9dc5, b = 0x01000193 ^ 0x5bd1e995;
  for (let i = 0; i < url.length; i++) {
    const c = url.charCodeAt(i);
    a = Math.imul(a ^ c, 0x01000193) >>> 0;
    b = Math.imul(b ^ c, 0x5bd1e995) >>> 0;
  }
  return a.toString(16).padStart(8, '0') + b.toString(16).padStart(8, '0');
}
const fileFor = (url: string) => ROOT + 'items/' + hash(url) + '.json';
const recentFileFor = (url: string) => RECENT + hash(url) + '.json';

function cacheRecent(url: string, body: unknown, generation: number) {
  if (!offlineSupported || !recentPublicPath(url)) return Promise.resolve();
  const serialized = JSON.stringify({ url, body });
  // Keep opportunistic reading bounded separately from the explicit full download.
  if (serialized.length > 1024 * 1024) return Promise.resolve();
  const write = recentWrites.then(async () => {
    if (generation !== storageGeneration) return;
    await FileSystem.makeDirectoryAsync(RECENT, { intermediates: true });
    let entries: string[] = [];
    try {
      const saved = JSON.parse(await FileSystem.readAsStringAsync(RECENT_INDEX));
      if (Array.isArray(saved)) entries = saved.filter((entry): entry is string =>
        typeof entry === 'string' && recentPublicPath(entry)).slice(-RECENT_LIMIT);
    } catch { /* The first read has no recent index. */ }
    const next = [...entries.filter(entry => entry !== url), url];
    while (next.length > RECENT_LIMIT) {
      await FileSystem.deleteAsync(recentFileFor(next.shift()!), { idempotent: true });
    }
    await FileSystem.writeAsStringAsync(recentFileFor(url), serialized);
    await FileSystem.writeAsStringAsync(RECENT_INDEX, JSON.stringify(next));
  });
  recentWrites = write.catch(() => undefined);
  return write;
}

export async function readMeta(): Promise<OfflineMeta | null> {
  if (!offlineSupported) return null;
  try {
    const info = await FileSystem.getInfoAsync(META);
    if (!info.exists) return null;
    return JSON.parse(await FileSystem.readAsStringAsync(META));
  } catch { return null; }
}
async function writeMeta(meta: OfflineMeta) { await FileSystem.writeAsStringAsync(META, JSON.stringify(meta)); }

export async function readOffline<T>(url: string): Promise<T | undefined> {
  if (!offlineSupported) return undefined;
  for (const path of [recentFileFor(url), fileFor(url)]) {
    try {
      const info = await FileSystem.getInfoAsync(path);
      if (!info.exists) continue;
      const item = JSON.parse(await FileSystem.readAsStringAsync(path)) as { url: string; body: T };
      if (item.url === url) return item.body;
    } catch { /* An incomplete item cannot replace a valid downloaded pack. */ }
  }
  return undefined;
}

/** Public GET with transparent fallback to the downloaded library. */
export async function publicGet<T>(url: string): Promise<T> {
  const generation = storageGeneration;
  try {
    const data = await api<T>(url);
    // Failure to cache must not discard successfully fetched Scripture.
    try { await cacheRecent(url, data, generation); }
    catch { console.warn('Recently read Scripture could not be cached on this device.'); }
    return data;
  }
  catch (error) {
    const status = (error as { status?: number })?.status;
    if (status && status >= 400 && status < 500 && status !== 408 && status !== 429) throw error;
    const saved = await readOffline<T>(url);
    if (saved !== undefined) return saved;
    throw error;
  }
}

export async function freeSpace(): Promise<number | null> {
  if (!offlineSupported) return null;
  try { return await FileSystem.getFreeDiskStorageAsync(); } catch { return null; }
}

export type DownloadProgress = { done: number; total: number };
export async function downloadLibrary(manifest: OfflineManifest, onProgress: (p: DownloadProgress) => void, cancelled: () => boolean) {
  if (!offlineSupported) throw new Error('Offline downloads are available in the iPhone app.');
  await FileSystem.makeDirectoryAsync(ROOT + 'items/', { intermediates: true });
  let meta = await readMeta();
  if (!meta || meta.revision !== manifest.revision) meta = { revision: manifest.revision, completed: [], updatedAt: Date.now(), complete: false };
  const done = new Set(meta.completed);
  onProgress({ done: done.size, total: manifest.packs.length });
  for (const pack of manifest.packs) {
    if (cancelled()) break;
    if (done.has(pack)) continue;
    const data = await api<{ items: { url: string; body: unknown }[] }>(pack);
    for (const item of data.items ?? []) {
      if (!item || typeof item.url !== 'string' || !item.url.startsWith('/api/')) continue;
      await FileSystem.writeAsStringAsync(fileFor(item.url), JSON.stringify(item));
    }
    done.add(pack);
    meta = { ...meta, completed: [...done], updatedAt: Date.now(), complete: done.size >= manifest.packs.length };
    await writeMeta(meta);
    onProgress({ done: done.size, total: manifest.packs.length });
  }
  return meta;
}

export async function removeLibrary() {
  if (!offlineSupported) return;
  storageGeneration++;
  await recentWrites;
  await FileSystem.deleteAsync(ROOT, { idempotent: true });
}
