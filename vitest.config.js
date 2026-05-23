import { defineConfig } from 'vite';

export default defineConfig({
  test: {
    environment: 'happy-dom', // Simulates the browser DOM for testing
    include: ['tests/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
  },
});
