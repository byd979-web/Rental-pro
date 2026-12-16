import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Битта файл: ../r/rp-react.js. Эски илова уни оддий <script> билан юклайди.
export default defineConfig({
  plugins: [react()],
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: {
    outDir: '../r',
    emptyOutDir: true,
    target: 'chrome61',
    minify: true,
    sourcemap: false,
    lib: {
      entry: 'src/main.tsx',
      name: 'RPReact',
      formats: ['iife'],
      fileName: () => 'rp-react.js',
    },
  },
});
