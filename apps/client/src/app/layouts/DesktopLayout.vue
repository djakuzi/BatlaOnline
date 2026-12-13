<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { SHELL_LAYOUT } from '../../../contracts/layout';
import type { iGameState } from '../../../electron/plugin/game/type';
import { bridge } from '../../core/platform/bridge';

const route = useRoute();
const state = ref<iGameState>({ status: 'idle', error: null });
const bridgeError = ref('');
const version = ref('—');
const actionPending = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;
let active = true;

const navigation = [
  { path: '/play', title: 'Играть', hint: 'Оригинальная игра', icon: 'M8 5v14l11-7z' },
  { path: '/diagnostics', title: 'Диагностика', hint: 'Проверка соединения', icon: 'M3 12h4l3-7 4 14 3-7h4' },
  { path: '/settings', title: 'Настройки', hint: 'Параметры клиента', icon: 'M4 6h16M4 12h16M4 18h16M8 4v4M16 10v4M10 16v4' },
] as const;

const current = computed(() => navigation.find((item) => item.path === route.path));
const statusLabel = computed(() => bridgeError.value || state.value.error || {
  idle: 'Не запущена',
  loading: 'Загрузка игры',
  ready: 'Страница загружена',
  error: 'Ошибка загрузки',
}[state.value.status]);
const statusTone = computed(() => bridgeError.value || state.value.status === 'error' ? 'error' : state.value.status);
const layoutStyle = {
  '--sidebar-width': SHELL_LAYOUT.sidebar + 'px',
  '--header-height': SHELL_LAYOUT.header + 'px',
  '--footer-height': SHELL_LAYOUT.footer + 'px',
};

async function refresh() {
  try {
    state.value = await bridge.game.getStatus();
    bridgeError.value = '';
  } catch {
    bridgeError.value = 'IPC недоступен';
  } finally {
    if (active) timer = setTimeout(refresh, 1000);
  }
}

async function run(action: () => Promise<void>) {
  actionPending.value = true;
  try {
    await action();
  } catch {
    bridgeError.value = 'Ошибка IPC';
  } finally {
    actionPending.value = false;
  }
}

watch(() => route.path, (path) => {
  void bridge.game.setVisible(path === '/play').catch(() => {
    bridgeError.value = 'Не удалось переключить игровой экран';
  });
}, { immediate: true });

onMounted(() => {
  void refresh();
  void bridge.settings.getSystemInfo().then((info) => { version.value = info.appVersion; }).catch(() => undefined);
});

onUnmounted(() => {
  active = false;
  clearTimeout(timer);
});
</script>

<template>
  <div class="shell" :style="layoutStyle">
    <aside class="sidebar">
      <div class="brand">
        <svg viewBox="0 0 36 36" width="36" height="36" aria-hidden="true">
          <path d="M5 6h17l9 9-9 15H5l8-12z" fill="currentColor" />
          <path d="M16 12h9l-5 8h-9z" fill="var(--surface-sidebar)" />
        </svg>
        <div><strong>BATLA</strong><small>DESKTOP</small></div>
      </div>
      <div class="nav-caption">КЛИЕНТ</div>
      <nav aria-label="Разделы клиента">
        <RouterLink v-for="item in navigation" :key="item.path" :to="item.path" class="nav-item">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path :d="item.icon" />
          </svg>
          <span>{{ item.title }}</span>
        </RouterLink>
      </nav>
      <div class="sidebar-end">
        <span class="prototype-tag">TECHNICAL PREVIEW</span>
        <small>Неофициальный клиент</small>
      </div>
    </aside>
    <header class="toolbar">
      <div class="section-title">
        <h1>{{ current?.title ?? 'Batla Desktop' }}</h1>
        <small>{{ current?.hint }}</small>
      </div>
      <div class="toolbar-actions">
        <button v-if="route.path === '/play'" type="button" :disabled="actionPending" @click="run(bridge.game.reload)">Перезагрузить</button>
        <button type="button" :disabled="actionPending" @click="run(bridge.window.toggleFullscreen)">Полный экран</button>
      </div>
    </header>
    <div class="workspace" :class="{ 'workspace-play': route.path === '/play' }">
      <RouterView v-slot="{ Component }">
        <component :is="Component" v-bind="route.path === '/play' ? { state, bridgeError } : {}" />
      </RouterView>
    </div>
    <footer class="statusbar">
      <div class="status-item" role="status">
        <span class="status-dot" :data-tone="statusTone"></span>
        <span>Игра: {{ statusLabel }}</span>
      </div>
      <span class="version">v{{ version }}</span>
    </footer>
  </div>
</template>
