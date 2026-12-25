import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';

function copyStaticAssets() {
  return {
    name: 'copy-static-assets',
    closeBundle() {
      const outDir = path.resolve(process.cwd(), 'build');
      const items = [
        ['favicon.svg', 'favicon.svg'],
        ['assets/data.js', 'assets/data.js'],
        ['assets/vendor', 'assets/vendor'],
        ['assets/labs', 'assets/labs'],
        ['assets/slides', 'assets/slides'],
        ['assets/avatars', 'assets/avatars']
      ];
      for (const [srcRel, destRel] of items) {
        const src = path.resolve(process.cwd(), srcRel);
        const dest = path.resolve(outDir, destRel);
        if (fs.existsSync(src)) {
          fs.mkdirSync(path.dirname(dest), { recursive: true });
          fs.cpSync(src, dest, { recursive: true });
        }
      }
    }
  };
}

export default defineConfig({
  base: './',
  plugins: [copyStaticAssets()],
  build: {
    outDir: 'build',
    emptyOutDir: true
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: false
  },
  preview: {
    host: '0.0.0.0',
    port: 4173
  }
});
