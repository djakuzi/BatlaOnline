import { ipcRenderer } from 'electron';
import { SETTINGS_CHANNEL } from './channel';
import type { iSettingsPlugin } from './type';

export const settingsPreloadPlugin: iSettingsPlugin = {
  get: () => ipcRenderer.invoke(SETTINGS_CHANNEL.get),
  setStartupFullscreen: (value) => ipcRenderer.invoke(SETTINGS_CHANNEL.setStartupFullscreen, value),
  getSystemInfo: () => ipcRenderer.invoke(SETTINGS_CHANNEL.getSystemInfo),
};
