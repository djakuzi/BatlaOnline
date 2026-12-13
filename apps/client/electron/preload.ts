import { contextBridge } from 'electron';
import { createElectronBridge } from './preload/bridge';

contextBridge.exposeInMainWorld('batla', createElectronBridge());
