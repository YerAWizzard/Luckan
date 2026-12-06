import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

const root = import.meta.dirname;
const pkg = JSON.parse(fs.readFileSync(path.join(root, '..', 'package.json'), 'utf8'));

// Egna portar för Adventskalendern (påverkar inte andra projekt): Vite 5274, API 4274.
// PORT, VITE_PORT och VITE_PREVIEW_PORT läses även från arbetskatalogens .env, så att parallella worktrees
// (t.ex. en lucka per worktree, se docs/PARALLELL-UTVECKLING.md) kan köras samtidigt och proxar till sitt eget API.
export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, path.join(root, '..'), ''), ...process.env };
  return {
    root,
    plugins: [react()],
    define: {
      __APP_VERSION__: JSON.stringify(pkg.version),
    },
    server: {
      port: Number(env.VITE_PORT ?? 5274),
      strictPort: true,
      host: env.VITE_HOST ?? '127.0.0.1',
      proxy: { '/api': { target: `http://127.0.0.1:${env.PORT ?? 4274}`, changeOrigin: false } },
    },
    preview: { port: Number(env.VITE_PREVIEW_PORT ?? 5275), strictPort: true },
    build: { outDir: 'dist', emptyOutDir: true, sourcemap: false },
  };
});
