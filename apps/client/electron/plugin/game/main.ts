import { ipcMain } from 'electron';
import { IS_SMOKE } from '../../config';
import { validateIpcSender } from '../../main/ipc';
import { getGameView } from '../../main/window';
import { GAME_CHANNEL } from './channel';

export function registerGamePlugin() {
  ipcMain.handle(GAME_CHANNEL.visible, (event, value: unknown) => {
    validateIpcSender(event);
    if (typeof value !== 'boolean') throw new Error('Invalid visibility');
    if (!IS_SMOKE) getGameView()?.setVisible(value);
  });
  ipcMain.handle(GAME_CHANNEL.reload, (event) => {
    validateIpcSender(event);
    if (!IS_SMOKE) getGameView()?.reload();
  });
  ipcMain.handle(GAME_CHANNEL.status, (event) => {
    validateIpcSender(event);
    return getGameView()?.getStatus() ?? { status: 'idle', error: null };
  });
}
