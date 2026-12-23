import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    assetsInlineLimit: 4096,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        butterfly: resolve(__dirname, 'butterfly.html'),
        polaroid: resolve(__dirname, 'polaroid.html')
      }
    }
  }
});
