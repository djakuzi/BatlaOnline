import { createRouter, createWebHashHistory } from 'vue-router';
import PlayView from '../../features/play/PlayView.vue';
import SettingsView from '../../features/settings/SettingsView.vue';
import DiagnosticsView from '../../features/play/DiagnosticsView.vue';

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', redirect: '/play' },
    { path: '/play', component: PlayView },
    { path: '/diagnostics', component: DiagnosticsView },
    { path: '/settings', component: SettingsView },
    { path: '/:pathMatch(.*)*', redirect: '/play' },
  ],
});
