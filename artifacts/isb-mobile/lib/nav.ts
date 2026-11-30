import { router } from 'expo-router';

/** Opens the reader tab at a reference. A nonce makes repeat taps on the same reference re-scroll. */
export function openReader(book: number | string, chapter: number | string, verse?: number | string | null) {
  router.navigate({ pathname: '/', params: { book: String(book), chapter: String(chapter), ...(verse ? { verse: String(verse) } : {}), n: String(Date.now()) } });
}
