<script setup lang="ts">
import { ref } from 'vue';
import type { iProbeReport } from '../../../electron/plugin/api/type';
import { bridge } from '../../core/platform/bridge';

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
</script>

<template>
  <main class="panel">
    <span class="eyebrow">ТЕХНИЧЕСКАЯ ПРОВЕРКА</span>
    <h2>Проверка игрового представления</h2>
    <p>При переходе на этот экран игра скрывается, но её WebContents не уничтожается.</p>
    <p>Вернись в «Играть» и проверь состояние матча, фокус и авторизацию.</p>
    <section class="surface-panel" aria-labelledby="api-heading">
      <h3 id="api-heading">Диагностика публичного API</h3>
      <p>Разовая проверка ping и rooms. При наличии поискового запроса дополнительно проверяется players. Повторные запросы ограничены в main process.</p>
      <form @submit.prevent="probe">
        <label for="query">Никнейм для проверки (необязательно)</label>
        <input id="query" v-model="query" maxlength="40" :disabled="running" autocomplete="off" />
        <button type="submit" :disabled="running || (query.trim().length === 1)">{{ running ? 'Проверка…' : 'Проверить API' }}</button>
      </form>
      <p v-if="error" role="alert">{{ error }}</p>
      <div v-if="report">
        <p>Время проверки: {{ report.checkedAt }}. Повторное получение данных ограничено минимум 60 секундами.</p>
        <p v-if="report.retryAfterSeconds">Интервал, оставшийся на момент получения отчёта: {{ report.retryAfterSeconds }} с.</p>
        <p>Отчёт содержит имена полей и типы, но не значения ответов. Проверь его перед отправкой.</p>
        <button type="button" @click="copyReport">Копировать отчёт</button>
        <p v-if="copyStatus" role="status">{{ copyStatus }}</p>
        <pre class="api-report">{{ JSON.stringify(report, null, 2) }}</pre>
      </div>
    </section>
  </main>
</template>

<style scoped>
form {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}
input {
  font: inherit;
  color: inherit;
  background: var(--background);
  border: 1px solid var(--border);
  border-radius: 4px;
  padding: 8px;
}
.api-report {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  max-height: 340px;
  overflow: auto;
  background: #22272d;
  padding: 12px;
}
</style>
