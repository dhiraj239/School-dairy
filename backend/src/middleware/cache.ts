/**
 * @file Application-Level In-Memory Caching Utility (Stage 22)
 * @module @school-diary/backend/middleware/cache
 */

import { Request, Response, NextFunction } from 'express';

interface CacheItem {
  data: any;
  expiry: number;
}

class MemoryCache {
  private store = new Map<string, CacheItem>();

  public set(key: string, data: any, ttlSeconds: number = 60): void {
    const expiry = Date.now() + ttlSeconds * 1000;
    this.store.set(key, { data, expiry });
  }

  public get(key: string): any | null {
    const item = this.store.get(key);
    if (!item) return null;
    if (Date.now() > item.expiry) {
      this.store.delete(key);
      return null;
    }
    return item.data;
  }

  public clear(): void {
    this.store.clear();
  }
}

export const appCache = new MemoryCache();

export function cacheMiddleware(ttlSeconds: number = 60) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (req.method !== 'GET') {
      return next();
    }

    const key = `cache:${req.originalUrl || req.url}`;
    const cached = appCache.get(key);

    if (cached) {
      res.setHeader('X-Cache', 'HIT');
      res.json(cached);
      return;
    }

    const originalJson = res.json.bind(res);
    res.json = (body: any) => {
      appCache.set(key, body, ttlSeconds);
      res.setHeader('X-Cache', 'MISS');
      return originalJson(body);
    };

    next();
  };
}
