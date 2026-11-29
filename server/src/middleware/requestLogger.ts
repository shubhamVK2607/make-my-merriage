// Gives every request an ID (sent back as X-Request-Id), times it, and logs one line when it ends.
// Tokens inside addresses are hidden so guest links never appear in logs.
import { randomBytes } from 'node:crypto';
import type { RequestHandler } from 'express';
import { logger } from '../lib/logger.js';

const TOKEN_IN_PATH = /\/(g|p|guest|reset|invite|by-token|verify-email|public\/card)\/[^/?]+/g;

export function hideTokens(path: string): string {
  return path.replace(TOKEN_IN_PATH, '/$1/:token');
}

export const requestLogger: RequestHandler = (req, res, next) => {
  const requestId = `req_${randomBytes(6).toString('hex')}`;
  const started = process.hrtime.bigint();
  res.locals.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);

  res.on('finish', () => {
    const ms = Number(process.hrtime.bigint() - started) / 1e6;
    logger.info(
      {
        requestId,
        method: req.method,
        path: hideTokens(req.originalUrl.split('?')[0] ?? ''),
        status: res.statusCode,
        ms: Math.round(ms),
      },
      'request',
    );
  });

  next();
};
