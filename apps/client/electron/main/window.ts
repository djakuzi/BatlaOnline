import { BrowserWindow } from 'electron';
import { join } from 'node:path';
import { IS_DEV, IS_SMOKE, SHELL_ENTRY } from '../config';
import { GameView } from '../plugin/game/controller';
import type { SettingsStore } from '../plugin/settings/store';
import { DEV_ORIGIN, isShellUrl } from './security';

let mainWindow: BrowserWindow | null = null;
let game: GameView | null = null;

export function getMainWindow() {
  return mainWindow;
}

export function getGameView() {
  return game;
}

export function focusMainWindow() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.focus();
}

export async function createMainWindow(settings: SettingsStore) {
  let startupFullscreen = false;
  try {
    startupFullscreen = settings.get().startupFullscreen;
  } catch {
    // Open a recoverable window even when settings cannot be read.
  }
  const window = new BrowserWindow({
    title: 'Batla Desktop',
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 640,
    show: false,
    fullscreen: !IS_SMOKE && startupFullscreen,
    webPreferences: {
      preload: join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      webSecurity: true,
      webviewTag: false,
    },
  });
  mainWindow = window;
  window.webContents.setZoomFactor(1);
  window.webContents.on('zoom-changed', () => window.webContents.setZoomFactor(1));
  const controller = new GameView(window);
  game = controller;
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', (event) => {
    if (!isShellUrl(event.url, SHELL_ENTRY, IS_DEV)) event.preventDefault();
  });
  window.webContents.on('will-redirect', (event) => {
    if (event.isMainFrame && !isShellUrl(event.url, SHELL_ENTRY, IS_DEV)) event.preventDefault();
  });
  window.on('resize', () => controller.layout());
  window.on('enter-full-screen', () => controller.layout());
  window.on('leave-full-screen', () => controller.layout());
  window.on('close', () => controller.dispose());
  window.on('closed', () => {
    controller.dispose();
    if (mainWindow === window) {
      mainWindow = null;
      game = null;
    }
  });
  if (!IS_SMOKE) window.once('ready-to-show', () => window.show());
  if (IS_DEV) await window.loadURL(DEV_ORIGIN);
  else await window.loadFile(SHELL_ENTRY, IS_SMOKE ? { hash: '/settings' } : undefined);
  return window;
}
