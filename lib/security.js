export function sanitizeHttpUrl(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return "";
  } catch {
    return "";
  }
}

export function toPublicPreviewLead(lead) {
  if (!lead) return null;
  return {
    id: lead.id,
    business_name: lead.business_name,
    category: lead.category,
    city: lead.city || "",
    country: lead.country || "",
    address: lead.address || "",
    phone: lead.phone || "",
    rating: lead.rating,
    review_count: lead.review_count || 0,
    photo_url: sanitizeHttpUrl(lead.photo_url),
    google_maps_url: sanitizeHttpUrl(lead.google_maps_url),
    services: lead.services || "",
    template_variant: lead.template_variant,
    preview_slug: lead.preview_slug || lead.id,
  };
}

export function getClientIp(request) {
  // On Vercel, x-vercel-forwarded-for is overwritten at the edge and cannot be spoofed
  if (process.env.VERCEL) {
    const vercelIp = request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim();
    if (vercelIp) return vercelIp;
    const realIp = request.headers.get("x-real-ip")?.trim();
    if (realIp) return realIp;
  }
  if (process.env.TRUST_PROXY === "1") {
    const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0].trim();
    if (forwarded) return forwarded;
    const realIp = request.headers.get("x-real-ip")?.trim();
    if (realIp) return realIp;
  }
  return "local-direct";
}

const MAX_RATE_BUCKETS = 4000;
const rateBuckets = new Map();

export function checkRateLimit(namespace, key, maxRequests, windowMs, { consume = true } = {}) {
  const now = Date.now();
  const bucketKey = `${namespace}:${key}`;

  const entry = rateBuckets.get(bucketKey);
  const effectiveWindow = entry ? entry.windowMs : windowMs;
  const cutoff = now - effectiveWindow;
  const recent = entry ? entry.timestamps.filter((ts) => ts > cutoff) : [];

  if (recent.length >= maxRequests) {
    const oldest = recent[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + effectiveWindow - now) / 1000));
    rateBuckets.set(bucketKey, { timestamps: recent, windowMs });
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  if (consume) {
    recent.push(now);
    // Delete and re-insert to keep LRU insertion order
    if (rateBuckets.has(bucketKey)) rateBuckets.delete(bucketKey);
    rateBuckets.set(bucketKey, { timestamps: recent, windowMs });
  }

  // Prune expired buckets using each bucket's OWN windowMs, then evict oldest if still large
  if (rateBuckets.size > MAX_RATE_BUCKETS) {
    for (const [k, b] of rateBuckets.entries()) {
      const bCutoff = now - b.windowMs;
      const valid = b.timestamps.filter((ts) => ts > bCutoff);
      if (valid.length === 0) rateBuckets.delete(k);
      else b.timestamps = valid;
    }
    while (rateBuckets.size > MAX_RATE_BUCKETS) {
      const oldestKey = rateBuckets.keys().next().value;
      if (!oldestKey) break;
      rateBuckets.delete(oldestKey);
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - recent.length),
    retryAfterSeconds: 0,
  };
}

export function isAllowedSameOrigin(request, { requireOrigin = true } = {}) {
  const url = new URL(request.url);
  const host = request.headers.get("host");
  const protoHeader = request.headers.get("x-forwarded-proto");
  const scheme = protoHeader ? `${protoHeader.split(",")[0].trim()}:` : url.protocol;

  const allowed = new Set([url.origin]);
  if (host) {
    allowed.add(`${scheme}//${host}`);
    allowed.add(`https://${host}`);
  }
  if (process.env.VERCEL_URL) {
    allowed.add(`https://${process.env.VERCEL_URL}`);
  }
  allowed.add("https://solvexa.dpdns.org");

  const origin = request.headers.get("origin");
  if (origin) {
    return allowed.has(origin);
  }

  const referer = request.headers.get("referer");
  if (referer) {
    try {
      return allowed.has(new URL(referer).origin);
    } catch {
      return false;
    }
  }

  return !requireOrigin;
}
