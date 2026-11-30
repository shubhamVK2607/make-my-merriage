// Runs before each client test file: loads the English texts and clears the page after each test.
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
import '@/lib/i18n';

afterEach(() => cleanup());
