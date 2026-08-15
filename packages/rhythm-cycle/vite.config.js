import { defineConfig } from 'vite';
import pkg from './package.json';
import { resolve } from 'path';

export default defineConfig({
  plugins: [],
  build: {
    lib: {
      entry: resolve(__dirname, 'index.mjs'),
      formats: ['es'],
      fileName: (ext) => ({ es: 'index.mjs' })[ext],
    },
    rollupOptions: {
      external: [...Object.keys(pkg.dependencies ?? {})],
    },
    target: 'esnext',
  },
});
