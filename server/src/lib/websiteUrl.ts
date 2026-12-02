// The wedding address (API document section 4, architecture document 8.1 and 17.6).
// With BASE_DOMAIN set (after launch): `https://<slug>.<BASE_DOMAIN>`.
// Without it (while building): the path form, `<origin of BASE_URL>/<slug>`.
import { env } from '../config/env.js';

export function websiteUrl(slug: string): string {
  if (env.BASE_DOMAIN) return `https://${slug}.${env.BASE_DOMAIN}`;
  return `${new URL(env.BASE_URL).origin}/${slug}`;
}
