import { ipcMain } from 'electron';
import { validateIpcSender } from '../../main/ipc';
import { WINDOW_CHANNEL } from './channel';

export function registerWindowPlugin() {
  ipcMain.handle(WINDOW_CHANNEL.fullscreen, (event) => {
    const window = validateIpcSender(event);
    window.setFullScreen(!window.isFullScreen());
  });
}
