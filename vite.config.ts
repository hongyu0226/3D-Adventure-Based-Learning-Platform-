import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Vite 建置與開發伺服器設定
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: './',
  build: {
    target: 'esnext',
    chunkSizeWarningLimit: 1800,
  },
});
