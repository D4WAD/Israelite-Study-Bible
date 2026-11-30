import { parseReaderLink, readerPath } from '../lib/deep-link';

/**
 * Expo Router system-path rewrite. Runs for every incoming OS link before routing.
 * - com.isb.app://auth?... : routed to /auth WITHOUT the query, so the one-use code/state never
 *   reaches router params, history or logs. AuthProvider consumes the raw URL from Linking itself.
 * - com.isb.app://read?book=&chapter=&verse= : validated and sent to the reader position.
 * - Anything else keeps Expo Router's normal handling; malformed reader links go to the reader home.
 */
export function redirectSystemPath({ path }: { path: string; initial: boolean }): string {
  try {
    const scheme = path.match(/^([a-z][a-z0-9+.-]*):\/\/(.*)$/i);
    if (scheme && scheme[1].toLowerCase() !== 'com.isb.app') return '/';
    const first = (scheme ? scheme[2] : path).replace(/^\/+/, '').split(/[/?#]/)[0].toLowerCase();
    if (first === 'auth') return '/auth';
    if (first === 'read' || path.includes('book=')) {
      const target = parseReaderLink(path);
      return target ? readerPath(target) : '/';
    }
    return path;
  } catch {
    return '/';
  }
}
