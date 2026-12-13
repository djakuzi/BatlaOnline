import { contextBridge, ipcRenderer } from 'electron';
import { API_CHANNEL } from '../contracts/api';
import { GAME_CHANNEL } from '../contracts/game';
import type { iBatlaBridge } from '../contracts/game';

const bridge: iBatlaBridge = {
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
