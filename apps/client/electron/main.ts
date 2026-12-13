import { app, session } from 'electron';
import { join } from 'node:path';
import { IS_SMOKE } from './config';
import { registerElectronPlugins } from './main/plugins';
import { verifyPackagedShell } from './main/smoke';
import { createMainWindow, focusMainWindow, getMainWindow } from './main/window';
import { SettingsStore } from './plugin/settings/store';

if (IS_SMOKE) {
  const profile = process.env.BATLA_SMOKE_PROFILE;
  if (!profile) throw new Error('Smoke test requires an isolated profile');
  app.setPath('userData', profile);
}
const primary = app.requestSingleInstanceLock();
if (!primary) app.quit();

app.on('second-instance', focusMainWindow);

app.whenReady().then(async () => {
  if (!primary) return;
  if (['no-sandbox', 'disable-web-security', 'ignore-certificate-errors'].some((flag) => app.commandLine.hasSwitch(flag))) {
    throw new Error('Unsafe Electron launch flags');
  }
  const settings = new SettingsStore(join(app.getPath('userData'), 'settings.json'));
  session.defaultSession.setPermissionCheckHandler(() => false);
  session.defaultSession.setPermissionRequestHandler((_contents, _permission, callback) => callback(false));
  registerElectronPlugins(settings);
  const window = await createMainWindow(settings);
  if (IS_SMOKE) {
    await verifyPackagedShell(window);
    console.log('BATLA_SMOKE_OK');
    app.exit(0);
    return;
  }
  app.on('activate', () => {
    if (!getMainWindow()) void createMainWindow(settings).catch(() => app.quit());
  });
}).catch(() => {
  console.error('Failed to start Batla Desktop');
  if (IS_SMOKE) app.exit(1);
  else app.quit();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
