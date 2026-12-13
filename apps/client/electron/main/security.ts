import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const GAME_ORIGINS = new Set(['https://batla-online.com', 'https://ru.batla-online.com']);
export const GAME_URL = 'https://batla-online.com/play';
export const DEV_ORIGIN = 'http://127.0.0.1:5173';

export function isGameUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password && GAME_ORIGINS.has(url.origin);
  } catch {
    return false;
  }
}

export function isShellUrl(value: string, entry: string, dev: boolean): boolean {
  try {
    const url = new URL(value);
    if (dev) {
      return url.origin === DEV_ORIGIN && url.pathname === '/' && !url.username && !url.password;
    }
    return url.protocol === 'file:' && !url.host && !url.search && fileURLToPath(url) === resolve(entry);
  } catch {
    return false;
  }
}
