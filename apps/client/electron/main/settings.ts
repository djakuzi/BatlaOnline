import { readFileSync, writeFileSync, renameSync, mkdirSync, rmSync } from 'node:fs';
import { dirname } from 'node:path';
import type { iSettings } from '../../contracts/settings';

export function parseSettings(value: unknown): iSettings {
  if (typeof value !== 'object' || value === null || !('startupFullscreen' in value) || typeof value.startupFullscreen !== 'boolean') {
    throw new Error('Invalid settings');
  }
  return { startupFullscreen: value.startupFullscreen };
}

export class SettingsStore {
  constructor(private readonly path: string) {}

  get(): iSettings {
    try {
      return parseSettings(JSON.parse(readFileSync(this.path, 'utf8')) as unknown);
    } catch (error) {
      if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'ENOENT') {
        return { startupFullscreen: false };
      }
      throw new Error('Settings could not be read', { cause: error });
    }
  }

  setStartupFullscreen(value: unknown): iSettings {
    if (typeof value !== 'boolean') throw new Error('Invalid fullscreen preference');
    const settings = { startupFullscreen: value };
    const temporaryPath = this.path + '.tmp';
    mkdirSync(dirname(this.path), { recursive: true });
    try {
      writeFileSync(temporaryPath, JSON.stringify(settings, null, 2) + '\n', { encoding: 'utf8', mode: 0o600 });
      renameSync(temporaryPath, this.path);
    } catch (error) {
      try {
        rmSync(temporaryPath, { force: true });
      } catch {
        // Preserve the original write failure.
      }
      throw new Error('Settings could not be saved', { cause: error });
    }
    return settings;
  }
}
