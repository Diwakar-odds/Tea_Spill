import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

// Step 1: Generate runtime-config.js
console.log('[mobile-build] Generating runtime config...');
execSync('node scripts/generate-runtime-config.mjs', { stdio: 'inherit' });

// Step 2: Run Vite build with VITE_MOBILE=1
console.log('[mobile-build] Running Vite build for mobile...');
execSync('npx vite build --outDir dist-mobile --emptyOutDir', {
  stdio: 'inherit',
  env: { ...process.env, VITE_MOBILE: '1' }
});

const distDir = path.resolve('dist-mobile');
const indexPath = path.join(distDir, 'index.html');

if (!fs.existsSync(indexPath)) {
  console.error('[mobile-build] ERROR: index.html not found in dist-mobile!');
  process.exit(1);
}

console.log('[mobile-build] ✅ Mobile build complete.');
