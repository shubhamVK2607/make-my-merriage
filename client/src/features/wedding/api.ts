// Calls to /api/wedding (API document section 6, plan setup.md section 3).
import type { CreateWeddingInput, SlugCheck, Wedding } from '@mmm/shared';
import { apiFetch } from '@/lib/apiFetch';

export function createWedding(input: CreateWeddingInput): Promise<Wedding> {
  return apiFetch<Wedding>('/api/wedding', { method: 'POST', body: input });
}

export function getWedding(): Promise<Wedding> {
  return apiFetch<Wedding>('/api/wedding');
}

export function checkSlug(slug: string, signal?: AbortSignal): Promise<SlugCheck> {
  return apiFetch<SlugCheck>(`/api/wedding/slug-check?slug=${encodeURIComponent(slug)}`, {
    signal,
  });
}
