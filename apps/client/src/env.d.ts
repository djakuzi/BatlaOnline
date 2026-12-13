import type { iBatlaBridge } from '../electron/type/bridge.type';

declare global {
  interface Window {
    batla: iBatlaBridge;
  }
}

export {};
