import { ref } from 'vue';
import type { iProbeReport } from '../../../../../electron/plugin/api/type';
import { bridge } from '../../../../core/platform/bridge';

export function useDiagnostics() {
  const query = ref('');
  const report = ref<iProbeReport | null>(null);
  const running = ref(false);
  const error = ref('');
  const copyStatus = ref('');

  async function probe() {
    running.value = true;
    error.value = '';
    copyStatus.value = '';
    try {
      report.value = await bridge.api.probe(query.value);
    } catch {
      error.value = 'Не удалось выполнить диагностику. Проверь длину поискового запроса (2–40 символов).';
    } finally {
      running.value = false;
    }
  }

  async function copyReport() {
    if (!report.value) return;
    try {
      const copied = await bridge.api.copyReport();
      copyStatus.value = copied ? 'Отчёт скопирован' : 'Отчёт недоступен. Выдели текст вручную.';
    } catch {
      copyStatus.value = 'Копирование недоступно. Выдели текст отчёта вручную.';
    }
  }
  return { query, report, running, error, copyStatus, probe, copyReport };
}
