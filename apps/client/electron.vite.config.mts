import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import electron from 'vite-plugin-electron/simple';

export default defineConfig({
  base: './',
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  plugins: [
    vue(),
    electron({
      main: {
        entry: 'electron/main.ts',
        onstart: async ({ startup }) => {
          await startup(['.']);
        },
      },
      preload: {
        input: 'electron/preload.ts',
      },
    }),
  ],
});
