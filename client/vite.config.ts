// Vite settings for the client: React and Tailwind plugins, the @/ alias, the shared package read
// from source, and in dev a proxy that sends /api and /health calls to the Express server.
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

const rootDir = fileURLToPath(new URL('..', import.meta.url));

export default defineConfig(({ mode }) => {
  // Read PORT from the root .env so the proxy finds the server. No secrets reach the browser.
  const serverPort = loadEnv(mode, rootDir, '').PORT || '3000';
  const serverUrl = `http://localhost:${serverPort}`;

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
        '@mmm/shared': fileURLToPath(new URL('../shared/src/index.ts', import.meta.url)),
      },
    },
    server: {
      port: 5173,
      proxy: {
        '/api': serverUrl,
        '/health': serverUrl,
      },
    },
  };
});
