import type { iBatlaBridge } from '../contracts/game';

declare global {
  interface Window {
    batla: iBatlaBridge;
  }
}

export {};
