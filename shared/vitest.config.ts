// Vitest settings for the shared package: runs the *.test.ts files in src/.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
  },
});
