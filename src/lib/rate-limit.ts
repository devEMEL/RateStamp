interface WindowBucket {
  timestamps: number[];
}

const ipBuckets = new Map<string, WindowBucket>();
const targetBuckets = new Map<string, WindowBucket>();
let activeAttestations = 0;

const MAX_CONCURRENT_ATTESTATIONS = 4;

export interface RateLimitCheck {
  allowed: boolean;
  retryAfterSeconds?: number;
  reason?: string;
}

function checkBucket(
  store: Map<string, WindowBucket>,
  key: string,
  maxRequests: number,
  windowMs: number,
  now: number
): { allowed: boolean; retryAfterSeconds?: number } {
  const bucket = store.get(key) ?? { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((t) => now - t < windowMs);

  if (bucket.timestamps.length >= maxRequests) {
    const oldest = bucket.timestamps[0];
    const retryAfterMs = Math.max(1000, windowMs - (now - oldest));
    store.set(key, bucket);
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
    };
  }

  bucket.timestamps.push(now);
  store.set(key, bucket);
  return { allowed: true };
}

export function checkStampCreationRateLimit(
  clientIp: string,
  normalizedKey: string,
  now = Date.now()
): RateLimitCheck {
  const ipCheck = checkBucket(ipBuckets, `create:${clientIp}`, 10, 10 * 60 * 1000, now);
  if (!ipCheck.allowed) {
    return {
      allowed: false,
      retryAfterSeconds: ipCheck.retryAfterSeconds,
      reason: "Too many stamp requests from this IP. Please wait before trying again.",
    };
  }

  const targetCheck = checkBucket(targetBuckets, `pair:${normalizedKey}`, 6, 5 * 60 * 1000, now);
  if (!targetCheck.allowed) {
    return {
      allowed: false,
      retryAfterSeconds: targetCheck.retryAfterSeconds,
      reason: "This currency pair was recently attested. Please wait a moment before creating another stamp.",
    };
  }

  return { allowed: true };
}

export function checkReverifyRateLimit(
  clientIp: string,
  stampId: string,
  now = Date.now()
): RateLimitCheck {
  const check = checkBucket(ipBuckets, `verify:${clientIp}:${stampId}`, 15, 5 * 60 * 1000, now);
  if (!check.allowed) {
    return {
      allowed: false,
      retryAfterSeconds: check.retryAfterSeconds,
      reason: "Too many re-verification checks. Please wait before trying again.",
    };
  }
  return { allowed: true };
}

export function acquireAttestationSlot(): boolean {
  if (activeAttestations >= MAX_CONCURRENT_ATTESTATIONS) {
    return false;
  }
  activeAttestations += 1;
  return true;
}

export function releaseAttestationSlot(): void {
  activeAttestations = Math.max(0, activeAttestations - 1);
}

export function getClientIpFromHeaders(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim() || "unknown";
  }
  return headers.get("x-real-ip")?.trim() || "unknown";
}
