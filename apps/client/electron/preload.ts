import { contextBridge, ipcRenderer } from 'electron';
import { API_CHANNEL } from '../contracts/api';
import { SETTINGS_CHANNEL } from '../contracts/settings';
import { GAME_CHANNEL } from '../contracts/game';
import type { iBatlaBridge } from '../contracts/game';

const bridge: iBatlaBridge = {
  settings: {
    get: () => ipcRenderer.invoke(SETTINGS_CHANNEL.get),
    setStartupFullscreen: (value) => ipcRenderer.invoke(SETTINGS_CHANNEL.setStartupFullscreen, value),
    getSystemInfo: () => ipcRenderer.invoke(SETTINGS_CHANNEL.getSystemInfo),
  },
  api: {
    probe: (query) => ipcRenderer.invoke(API_CHANNEL.probe, query),
    copyReport: () => ipcRenderer.invoke(API_CHANNEL.copyReport),
  },
  game: {
    setVisible: (value) => ipcRenderer.invoke(GAME_CHANNEL.visible, value),
    reload: () => ipcRenderer.invoke(GAME_CHANNEL.reload),
    getStatus: () => ipcRenderer.invoke(GAME_CHANNEL.status),
  },
  window: {
    toggleFullscreen: () => ipcRenderer.invoke(GAME_CHANNEL.fullscreen),
  },
};

contextBridge.exposeInMainWorld('batla', bridge);
