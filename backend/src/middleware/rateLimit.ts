/**
 * @file Sliding Window Rate Limiting Middleware
 * @module @school-diary/backend/middleware/rateLimit
 * @description In-memory rate limiting preventing brute-force attacks and abuse on sensitive authentication endpoints (PRD Section 14, 48).
 */

import { Request, Response, NextFunction } from 'express';

interface RateLimitRecord {
  timestamps: number[];
}

export interface RateLimitOptions {
  windowMs: number;
  maxRequests: number;
  message?: string;
  keyGenerator?: (req: Request) => string;
}

export function createRateLimiter(options: RateLimitOptions) {
  const {
    windowMs,
    maxRequests,
    message = 'Too many requests. Please try again later.',
    keyGenerator = (req: Request) =>
      (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || req.ip || '127.0.0.1',
  } = options;

  const hits = new Map<string, RateLimitRecord>();

  // Cleanup old records periodically every 5 minutes
  setInterval(() => {
    const now = Date.now();
    for (const [key, record] of hits.entries()) {
      record.timestamps = record.timestamps.filter((t) => now - t < windowMs);
      if (record.timestamps.length === 0) {
        hits.delete(key);
      }
    }
  }, 5 * 60 * 1000).unref();

  return (req: Request, res: Response, next: NextFunction): void => {
    const key = keyGenerator(req);
    const now = Date.now();

    let record = hits.get(key);
    if (!record) {
      record = { timestamps: [] };
      hits.set(key, record);
    }

    // Filter timestamps within current sliding window
    record.timestamps = record.timestamps.filter((t) => now - t < windowMs);

    if (record.timestamps.length >= maxRequests) {
      const oldestTimestamp = record.timestamps[0];
      const resetTimeMs = oldestTimestamp + windowMs - now;
      const retryAfterSeconds = Math.max(1, Math.ceil(resetTimeMs / 1000));

      res.setHeader('Retry-After', retryAfterSeconds);
      res.setHeader('X-RateLimit-Limit', maxRequests);
      res.setHeader('X-RateLimit-Remaining', 0);
      res.setHeader('X-RateLimit-Reset', Math.ceil((oldestTimestamp + windowMs) / 1000));

      res.status(429).json({
        success: false,
        statusCode: 429,
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message: `${message} (Retry after ${retryAfterSeconds} seconds)`,
          details: [
            {
              field: 'rateLimit',
              message: `Maximum of ${maxRequests} requests per ${Math.round(windowMs / 60000)} minute(s) allowed.`,
              code: 'TOO_MANY_REQUESTS',
            },
          ],
        },
        meta: {
          timestamp: new Date().toISOString(),
          requestId: `req-${Math.random().toString(36).substring(2, 9)}`,
        },
      });
      return;
    }

    // Record this hit
    record.timestamps.push(now);

    res.setHeader('X-RateLimit-Limit', maxRequests);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, maxRequests - record.timestamps.length));
    res.setHeader('X-RateLimit-Reset', Math.ceil((now + windowMs) / 1000));

    next();
  };
}

/**
 * Standard Auth Rate Limiter: 15 requests per 10 minutes
 */
export const authRateLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  maxRequests: 15,
  message: 'Too many authentication attempts. Please slow down and try again in a few minutes.',
  keyGenerator: (req) => {
    const ip = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || req.ip || '127.0.0.1';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    return `${ip}:${email}`;
  },
});

/**
 * Strict Rate Limiter for Password Reset & Brute-Force Sensitive Routes: 5 requests per 15 minutes
 */
export const strictAuthLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 5,
  message: 'Exceeded maximum allowable attempts for password recovery.',
});

/**
 * General API Limiter: 120 requests per minute
 */
export const generalApiLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 120,
});
