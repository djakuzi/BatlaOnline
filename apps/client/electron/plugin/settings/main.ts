import { app, ipcMain } from 'electron';
import { release } from 'node:os';
import { validateIpcSender } from '../../main/ipc';
import { SETTINGS_CHANNEL } from './channel';
import type { SettingsStore } from './store';

export function registerSettingsPlugin(settings: SettingsStore) {
  ipcMain.handle(SETTINGS_CHANNEL.get, (event) => {
    validateIpcSender(event);
    return settings.get();
  });
  ipcMain.handle(SETTINGS_CHANNEL.setStartupFullscreen, (event, value: unknown) => {
    validateIpcSender(event);
    return settings.setStartupFullscreen(value);
  });
  ipcMain.handle(SETTINGS_CHANNEL.getSystemInfo, (event) => {
    validateIpcSender(event);
    return { appVersion: app.getVersion(), electronVersion: process.versions.electron, platform: process.platform, architecture: process.arch, osRelease: release() };
  });
}
