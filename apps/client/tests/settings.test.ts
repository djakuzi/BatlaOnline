import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { SettingsStore, parseSettings } from '../electron/plugin/settings/store';

describe('settings persistence', () => {
  let directory: string;
  beforeEach(() => { directory = mkdtempSync(join(tmpdir(), 'batla-settings-')); });
  afterEach(() => { rmSync(directory, { recursive: true, force: true }); });

  it('defaults to windowed mode and persists the setting', () => {
    const path = join(directory, 'settings.json');
    const store = new SettingsStore(path);
    expect(store.get()).toEqual({ startupFullscreen: false });
    expect(store.setStartupFullscreen(true)).toEqual({ startupFullscreen: true });
    expect(new SettingsStore(path).get()).toEqual({ startupFullscreen: true });
  });
  it('rejects invalid IPC values and invalid stored settings', () => {
    const path = join(directory, 'settings.json');
    const store = new SettingsStore(path);
    expect(() => store.setStartupFullscreen('true')).toThrow();
    expect(() => parseSettings(null)).toThrow();
    expect(() => parseSettings({ startupFullscreen: 1 })).toThrow();
    writeFileSync(path, '{broken');
    expect(() => store.get()).toThrow('Settings could not be read');
    store.setStartupFullscreen(false);
    expect(store.get()).toEqual({ startupFullscreen: false });
  });
});
