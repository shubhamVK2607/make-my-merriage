// Security headers from helmet (architecture document 14.1). The content security policy allows only
// our own scripts, styles, fonts and images, and frames only from https://www.google.com (the Google Maps Embed
// map on the event page). YouTube and photo storage addresses are added with their features.
import helmet from 'helmet';
import type { Env } from '../config/env.js';

export function securityHeaders(nodeEnv: Env['NODE_ENV'], baseUrl: string) {
  const https = new URL(baseUrl).protocol === 'https:';
  return helmet({
    contentSecurityPolicy: {
      useDefaults: false,
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'"],
        imgSrc: ["'self'", 'data:'],
        fontSrc: ["'self'"],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        frameSrc: ['https://www.google.com'],
        frameAncestors: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        // Only on an HTTPS site. On http://localhost it would break a local production test.
        ...(https ? { upgradeInsecureRequests: [] } : {}),
      },
    },
    // HSTS tells browsers "always use HTTPS here", so it is sent in production only.
    strictTransportSecurity: nodeEnv === 'production' ? { maxAge: 31_536_000 } : false,
  });
}
