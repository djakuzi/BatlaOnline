<script setup lang="ts">
import { onMounted, ref } from 'vue';
import type { iSettings, iSystemInfo } from '../../../electron/plugin/settings/type';
import { bridge } from '../../core/platform/bridge';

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
</script>

<template>
  <main class="panel">
    <span class="eyebrow">ПАРАМЕТРЫ ПРИЛОЖЕНИЯ</span>
    <h2>Настройки клиента</h2>
    <section class="surface-panel">
      <h3>Окно</h3>
      <div class="setting-row">
        <div>
          <strong>Запуск в полноэкранном режиме</strong>
          <p>Применяется при следующем открытии окна клиента.</p>
        </div>
        <label v-if="settings" class="switch-label">
          <input type="checkbox" :checked="settings.startupFullscreen" :disabled="pending" @change="save(($event.target as HTMLInputElement).checked)" />
          <span>{{ settings.startupFullscreen ? 'Включено' : 'Выключено' }}</span>
        </label>
        <button v-else type="button" :disabled="pending" @click="save(false)">Восстановить</button>
      </div>
      <p v-if="error" role="alert" class="error-text">{{ error }}</p>
      <p v-if="notice" role="status">{{ notice }}</p>
    </section>
    <section class="surface-panel">
      <h3>Системная информация</h3>
      <dl v-if="info" class="details">
        <dt>Версия клиента</dt><dd>{{ info.appVersion }}</dd>
        <dt>Electron</dt><dd>{{ info.electronVersion }}</dd>
        <dt>Платформа</dt><dd>{{ info.platform }}</dd>
        <dt>Архитектура</dt><dd>{{ info.architecture }}</dd>
        <dt>Версия ядра ОС</dt><dd>{{ info.osRelease }}</dd>
      </dl>
      <p v-else-if="infoError" role="alert">{{ infoError }}</p>
      <p v-else>Получение информации…</p>
    </section>
  </main>
</template>
