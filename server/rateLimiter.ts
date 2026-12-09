import type { NextFunction, Request, Response } from 'express';

interface BucketRecord {
  timestamps: number[];
}

export function createRateLimiter(options: { windowMs: number; maxRequests: number }) {
  const buckets = new Map<string, BucketRecord>();

  return (req: Request, res: Response, next: NextFunction): void => {
    const now = Date.now();
    const clientIp =
      (typeof req.headers['x-forwarded-for'] === 'string'
        ? req.headers['x-forwarded-for'].split(',')[0]?.trim()
        : undefined) ||
      req.ip ||
      'unknown';

    const existing = buckets.get(clientIp) ?? { timestamps: [] };
    const cutoff = now - options.windowMs;
    existing.timestamps = existing.timestamps.filter((ts) => ts > cutoff);

    if (existing.timestamps.length >= options.maxRequests) {
      res.status(429).json({
        error: 'Too many requests in a short time. Please wait a few seconds before trying again.',
      });
      return;
    }

    existing.timestamps.push(now);
    buckets.set(clientIp, existing);

    // Prevent unbounded memory growth across many ephemeral IPs
    if (buckets.size > 500) {
      for (const [key, value] of buckets.entries()) {
        if (value.timestamps.every((ts) => ts <= cutoff)) {
          buckets.delete(key);
        }
      }
    }

    next();
  };
}

export function securityHeaders(_req: Request, res: Response, next: NextFunction): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
}
