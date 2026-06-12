import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  __resetRateLimitState,
  clientIp,
  rateLimit,
  rateLimitHeaders,
  withIdempotency,
} from '../src/lib/rate-limit';

afterEach(() => {
  __resetRateLimitState();
  vi.useRealTimers();
});

describe('rateLimit', () => {
  it('allows requests up to the limit then blocks', () => {
    const opts = { limit: 3, windowMs: 1000 };
    expect(rateLimit('k', opts).success).toBe(true);
    expect(rateLimit('k', opts).success).toBe(true);
    const third = rateLimit('k', opts);
    expect(third.success).toBe(true);
    expect(third.remaining).toBe(0);
    expect(rateLimit('k', opts).success).toBe(false);
  });

  it('keys are independent', () => {
    const opts = { limit: 1, windowMs: 1000 };
    expect(rateLimit('a', opts).success).toBe(true);
    expect(rateLimit('b', opts).success).toBe(true);
    expect(rateLimit('a', opts).success).toBe(false);
  });

  it('resets after the window elapses', () => {
    vi.useFakeTimers();
    const opts = { limit: 1, windowMs: 1000 };
    expect(rateLimit('k', opts).success).toBe(true);
    expect(rateLimit('k', opts).success).toBe(false);
    vi.advanceTimersByTime(1001);
    expect(rateLimit('k', opts).success).toBe(true);
  });
});

describe('clientIp', () => {
  it('prefers cf-connecting-ip', () => {
    const h = new Headers({ 'cf-connecting-ip': '1.2.3.4', 'x-real-ip': '9.9.9.9' });
    expect(clientIp(h)).toBe('1.2.3.4');
  });

  it('falls back through the header chain', () => {
    expect(clientIp(new Headers({ 'x-real-ip': '5.6.7.8' }))).toBe('5.6.7.8');
    expect(clientIp(new Headers({ 'x-forwarded-for': '8.8.8.8, 7.7.7.7' }))).toBe('8.8.8.8');
    expect(clientIp(new Headers())).toBe('unknown');
  });
});

describe('withIdempotency', () => {
  it('runs the producer once per key and caches the result', async () => {
    const producer = vi.fn(async () => ({ n: Math.random() }));
    const first = await withIdempotency('key', producer);
    const second = await withIdempotency('key', producer);
    expect(producer).toHaveBeenCalledTimes(1);
    expect(second).toBe(first);
  });

  it('always runs when no key is given', async () => {
    const producer = vi.fn(async () => 1);
    await withIdempotency(null, producer);
    await withIdempotency(undefined, producer);
    expect(producer).toHaveBeenCalledTimes(2);
  });

  it('re-runs after the TTL expires', async () => {
    vi.useFakeTimers();
    const producer = vi.fn(async () => 1);
    await withIdempotency('k', producer, 100);
    vi.advanceTimersByTime(101);
    await withIdempotency('k', producer, 100);
    expect(producer).toHaveBeenCalledTimes(2);
  });
});

describe('rateLimitHeaders', () => {
  it('emits standard X-RateLimit headers', () => {
    const headers = rateLimitHeaders({
      success: true,
      limit: 10,
      remaining: 7,
      resetAt: 60_000,
    });
    expect(headers['X-RateLimit-Limit']).toBe('10');
    expect(headers['X-RateLimit-Remaining']).toBe('7');
    expect(headers['X-RateLimit-Reset']).toBe('60');
  });
});
