// Vitest settings for the server: starts an in-memory MongoDB (a one-node replica set, so
// transactions work) once for all tests, and gives each test file its address.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['test/**/*.test.ts', 'src/**/*.test.ts'],
    environment: 'node',
    globalSetup: ['./test/globalSetup.ts'],
    setupFiles: ['./test/setup.ts'],
    // The first run downloads a MongoDB binary, which can take a while.
    hookTimeout: 120_000,
    testTimeout: 30_000,
  },
});
