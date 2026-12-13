import { clipboard, ipcMain } from 'electron';
import { validateIpcSender } from '../../main/ipc';
import { API_CHANNEL } from './channel';
import { ApiProbe } from './probe';

export function registerApiPlugin() {
  const probe = new ApiProbe();
  ipcMain.handle(API_CHANNEL.probe, (event, query: unknown) => {
    validateIpcSender(event);
    return probe.run(query);
  });
  ipcMain.handle(API_CHANNEL.copyReport, (event) => {
    validateIpcSender(event);
    const report = probe.getReportText();
    if (!report) return false;
    clipboard.writeText(report);
    return true;
  });
}
