export const SETTINGS_CHANNEL = {
  get: 'settings:get',
  setStartupFullscreen: 'settings:startup-fullscreen',
  getSystemInfo: 'settings:system-info',
} as const;

export interface iSettings {
  startupFullscreen: boolean;
}

export interface iSystemInfo {
  appVersion: string;
  electronVersion: string;
  platform: string;
  architecture: string;
  osRelease: string;
}
