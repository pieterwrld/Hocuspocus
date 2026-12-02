import "server-only";

/**
 * A speed bump for the endpoints anyone can reach.
 *
 * Be clear about what this is. It counts in the memory of one serverless
 * instance, and Vercel runs several, so a determined attacker spread
 * across instances gets a multiple of the allowance. It is not a wall.
 *
 * It is still worth having: the three places it guards — the admin
 * login, the order lookup and the stock-alert sign-up — are all cases
 * where the attack is only worth anything at thousands of attempts a
 * minute, and this turns that into a crawl. Anything stronger needs
 * shared state, which is a cost this shop does not need yet.
 */

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

/** Keeps the map from growing without bound on a long-lived instance. */
function sweep(now: number) {
  if (buckets.size < 5000) return;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

export interface Allowance {
  ok: boolean;
  /** Seconds until the window resets; for the Retry-After header. */
  retryAfter: number;
}

/**
 * Counts one attempt against `key` and says whether it is allowed.
 *
 * @param limit  attempts permitted per window
 * @param windowMs length of the window
 */
export function take(key: string, limit: number, windowMs: number): Allowance {
  const now = Date.now();
  sweep(now);

  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfter: 0 };
  }

  bucket.count += 1;
  if (bucket.count > limit) {
    return {
      ok: false,
      retryAfter: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    };
  }
  return { ok: true, retryAfter: 0 };
}

/**
 * Who is asking, as well as we can tell behind Vercel's proxy.
 *
 * `x-forwarded-for` can be set by a client, but Vercel overwrites it at
 * the edge, so the leftmost entry is the real peer. Falling back to a
 * single shared key is deliberate: if we cannot tell callers apart, the
 * safe thing is to rate limit them together rather than not at all.
 */
export function callerKey(request: Request, scope: string): string {
  const forwarded = request.headers.get("x-forwarded-for") ?? "";
  const ip =
    forwarded.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "onbekend";
  return `${scope}:${ip}`;
}
