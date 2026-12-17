import { NextResponse } from "next/server";
import { isAuthenticated } from "../../../../../lib/auth";
import { getLeadBySlug, incrementLeadView } from "../../../../../lib/leads-store";
import { checkRateLimit, getClientIp } from "../../../../../lib/security";

export async function POST(request, context) {
  try {
    if (await isAuthenticated()) {
      return NextResponse.json(
        { ok: true, ignored: true },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    // Rate-limit by IP BEFORE looking up or creating any per-slug bucket so fake slugs cannot bloat memory
    const ip = getClientIp(request);
    const ipLimit = checkRateLimit("preview-view-ip", ip, 30, 60 * 1000);
    if (!ipLimit.allowed) {
      return NextResponse.json(
        { error: "Too many requests." },
        {
          status: 429,
          headers: {
            "Cache-Control": "no-store",
            "Retry-After": String(ipLimit.retryAfterSeconds),
          },
        }
      );
    }

    const { slug } = await context.params;
    const existing = await getLeadBySlug(slug);
    if (!existing || !existing.preview_approved) {
      return NextResponse.json({ error: "Preview not found." }, { status: 404 });
    }

    // Count at most 1 view per IP per approved preview every 10 minutes
    const dedup = checkRateLimit("preview-view-dedup", `${ip}:${existing.id}`, 1, 10 * 60 * 1000);
    if (!dedup.allowed) {
      return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
    }

    await incrementLeadView(slug);

    // Do not expose view_count or last_viewed_at to public callers
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("Preview view tracking error:", err instanceof Error ? err.message : err);
    return NextResponse.json(
      { error: "Unable to record view." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
