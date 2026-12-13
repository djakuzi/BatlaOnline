export type tGameStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface iGameState {
  status: tGameStatus;
  error: string | null;
}

export interface iGamePlugin {
  setVisible(value: boolean): Promise<void>;
  reload(): Promise<void>;
  getStatus(): Promise<iGameState>;
}
