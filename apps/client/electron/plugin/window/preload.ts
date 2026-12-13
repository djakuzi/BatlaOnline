import { ipcRenderer } from 'electron';
import { WINDOW_CHANNEL } from './channel';
import type { iWindowPlugin } from './type';

export const windowPreloadPlugin: iWindowPlugin = {
  toggleFullscreen: () => ipcRenderer.invoke(WINDOW_CHANNEL.fullscreen),
};
