import { app } from 'electron';
import { join } from 'node:path';

export const SHELL_ENTRY = join(__dirname, '../dist/index.html');
export const IS_DEV = !app.isPackaged && !!process.env.VITE_DEV_SERVER_URL;
export const IS_SMOKE = app.isPackaged && app.commandLine.hasSwitch('batla-smoke');
