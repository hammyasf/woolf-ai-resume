type Bucket = { tokens: number; lastRefill: number };

const TOKENS_PER_MINUTE = 20;
const TOKENS_PER_HOUR = 300;
const MS_PER_MINUTE = 60_000;
const MS_PER_HOUR = 3_600_000;

const minuteBuckets = new Map<string, Bucket>();
const hourBuckets = new Map<string, Bucket>();

function refill(bucket: Bucket, capacity: number, msWindow: number) {
  const now = Date.now();
  const elapsed = now - bucket.lastRefill;
  const tokensToAdd = Math.floor((elapsed / msWindow) * capacity);
  if (tokensToAdd > 0) {
    bucket.tokens = Math.min(capacity, bucket.tokens + tokensToAdd);
    bucket.lastRefill = now;
  }
}

export function checkRateLimit(uniqueKey: string) {
  // minute bucket
  const minute = minuteBuckets.get(uniqueKey) ?? { tokens: TOKENS_PER_MINUTE, lastRefill: Date.now() };
  refill(minute, TOKENS_PER_MINUTE, MS_PER_MINUTE);
  if (minute.tokens <= 0) {
    return { ok: false, retryAfterMs: MS_PER_MINUTE } as const;
  }
  minute.tokens -= 1;
  minuteBuckets.set(uniqueKey, minute);

  // hour bucket
  const hour = hourBuckets.get(uniqueKey) ?? { tokens: TOKENS_PER_HOUR, lastRefill: Date.now() };
  refill(hour, TOKENS_PER_HOUR, MS_PER_HOUR);
  if (hour.tokens <= 0) {
    return { ok: false, retryAfterMs: MS_PER_HOUR } as const;
  }
  hour.tokens -= 1;
  hourBuckets.set(uniqueKey, hour);

  return { ok: true } as const;
}
