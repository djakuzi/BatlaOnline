import type { iApiPlugin } from '../plugin/api/type';
import type { iGamePlugin } from '../plugin/game/type';
import type { iSettingsPlugin } from '../plugin/settings/type';
import type { iWindowPlugin } from '../plugin/window/type';

export interface iBatlaBridge {
  api: iApiPlugin;
  game: iGamePlugin;
  settings: iSettingsPlugin;
  window: iWindowPlugin;
}
