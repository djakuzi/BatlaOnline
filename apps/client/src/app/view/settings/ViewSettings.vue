<script setup lang="ts">
import { useSettings } from '../../features/settings/composables/useSettings';

const { settings, info, pending, error, infoError, notice, save } = useSettings();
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
