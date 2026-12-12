// In-memory per-IP rate limiter
// TODO: For multi-instance serverless deployments or high-scale production, replace this with Upstash Redis (@upstash/ratelimit)

interface RateLimitRecord {
  minuteCount: number;
  minuteResetAt: number;
  dayCount: number;
  dayResetAt: number;
}

const rateLimitMap = new Map<string, RateLimitRecord>();

const MAX_PER_MINUTE = 10;
const MAX_PER_DAY = 40;
const ONE_MINUTE_MS = 60 * 1000;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export function checkRateLimit(ip: string): { allowed: boolean; reason?: string } {
  const now = Date.now();
  let record = rateLimitMap.get(ip);

  if (!record) {
    record = {
      minuteCount: 1,
      minuteResetAt: now + ONE_MINUTE_MS,
      dayCount: 1,
      dayResetAt: now + ONE_DAY_MS,
    };
    rateLimitMap.set(ip, record);
    return { allowed: true };
  }

  // Reset minute window if expired
  if (now > record.minuteResetAt) {
    record.minuteCount = 0;
    record.minuteResetAt = now + ONE_MINUTE_MS;
  }

  // Reset day window if expired
  if (now > record.dayResetAt) {
    record.dayCount = 0;
    record.dayResetAt = now + ONE_DAY_MS;
  }

  if (record.minuteCount >= MAX_PER_MINUTE) {
    return {
      allowed: false,
      reason: "Rate limit exceeded (max 10 requests per minute). Please pause a moment before asking again.",
    };
  }

  if (record.dayCount >= MAX_PER_DAY) {
    return {
      allowed: false,
      reason: "Daily message limit reached (max 40 requests per day). Please feel free to email paulagnik9@gmail.com directly!",
    };
  }

  record.minuteCount += 1;
  record.dayCount += 1;

  // Cleanup old records periodically
  if (rateLimitMap.size > 5000) {
    for (const [key, val] of rateLimitMap.entries()) {
      if (now > val.dayResetAt) {
        rateLimitMap.delete(key);
      }
    }
  }

  return { allowed: true };
}
