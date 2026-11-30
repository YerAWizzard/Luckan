import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const root = import.meta.dirname;
const pkg = JSON.parse(fs.readFileSync(path.join(root, '..', 'package.json'), 'utf8'));

// Egna portar för Adventskalendern (påverkar inte andra projekt): Vite 5274, API 4274.
export default defineConfig({
  root,
  plugins: [react()],
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  server: {
    port: 5274,
    strictPort: true,
    host: process.env.VITE_HOST ?? '127.0.0.1',
    proxy: { '/api': { target: `http://127.0.0.1:${process.env.PORT ?? 4274}`, changeOrigin: false } },
  },
  preview: { port: 5275, strictPort: true },
  build: { outDir: 'dist', emptyOutDir: true, sourcemap: false },
});
