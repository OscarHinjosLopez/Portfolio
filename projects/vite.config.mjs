import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

const file = (path) => fileURLToPath(new URL(path, import.meta.url));
export default defineConfig({
  base: '/proyectos/',
  plugins: [vue()],
  publicDir: false,
  build: {
    outDir: file('../dist/oscar-portfolio/browser/proyectos'),
    // Angular already wrote Vía in this directory.
    emptyOutDir: false,
    rollupOptions: {
      input: { pliego: file('./pliego/index.html'), cota: file('./cota/index.html') },
    },
  },
});
