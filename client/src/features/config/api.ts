// The call to /api/config: the few settings the browser needs (today the Google Maps Embed key).
// It is not in the API document; see docs/decisions.md.
import type { AppConfig } from '@mmm/shared';
import { apiFetch } from '@/lib/apiFetch';

export function getAppConfig(): Promise<AppConfig> {
  return apiFetch<AppConfig>('/api/config');
}
