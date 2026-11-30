import { describe, expect, it } from 'vitest';
import { safeNext } from './safeNext';

describe('safeNext', () => {
  it('accepts addresses inside the planning app', () => {
    expect(safeNext('/app/events')).toBe('/app/events');
    expect(safeNext('/app')).toBe('/app');
  });

  it('refuses other websites and addresses outside /app', () => {
    expect(safeNext('https://evil.example')).toBe('/app');
    expect(safeNext('//evil.example')).toBe('/app');
    expect(safeNext('/\\evil.example')).toBe('/app');
    expect(safeNext('/')).toBe('/app');
    expect(safeNext('/application')).toBe('/app');
  });

  it('uses /app when there is no next', () => {
    expect(safeNext(null)).toBe('/app');
    expect(safeNext('')).toBe('/app');
  });
});
