import { onMounted, ref } from 'vue';
import type { iSettings, iSystemInfo } from '../../../../../electron/plugin/settings/type';
import { bridge } from '../../../../core/platform/bridge';

export function useSettings() {
  const settings = ref<iSettings | null>(null);
  const info = ref<iSystemInfo | null>(null);
  const pending = ref(false);
  const error = ref('');
  const infoError = ref('');
  const notice = ref('');

  async function load() {
    try {
      settings.value = await bridge.settings.get();
    } catch {
      error.value = 'Не удалось прочитать настройки. Можно восстановить значение по умолчанию.';
    }
    try {
      info.value = await bridge.settings.getSystemInfo();
    } catch {
      infoError.value = 'Системная информация недоступна.';
    }
  }

  async function save(value: boolean) {
    pending.value = true;
    error.value = '';
    notice.value = '';
    try {
      settings.value = await bridge.settings.setStartupFullscreen(value);
      notice.value = 'Сохранено. Изменение применяется при следующем открытии окна.';
    } catch {
      error.value = 'Не удалось сохранить настройки.';
    } finally {
      pending.value = false;
    }
  }

  onMounted(() => void load());
  return { settings, info, pending, error, infoError, notice, save };
}
