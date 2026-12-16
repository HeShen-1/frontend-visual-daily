import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Keeps `topics.json` and `issues/**` at repository root so the daily 09:00
 * automation can update them without touching `src/` or `public/`, while Vite
 * serves them in dev and copies them cleanly into `dist/` on build.
 */
function rootArchiveAssetsPlugin(): Plugin {
  const rootDir = process.cwd();

  return {
    name: 'root-archive-assets',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const cleanUrl = (req.url || '').split('?')[0];
        if (cleanUrl === '/topics.json' || cleanUrl.startsWith('/issues/')) {
          const target = path.join(rootDir, cleanUrl);
          if (fs.existsSync(target) && fs.statSync(target).isFile()) {
            if (target.endsWith('.json')) res.setHeader('Content-Type', 'application/json; charset=utf-8');
            else if (target.endsWith('.html')) res.setHeader('Content-Type', 'text/html; charset=utf-8');
            fs.createReadStream(target).pipe(res);
            return;
          }
        }
        next();
      });
    },
    closeBundle() {
      const distDir = path.join(rootDir, 'dist');
      if (!fs.existsSync(distDir)) return;

      for (const file of ['topics.json', 'DESIGN.md', '.nojekyll']) {
        const src = path.join(rootDir, file);
        if (fs.existsSync(src)) {
          fs.copyFileSync(src, path.join(distDir, file));
        }
      }

      const issuesSrc = path.join(rootDir, 'issues');
      if (fs.existsSync(issuesSrc)) {
        fs.cpSync(issuesSrc, path.join(distDir, 'issues'), { recursive: true });
      }
    },
  };
}

export default defineConfig({
  base: process.env.VITE_BASE || './',
  plugins: [react(), rootArchiveAssetsPlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          motion: ['motion'],
          ui: ['@phosphor-icons/react', '@radix-ui/react-tooltip'],
        },
      },
    },
  },
});
