// Runs before each test file: sets the settings the server needs, pointing at the in-memory database.
import { inject } from 'vitest';

process.env.NODE_ENV = 'test';
// Test files run at the same time in separate workers. Each worker gets its own database, so one file
// clearing its records never removes another file's users or sessions mid-test.
const mongoUri = new URL(inject('mongoUri'));
mongoUri.pathname = `/mmm_test_${process.env.VITEST_POOL_ID ?? '1'}`;
process.env.MONGODB_URI = mongoUri.toString();
// Vitest puts its own BASE_URL ("/") into process.env, which clashes with our BASE_URL setting.
process.env.BASE_URL = 'http://localhost:3000';
process.env.SESSION_SECRET = 'test-secret-that-is-at-least-32-characters-long';
// A made-up key, so the config test can see it is passed on. It is not a real Google key.
process.env.GOOGLE_MAPS_EMBED_KEY = 'TEST_ONLY_not_a_real_key';
