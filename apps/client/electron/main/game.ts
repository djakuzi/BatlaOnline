import { BrowserWindow, WebContentsView, session } from 'electron';
import type { iGameState } from '../../contracts/game';
import { GAME_URL, isGameUrl } from './security';

const HEADER_HEIGHT = 72;
const GAME_PARTITION = 'persist:batla-game';

export class GameView {
  private view: WebContentsView | null = null;
  private visible = false;
  private htmlFullscreen = false;
  private state: iGameState = { status: 'idle', error: null };

  constructor(private readonly window: BrowserWindow) {}

  getStatus(): iGameState {
    return { ...this.state };
  }

  private fail(error: string) {
    this.state = { status: 'error', error };
    this.layout();
  }

  private create() {
    const gameSession = session.fromPartition(GAME_PARTITION);
    const view = new WebContentsView({
      webPreferences: {
        session: gameSession,
        nodeIntegration: false,
        contextIsolation: true,
        sandbox: true,
        webSecurity: true,
        webviewTag: false,
      },
    });
    this.view = view;
    const contents = view.webContents;
    gameSession.setPermissionCheckHandler(
      (sender, permission, origin) =>
        sender === contents && (permission === 'pointerLock' || permission === 'fullscreen') && this.visible && isGameUrl(origin) && isGameUrl(contents.getURL()),
    );
    gameSession.setPermissionRequestHandler((sender, permission, callback, details) => {
      callback(sender === contents && (permission === 'pointerLock' || permission === 'fullscreen') && this.visible && isGameUrl(details.requestingUrl) && isGameUrl(contents.getURL()));
    });
    contents.setWindowOpenHandler(() => ({ action: 'deny' }));
    contents.on('will-navigate', (event) => {
      if (!isGameUrl(event.url)) event.preventDefault();
    });
    contents.on('will-redirect', (event) => {
      if (event.isMainFrame && !isGameUrl(event.url)) event.preventDefault();
    });
    contents.on('did-start-loading', () => {
      if (this.view !== view) return;
      if (this.state.status !== 'ready') this.state = { status: 'loading', error: null };
      this.layout();
    });
    contents.on('did-finish-load', () => {
      if (this.view !== view) return;
      this.state = { status: 'ready', error: null };
      this.layout();
    });
    contents.on('did-fail-load', (_event, code, _description, _url, isMainFrame) => {
      if (this.view === view && isMainFrame && code !== -3) this.fail('Ошибка загрузки: ' + code);
    });
    contents.on('render-process-gone', (_event, details) => {
      if (this.view === view) this.fail('Сбой игрового процесса: ' + details.reason);
    });
    contents.on('enter-html-full-screen', () => {
      if (this.view !== view) return;
      this.htmlFullscreen = true;
      this.layout();
    });
    contents.on('leave-html-full-screen', () => {
      if (this.view !== view) return;
      this.htmlFullscreen = false;
      this.layout();
    });
    view.setVisible(false);
    this.window.contentView.addChildView(view);
    this.state = { status: 'loading', error: null };
    this.layout();
    void contents.loadURL(GAME_URL).catch(() => {
      if (this.view === view && this.state.status === 'loading') this.fail('Не удалось открыть Batla Online');
    });
  }

  setVisible(value: boolean) {
    this.visible = value;
    if (value && !this.view) this.create();
    this.layout();
    if (!value) this.window.webContents.focus();
  }

  layout() {
    if (!this.view || this.window.isDestroyed()) return;
    const [width = 0, height = 0] = this.window.getContentSize();
    const y = this.htmlFullscreen ? 0 : HEADER_HEIGHT;
    this.view.setBounds({ x: 0, y, width, height: Math.max(0, height - y) });
    this.view.setVisible(this.visible && this.state.status === 'ready');
  }

  reload() {
    this.dispose();
    if (this.visible) this.create();
  }

  dispose() {
    const view = this.view;
    this.view = null;
    this.htmlFullscreen = false;
    this.state = { status: 'idle', error: null };
    if (!view) return;
    if (!this.window.isDestroyed()) this.window.contentView.removeChildView(view);
    if (!view.webContents.isDestroyed()) view.webContents.close({ waitForBeforeUnload: false });
  }
}
