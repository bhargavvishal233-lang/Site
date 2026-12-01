type RateLimitInfo = {
  count: number;
  resetAt: number;
};

// In-memory store for rate limits (suitable for single-instance or serverless cold starts, but resets on deployment)
const rateLimits = new Map<string, RateLimitInfo>();

export function rateLimit(
  identifier: string,
  limit: number = 5, // Default 5 requests
  windowMs: number = 60000 // Default 1 minute
): { success: boolean; limit: number; remaining: number; reset: number } {
  const now = Date.now();
  const info = rateLimits.get(identifier);

  if (!info || info.resetAt < now) {
    rateLimits.set(identifier, { count: 1, resetAt: now + windowMs });
    return { success: true, limit, remaining: limit - 1, reset: now + windowMs };
  }

  if (info.count >= limit) {
    return { success: false, limit, remaining: 0, reset: info.resetAt };
  }

  info.count += 1;
  return { success: true, limit, remaining: limit - info.count, reset: info.resetAt };
}
