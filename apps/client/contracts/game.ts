import type { iSettings, iSystemInfo } from './settings';
import type { iProbeReport } from './api';

export const GAME_CHANNEL = {
  visible: 'game:visible',
  reload: 'game:reload',
  status: 'game:status',
  fullscreen: 'window:fullscreen',
} as const;

export type tGameStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface iGameState {
  status: tGameStatus;
  error: string | null;
}

export interface iBatlaBridge {
  settings: {
    get(): Promise<iSettings>;
    setStartupFullscreen(value: boolean): Promise<iSettings>;
    getSystemInfo(): Promise<iSystemInfo>;
  };
  api: { probe(query: string): Promise<iProbeReport>; copyReport(): Promise<boolean> };
  game: {
    setVisible(value: boolean): Promise<void>;
    reload(): Promise<void>;
    getStatus(): Promise<iGameState>;
  };
  window: {
    toggleFullscreen(): Promise<void>;
  };
}
