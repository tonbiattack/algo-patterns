/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages は https://<user>.github.io/algo-patterns/ で配信する。
// HashRouter を使うため、base 配下のどの URL からでも直接教材へ到達できる。
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/algo-patterns/' : '/',
  plugins: [react()],
  server: {
    watch: {
      // エディタが編集中に作る一時ディレクトリを監視しない（Windows の EBUSY 対策）
      ignored: ['**/*.tmpdir/**'],
    },
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    rollupOptions: {
      output: {
        // 教材データは分量があるので別チャンクにし、初回の JS を軽くする。
        manualChunks(id: string) {
          if (/[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/.test(id)) {
            return 'react';
          }
          if (/[\\/]src[\\/](lessons|data)[\\/]/.test(id)) return 'catalog';
          return undefined;
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    include: ['src/**/*.test.{ts,tsx}'],
  },
}));
