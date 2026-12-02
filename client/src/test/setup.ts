// Runs before each client test file: loads the English texts, adds the browser features jsdom lacks,
// and clears the page after each test.
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
import '@/lib/i18n';
import { installBrowserStandIns, setReducedMotion } from './browserStandIns';

installBrowserStandIns();

afterEach(() => {
  cleanup();
  setReducedMotion(false);
});
