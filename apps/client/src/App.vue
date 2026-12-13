<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import type { iGameState } from '../contracts/game';
import { bridge } from './core/platform/bridge';

const route = useRoute();
const state = ref<iGameState>({ status: 'idle', error: null });
const bridgeError = ref('');
let timer: ReturnType<typeof setTimeout> | undefined;
let active = true;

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
  try {
    await action();
  } catch {
    bridgeError.value = 'Ошибка IPC';
  }
}

watch(() => route.path, (path) => {
  void run(() => bridge.game.setVisible(path === '/play'));
}, { immediate: true });

onMounted(() => void refresh());
onUnmounted(() => {
  active = false;
  clearTimeout(timer);
});
</script>

<template>
  <header class="toolbar">
    <strong>BATLA DESKTOP</strong>
    <nav aria-label="Навигация">
      <RouterLink to="/play">Играть</RouterLink>
      <RouterLink to="/diagnostics">Проверка</RouterLink>
    </nav>
    <span class="status" role="status">{{ bridgeError || state.error || state.status }}</span>
    <button type="button" :disabled="route.path !== '/play'" @click="run(bridge.game.reload)">Перезагрузить</button>
    <button type="button" @click="run(bridge.window.toggleFullscreen)">Полный экран</button>
  </header>
  <RouterView />
</template>
