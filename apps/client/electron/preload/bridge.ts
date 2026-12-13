import { apiPreloadPlugin } from '../plugin/api/preload';
import { gamePreloadPlugin } from '../plugin/game/preload';
import { settingsPreloadPlugin } from '../plugin/settings/preload';
import { windowPreloadPlugin } from '../plugin/window/preload';
import type { iBatlaBridge } from '../type/bridge.type';

export function createElectronBridge(): iBatlaBridge {
  return {
    api: apiPreloadPlugin,
    game: gamePreloadPlugin,
    settings: settingsPreloadPlugin,
    window: windowPreloadPlugin,
  };
}
