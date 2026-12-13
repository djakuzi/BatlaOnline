import { ipcRenderer } from 'electron';
import { GAME_CHANNEL } from './channel';
import type { iGamePlugin } from './type';

export const gamePreloadPlugin: iGamePlugin = {
  setVisible: (value) => ipcRenderer.invoke(GAME_CHANNEL.visible, value),
  reload: () => ipcRenderer.invoke(GAME_CHANNEL.reload),
  getStatus: () => ipcRenderer.invoke(GAME_CHANNEL.status),
};
