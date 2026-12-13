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

export interface iSettingsPlugin {
  get(): Promise<iSettings>;
  setStartupFullscreen(value: boolean): Promise<iSettings>;
  getSystemInfo(): Promise<iSystemInfo>;
}
