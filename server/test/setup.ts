// Runs before each test file: sets the settings the server needs, pointing at the in-memory database.
import { inject } from 'vitest';

process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = inject('mongoUri');
// Vitest puts its own BASE_URL ("/") into process.env, which clashes with our BASE_URL setting.
process.env.BASE_URL = 'http://localhost:3000';
process.env.SESSION_SECRET = 'test-secret-that-is-at-least-32-characters-long';
