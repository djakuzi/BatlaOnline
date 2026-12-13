import type { BrowserWindow } from 'electron';

export async function verifyPackagedShell(window: BrowserWindow): Promise<void> {
  const deadline = Date.now() + 15_000;
  while (Date.now() < deadline) {
    if (window.isDestroyed() || window.webContents.isDestroyed()) throw new Error('Shell closed during smoke test');
    const result: unknown = await window.webContents.executeJavaScript(`
      (async () => {
        if (!document.querySelector('.shell') || !document.querySelector('.surface-panel') || !window.batla) return false;
        const info = await window.batla.settings.getSystemInfo();
        const previous = await window.batla.settings.get();
        await window.batla.settings.setStartupFullscreen(true);
        const changed = await window.batla.settings.get();
        await window.batla.settings.setStartupFullscreen(previous.startupFullscreen);
        const game = await window.batla.game.getStatus();
        let rejectsInvalid = false;
        try { await window.batla.settings.setStartupFullscreen('invalid'); } catch { rejectsInvalid = true; }
        return info.architecture === 'arm64' && !!info.appVersion && !!info.electronVersion &&
          changed.startupFullscreen === true && rejectsInvalid && game.status === 'idle' &&
          typeof window.require === 'undefined' && typeof window.process === 'undefined';
      })()
    `);
    if (result === true) return;
    await new Promise<void>((resolve) => setTimeout(resolve, 250));
  }
  throw new Error('Packaged shell smoke check failed');
}
