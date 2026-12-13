import { contextBridge, ipcRenderer } from 'electron';
import { GAME_CHANNEL } from '../contracts/game';
import type { iBatlaBridge } from '../contracts/game';

const bridge: iBatlaBridge = {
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
