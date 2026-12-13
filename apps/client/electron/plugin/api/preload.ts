import { ipcRenderer } from 'electron';
import { API_CHANNEL } from './channel';
import type { iApiPlugin } from './type';

export const apiPreloadPlugin: iApiPlugin = {
  probe: (query) => ipcRenderer.invoke(API_CHANNEL.probe, query),
  copyReport: () => ipcRenderer.invoke(API_CHANNEL.copyReport),
};
