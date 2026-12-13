import { createRouter, createWebHashHistory } from 'vue-router';

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', redirect: '/play' },
    { path: '/play', component: () => import('../view/play/ViewPlay.vue') },
    { path: '/diagnostics', component: () => import('../view/diagnostics/ViewDiagnostics.vue') },
    { path: '/settings', component: () => import('../view/settings/ViewSettings.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/play' },
  ],
});
