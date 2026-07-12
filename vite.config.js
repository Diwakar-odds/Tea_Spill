import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

const isMobile = process.env.VITE_MOBILE === '1';

export default defineConfig({
  build: {
    outDir: isMobile ? 'dist-mobile' : 'dist',
    rollupOptions: {
      input: isMobile ? { main: 'app.html' } : { main: 'index.html', app: 'app.html' }
    }
  }
});
