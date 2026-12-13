import { registerApiPlugin } from '../plugin/api/main';
import { registerGamePlugin } from '../plugin/game/main';
import { registerSettingsPlugin } from '../plugin/settings/main';
import type { SettingsStore } from '../plugin/settings/store';
import { registerWindowPlugin } from '../plugin/window/main';

export function registerElectronPlugins(settings: SettingsStore) {
  registerApiPlugin();
  registerGamePlugin();
  registerSettingsPlugin(settings);
  registerWindowPlugin();
}
