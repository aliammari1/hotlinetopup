import { log } from '@/lib/logger';

/**
 * Lightweight, dependency-free rate limiter + idempotency guard.
 *
 * Why hand-rolled instead of Arcjet / Upstash: this app is self-hostable and
 * must run with **no external services** (CI, local dev, a single Cloudflare
 * deploy). This provides a fixed-window limiter and an idempotency cache backed
 * by an in-process `Map`. It is per-instance — good enough for a single-node
 * back-office and for blunting bursts/retries. For a multi-instance deployment,
 * swap `store` for a Redis/Upstash/Durable-Object backend (the interface below
 * is intentionally tiny).
 *
 * See GROWTH.md / backlog: "distributed rate-limit + idempotency store".
 */

const logger = log('rate-limit');

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();
const idempotency = new Map<string, { value: unknown; expiresAt: number }>();

// Opportunistic sweep so the maps don't grow unbounded in long-lived processes.
function sweep(now: number) {
  if (buckets.size > 5000) {
    buckets.forEach((b, k) => {
      if (b.resetAt <= now) buckets.delete(k);
    });
  }
  if (idempotency.size > 5000) {
    idempotency.forEach((v, k) => {
      if (v.expiresAt <= now) idempotency.delete(k);
    });
  }
}

export interface RateLimitResult {
  /** Whether the request is allowed to proceed. */
  success: boolean;
  /** Configured ceiling for the window. */
  limit: number;
  /** Remaining requests in the current window. */
  remaining: number;
  /** Unix-ms timestamp when the window resets. */
  resetAt: number;
}

export interface RateLimitOptions {
  /** Max requests allowed per window. */
  limit: number;
  /** Window length in milliseconds. */
  windowMs: number;
}

/**
 * Fixed-window rate limit keyed by an arbitrary identifier (IP, user id, route).
 */
export function rateLimit(key: string, opts: RateLimitOptions): RateLimitResult {
  const now = Date.now();
  sweep(now);

  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    const resetAt = now + opts.windowMs;
    buckets.set(key, { count: 1, resetAt });
    return { success: true, limit: opts.limit, remaining: opts.limit - 1, resetAt };
  }

  existing.count += 1;
  const remaining = Math.max(0, opts.limit - existing.count);
  const success = existing.count <= opts.limit;
  if (!success) {
    logger.warn({ key, limit: opts.limit }, 'rate limit exceeded');
  }
  return { success, limit: opts.limit, remaining, resetAt: existing.resetAt };
}

/** Best-effort client identifier from common proxy/CDN headers. */
export function clientIp(headers: Headers): string {
  return (
    headers.get('cf-connecting-ip') ??
    headers.get('x-real-ip') ??
    headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    'unknown'
  );
}

/**
 * Idempotency cache. Pass the `Idempotency-Key` header value and a producer; the
 * producer runs at most once per key within the TTL, and subsequent calls with
 * the same key return the cached result. No key => always runs (caller decides
 * whether to require one).
 */
export async function withIdempotency<T>(
  key: string | null | undefined,
  producer: () => Promise<T>,
  ttlMs = 24 * 60 * 60 * 1000,
): Promise<T> {
  if (!key) return producer();

  const now = Date.now();
  const cached = idempotency.get(key);
  if (cached && cached.expiresAt > now) {
    logger.debug({ key }, 'idempotency cache hit');
    return cached.value as T;
  }

  const value = await producer();
  idempotency.set(key, { value, expiresAt: now + ttlMs });
  return value;
}

/** Standard headers to surface limit state to clients. */
export function rateLimitHeaders(r: RateLimitResult): Record<string, string> {
  return {
    'X-RateLimit-Limit': String(r.limit),
    'X-RateLimit-Remaining': String(r.remaining),
    'X-RateLimit-Reset': String(Math.ceil(r.resetAt / 1000)),
  };
}

/** Test-only: clear all in-memory state. */
export function __resetRateLimitState() {
  buckets.clear();
  idempotency.clear();
}
