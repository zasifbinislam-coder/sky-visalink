/**
 * Best-effort in-memory sliding-window limiter. On serverless each instance
 * has its own memory, so this slows down casual abuse and brute-forcing but is
 * not a hard global guarantee (use Vercel Firewall / KV for that).
 */
const hits = new Map<string, number[]>();

export function rateLimited(
  key: string,
  max: number,
  windowMs: number,
  now: number = Date.now(),
): boolean {
  const arr = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (arr.length >= max) {
    hits.set(key, arr);
    return true;
  }
  arr.push(now);
  hits.set(key, arr);
  if (hits.size > 5000) {
    for (const [k, v] of hits) {
      if (!v.some((t) => now - t < windowMs)) hits.delete(k);
    }
  }
  return false;
}

export function clientIp(req: Request): string {
  const xf = req.headers.get("x-forwarded-for") ?? "";
  return xf.split(",")[0].trim().slice(0, 64) || "unknown";
}

export function resetRateLimits(): void {
  hits.clear();
}
