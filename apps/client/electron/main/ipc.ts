import type { IpcMainInvokeEvent } from 'electron';
import { IS_DEV, SHELL_ENTRY } from '../config';
import { isShellUrl } from './security';
import { getMainWindow } from './window';

export function validateIpcSender(event: IpcMainInvokeEvent) {
  const window = getMainWindow();
  if (!window || window.isDestroyed() || event.sender !== window.webContents ||
      !event.senderFrame || event.senderFrame !== window.webContents.mainFrame ||
      !isShellUrl(event.senderFrame.url, SHELL_ENTRY, IS_DEV)) {
    throw new Error('Untrusted IPC sender');
  }
  return window;
}
