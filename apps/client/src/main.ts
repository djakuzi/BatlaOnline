import { createApp } from 'vue';
import App from './App.vue';
import { router } from './app/router';
import './app/shared/styles/tokens.css';
import './app/shared/styles/base.css';

createApp(App).use(router).mount('#app');
