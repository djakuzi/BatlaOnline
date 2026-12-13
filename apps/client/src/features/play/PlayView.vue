<script setup lang="ts">
import type { iGameState } from '../../../electron/plugin/game/type';

defineProps<{ state: iGameState; bridgeError: string }>();
</script>

<template>
  <main class="play-state">
    <div class="play-card">
      <span class="eyebrow">BATLA ONLINE / WEB CLIENT</span>
      <h2>{{ bridgeError || state.status === 'error' ? 'Не удалось загрузить игру' : state.status === 'ready' ? 'Игра загружена' : 'Подключение к игре' }}</h2>
      <p v-if="bridgeError || state.error" role="alert">{{ bridgeError || state.error }}</p>
      <p v-else>Оригинальный клиент открывается в изолированном игровом представлении.</p>
      <div v-if="state.status === 'loading' && !bridgeError" class="loading-track" aria-label="Загрузка" role="progressbar"><span /></div>
      <p class="muted">Если игровое представление недоступно, используй кнопку перезагрузки или раздел «Диагностика».</p>
    </div>
  </main>
</template>
