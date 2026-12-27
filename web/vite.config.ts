import { defineConfig } from 'vite';

// Relative base keeps the build deployable under any sub-path (GitHub Pages, CNB Pages, a CDN folder).
export default defineConfig({
  base: './',
  server: { host: '127.0.0.1' },
  build: { target: 'es2022', assetsInlineLimit: 2048 },
});
