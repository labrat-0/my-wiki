import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { crx } from '@crxjs/vite-plugin';
import manifestChrome from './src/manifest.chrome.json' with { type: 'json' };
import manifestFirefox from './src/manifest.firefox.json' with { type: 'json' };

const target = process.env.MW_TARGET ?? 'chrome';
const manifest = target === 'firefox' ? manifestFirefox : manifestChrome;

export default defineConfig({
  plugins: [svelte(), crx({ manifest })],
  build: {
    outDir: target === 'firefox' ? 'dist-firefox' : 'dist',
    emptyOutDir: true,
    sourcemap: true,
  },
  server: { port: 5174, strictPort: true, hmr: { port: 5174 } },
});
