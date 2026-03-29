import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { checkRateLimit, resetRateLimiter } from '@/lib/rate-limiter';

describe('rate-limiter', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    resetRateLimiter();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('allows the first request from a new IP', () => {
    const result = checkRateLimit('192.168.1.1');
    expect(result).toEqual({ allowed: true });
  });

  it('allows up to 20 requests within the window', () => {
    for (let i = 0; i < 20; i++) {
      const result = checkRateLimit('10.0.0.1');
      expect(result.allowed).toBe(true);
    }
  });

  it('rejects the 21st request within the window', () => {
    for (let i = 0; i < 20; i++) {
      checkRateLimit('10.0.0.2');
    }
    const result = checkRateLimit('10.0.0.2');
    expect(result.allowed).toBe(false);
    expect(result.retryAfter).toBeGreaterThan(0);
  });

  it('returns retryAfter in seconds until window resets', () => {
    for (let i = 0; i < 20; i++) {
      checkRateLimit('10.0.0.3');
    }
    // Advance 30 seconds into the window
    vi.advanceTimersByTime(30000);
    const result = checkRateLimit('10.0.0.3');
    expect(result.allowed).toBe(false);
    expect(result.retryAfter).toBe(30);
  });

  it('resets count after the window expires', () => {
    for (let i = 0; i < 20; i++) {
      checkRateLimit('10.0.0.4');
    }
    // Advance past the 60-second window
    vi.advanceTimersByTime(60000);
    const result = checkRateLimit('10.0.0.4');
    expect(result.allowed).toBe(true);
  });

  it('tracks different IPs independently', () => {
    for (let i = 0; i < 20; i++) {
      checkRateLimit('1.1.1.1');
    }
    // First IP is exhausted
    expect(checkRateLimit('1.1.1.1').allowed).toBe(false);
    // Second IP should still be allowed
    expect(checkRateLimit('2.2.2.2').allowed).toBe(true);
  });

  it('allows requests again after window fully expires', () => {
    for (let i = 0; i < 20; i++) {
      checkRateLimit('10.0.0.5');
    }
    expect(checkRateLimit('10.0.0.5').allowed).toBe(false);

    vi.advanceTimersByTime(60000);

    // Should allow another 20 requests
    for (let i = 0; i < 20; i++) {
      const result = checkRateLimit('10.0.0.5');
      expect(result.allowed).toBe(true);
    }
    expect(checkRateLimit('10.0.0.5').allowed).toBe(false);
  });

  it('resetRateLimiter clears all entries', () => {
    for (let i = 0; i < 20; i++) {
      checkRateLimit('10.0.0.6');
    }
    expect(checkRateLimit('10.0.0.6').allowed).toBe(false);

    resetRateLimiter();

    expect(checkRateLimit('10.0.0.6').allowed).toBe(true);
  });
});
