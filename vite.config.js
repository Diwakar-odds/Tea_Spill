import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

// Plugin to rename app.html → index.html after build (for mobile)
function renameAppToIndex() {
  return {
    name: 'rename-app-to-index',
    closeBundle() {
      const outDir = process.env.VITE_OUTDIR || 'dist-mobile';
      const appPath = path.resolve(outDir, 'app.html');
      const indexPath = path.resolve(outDir, 'index.html');
      if (fs.existsSync(appPath)) {
        // Remove any existing index.html (landing page) first
        if (fs.existsSync(indexPath)) fs.unlinkSync(indexPath);
        fs.renameSync(appPath, indexPath);
        console.log('[vite-plugin] Renamed app.html → index.html for mobile build');
      }
    }
  };
}

const isMobile = process.env.VITE_MOBILE === '1';

export default defineConfig({
  build: {
    outDir: isMobile ? 'dist-mobile' : 'dist',
    rollupOptions: {
      input: isMobile
        ? { app: 'app.html' }
        : { main: 'index.html', app: 'app.html' }
    }
  },
  plugins: isMobile ? [renameAppToIndex()] : []
});
