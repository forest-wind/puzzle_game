import { defineConfig } from 'vite';

export default defineConfig({
  base: '/puzzle_game/',
  server: {
    port: 3000,
    open: true
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: true
  }
});
