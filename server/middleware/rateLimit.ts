import type { Request, Response, NextFunction } from 'express';

interface WindowEntry {
  timestamps: number[];
}

/**
 * Simple sliding-window in-memory rate limiter to protect AI backend endpoints
 * against abuse while staying responsive for genuine creative iterations.
 */
export function createRateLimiter(options: {
  windowMs: number;
  maxRequests: number;
}) {
  const { windowMs, maxRequests } = options;
  const store = new Map<string, WindowEntry>();

  // Periodic cleanup to avoid unbounded memory growth
  const cleanupTimer = setInterval(() => {
    const cutoff = Date.now() - windowMs;
    for (const [key, entry] of store.entries()) {
      entry.timestamps = entry.timestamps.filter((t) => t > cutoff);
      if (entry.timestamps.length === 0) {
        store.delete(key);
      }
    }
  }, Math.max(windowMs, 30_000));
  cleanupTimer.unref?.();

  return function rateLimitMiddleware(
    req: Request,
    res: Response,
    next: NextFunction,
  ): void {
    const forwarded = req.headers['x-forwarded-for'];
    const ip =
      (Array.isArray(forwarded)
        ? forwarded[0]
        : typeof forwarded === 'string'
          ? forwarded.split(',')[0]
          : req.ip) || 'unknown';

    const now = Date.now();
    const cutoff = now - windowMs;
    const entry = store.get(ip) ?? { timestamps: [] };
    entry.timestamps = entry.timestamps.filter((t) => t > cutoff);

    if (entry.timestamps.length >= maxRequests) {
      const retryAfterSec = Math.max(
        1,
        Math.ceil((entry.timestamps[0] + windowMs - now) / 1000),
      );
      res.setHeader('Retry-After', String(retryAfterSec));
      res.status(429).json({
        errorCode: 'RATE_LIMITED',
        message: `Terlalu banyak permintaan dalam waktu singkat. Silakan coba lagi dalam ${retryAfterSec} detik.`,
      });
      return;
    }

    entry.timestamps.push(now);
    store.set(ip, entry);
    next();
  };
}
