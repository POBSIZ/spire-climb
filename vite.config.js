import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // 상대 경로 빌드 — GitHub Pages처럼 하위 경로(/spire-climb/)에 배포해도 동작
  base: './',
  plugins: [
    react({
      jsxImportSource: '@emotion/react',
      babel: { plugins: ['@emotion/babel-plugin'] },
    }),
  ],
  server: { port: 8766 },
});
