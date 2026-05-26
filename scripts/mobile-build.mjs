import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

// Step 1: Generate runtime-config.js
console.log('[mobile-build] Generating runtime config...');
execSync('node scripts/generate-runtime-config.mjs', { stdio: 'inherit' });

// Step 2: Run Vite build with VITE_MOBILE=1
console.log('[mobile-build] Running Vite build for mobile (app.html only)...');
execSync('npx vite build --outDir dist-mobile --emptyOutDir', {
  stdio: 'inherit',
  env: { ...process.env, VITE_MOBILE: '1' }
});

// Step 3: Verify that app.html was renamed to index.html
const distDir = path.resolve('dist-mobile');
const indexPath = path.join(distDir, 'index.html');
const appPath = path.join(distDir, 'app.html');

if (fs.existsSync(appPath) && !fs.existsSync(indexPath)) {
  // Fallback: rename manually if the Vite plugin didn't fire
  fs.renameSync(appPath, indexPath);
  console.log('[mobile-build] Fallback rename: app.html → index.html');
}

if (!fs.existsSync(indexPath)) {
  console.error('[mobile-build] ERROR: index.html not found in dist-mobile!');
  process.exit(1);
}

// Step 4: Make sure NO landing page index.html leaked through
// The index.html should be ~16KB (app.html size), not ~36KB (landing page)
const stats = fs.statSync(indexPath);
console.log(`[mobile-build] dist-mobile/index.html size: ${stats.size} bytes`);
if (stats.size > 30000) {
  console.warn('[mobile-build] WARNING: index.html seems too large — it may be the landing page!');
}

console.log('[mobile-build] ✅ Mobile build complete.');
