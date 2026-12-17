import { NextResponse } from "next/server";
import { requireAdminMutation } from "../../../../lib/auth";
import { computeDashboardStats, getLeadById, updateLead } from "../../../../lib/leads-store";
import { sanitizeHttpUrl } from "../../../../lib/security";
import { VALID_TEMPLATE_IDS } from "../../../../lib/templates";

const VALID_STATUSES = new Set([
  "LEAD_DISCOVERED",
  "PREVIEW_BUILT",
  "PITCHED",
  "REPLIED",
  "CALL_BOOKED",
  "CLOSED_WON",
]);
const VALID_WEBSITE_STATUSES = new Set(["NO_WEBSITE", "OUTDATED"]);
const EMAIL_PATTERN = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

function validateLeadPatch(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, error: "Invalid request body." };
  }

  const patch = {};

  if ("status" in body) {
    if (!VALID_STATUSES.has(body.status)) {
      return { ok: false, error: "Invalid lead status." };
    }
    patch.status = body.status;
  }

  if ("website_status" in body) {
    if (!VALID_WEBSITE_STATUSES.has(body.website_status)) {
      return { ok: false, error: "Invalid website status." };
    }
    patch.website_status = body.website_status;
  }

  if ("template_variant" in body) {
    if (!VALID_TEMPLATE_IDS.has(body.template_variant)) {
      return { ok: false, error: "Invalid template variant." };
    }
    patch.template_variant = body.template_variant;
  }

  if ("preview_approved" in body) {
    if (typeof body.preview_approved !== "boolean") {
      return { ok: false, error: "preview_approved must be a boolean." };
    }
    patch.preview_approved = body.preview_approved;
  }

  if ("email" in body) {
    const email = String(body.email || "").trim();
    if (email && (email.length > 200 || !EMAIL_PATTERN.test(email))) {
      return { ok: false, error: "Invalid email address." };
    }
    patch.email = email;
  }

  for (const urlField of ["photo_url", "google_maps_url"]) {
    if (urlField in body) {
      const raw = String(body[urlField] || "").trim();
      if (!raw) {
        patch[urlField] = "";
      } else {
        const clean = sanitizeHttpUrl(raw);
        if (!clean) {
          return { ok: false, error: `${urlField} must be a valid http or https URL.` };
        }
        patch[urlField] = clean;
      }
    }
  }

  if ("rating" in body) {
    const r = Number(body.rating);
    if (!Number.isFinite(r) || r < 0 || r > 5) {
      return { ok: false, error: "Rating must be between 0 and 5." };
    }
    patch.rating = Number(r.toFixed(1));
  }

  if ("review_count" in body) {
    const rc = Number(body.review_count);
    if (!Number.isInteger(rc) || rc < 0 || rc > 1000000) {
      return { ok: false, error: "Invalid review count." };
    }
    patch.review_count = rc;
  }

  if ("deal_value" in body) {
    const dv = Number(body.deal_value);
    if (!Number.isInteger(dv) || dv < 0 || dv > 1000000) {
      return { ok: false, error: "Invalid deal value." };
    }
    patch.deal_value = dv;
  }

  const stringLimits = {
    business_name: 200,
    category: 120,
    city: 120,
    country: 80,
    address: 300,
    phone: 60,
    services: 500,
    pitch_subject: 300,
    pitch_body: 10000,
  };

  for (const [field, maxLen] of Object.entries(stringLimits)) {
    if (field in body) {
      if (typeof body[field] !== "string" || body[field].length > maxLen) {
        return { ok: false, error: `${field} exceeds maximum length (${maxLen}).` };
      }
      patch[field] = body[field].trim();
    }
  }

  return { ok: true, patch };
}

export async function PATCH(request, context) {
  const auth = await requireAdminMutation(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  try {
    const { id } = await context.params;
    const existing = await getLeadById(id);
    if (!existing) {
      return NextResponse.json({ error: "Lead not found." }, { status: 404 });
    }
    const body = await request.json().catch(() => null);
    const validation = validateLeadPatch(body);
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const updated = await updateLead(id, validation.patch);
    const stats = await computeDashboardStats();
    return NextResponse.json({ lead: updated, stats });
  } catch (err) {
    console.error("PATCH /api/leads/[id] failed:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Failed to update lead." }, { status: 500 });
  }
}
