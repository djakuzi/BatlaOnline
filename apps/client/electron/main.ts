import { app, BrowserWindow, clipboard, ipcMain, session } from 'electron';
import type { IpcMainInvokeEvent } from 'electron';
import { join } from 'node:path';
import { API_CHANNEL } from '../contracts/api';
import { ApiProbe } from './main/api/probe';
import { GAME_CHANNEL } from '../contracts/game';
import { GameView } from './main/game';
import { DEV_ORIGIN, isShellUrl } from './main/security';

const apiProbe = new ApiProbe();
let mainWindow: BrowserWindow | null = null;
let game: GameView | null = null;
const entry = join(__dirname, '../dist/index.html');
const dev = !app.isPackaged && !!process.env.VITE_DEV_SERVER_URL;

function validate(event: IpcMainInvokeEvent) {
  const window = mainWindow;
  if (!window || window.isDestroyed() || event.sender !== window.webContents ||
      !event.senderFrame || event.senderFrame !== window.webContents.mainFrame ||
      !isShellUrl(event.senderFrame.url, entry, dev)) {
    throw new Error('Untrusted IPC sender');
  }
  return window;
}

function registerIpc() {
  ipcMain.handle(API_CHANNEL.probe, (event, query: unknown) => {
    validate(event);
    return apiProbe.run(query);
  });
  ipcMain.handle(API_CHANNEL.copyReport, (event) => {
    validate(event);
    const report = apiProbe.getReportText();
    if (!report) return false;
    clipboard.writeText(report);
    return true;
  });
  ipcMain.handle(GAME_CHANNEL.visible, (event, value: unknown) => {
    validate(event);
    if (typeof value !== 'boolean') throw new Error('Invalid visibility');
    game?.setVisible(value);
  });
  ipcMain.handle(GAME_CHANNEL.reload, (event) => {
    validate(event);
    game?.reload();
  });
  ipcMain.handle(GAME_CHANNEL.status, (event) => {
    validate(event);
    return game?.getStatus() ?? { status: 'idle', error: null };
  });
  ipcMain.handle(GAME_CHANNEL.fullscreen, (event) => {
    const window = validate(event);
    window.setFullScreen(!window.isFullScreen());
  });
}

async function createWindow() {
  const window = new BrowserWindow({
    title: 'Batla Desktop',
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 640,
    show: false,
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
  const controller = new GameView(window);
  game = controller;
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', (event) => {
    if (!isShellUrl(event.url, entry, dev)) event.preventDefault();
  });
  window.webContents.on('will-redirect', (event) => {
    if (event.isMainFrame && !isShellUrl(event.url, entry, dev)) event.preventDefault();
  });
  window.on('resize', () => controller.layout());
  window.on('enter-full-screen', () => controller.layout());
  window.on('leave-full-screen', () => controller.layout());
  window.on('closed', () => {
    controller.dispose();
    if (mainWindow === window) {
      mainWindow = null;
      game = null;
    }
  });
  window.once('ready-to-show', () => window.show());
  if (dev) await window.loadURL(DEV_ORIGIN);
  else await window.loadFile(entry);
}

app.whenReady().then(async () => {
  if (['no-sandbox', 'disable-web-security', 'ignore-certificate-errors'].some((flag) => app.commandLine.hasSwitch(flag))) {
    throw new Error('Unsafe Electron launch flags');
  }
  session.defaultSession.setPermissionCheckHandler(() => false);
  session.defaultSession.setPermissionRequestHandler((_contents, _permission, callback) => callback(false));
  registerIpc();
  await createWindow();
  app.on('activate', () => {
    if (!mainWindow) void createWindow().catch(() => app.quit());
  });
}).catch(() => {
  console.error('Failed to start Batla Desktop');
  app.quit();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
