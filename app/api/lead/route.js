const concierge = "hello@solvexa.dpdns.org";
const fieldLimits = { business: 150, name: 120, email: 200, location: 170 };
const plans = ["Signature Launch", "Flagship Authority"];
const emailPattern = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const controlCharacters = /[\u0000-\u001f\u007f]/;
const maxBytes = 8192;

function respond(status, body) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

async function readLead(request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let json = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBytes) {
        await reader.cancel();
        return null;
      }
      json += decoder.decode(value, { stream: true });
    }
    const data = JSON.parse(json + decoder.decode());
    return data && typeof data === "object" && !Array.isArray(data) ? data : null;
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

export async function POST(request) {
  const origin = request.headers.get("origin");
  const url = new URL(request.url);
  const host = request.headers.get("host");
  const scheme = request.headers.get("x-forwarded-proto") === "https" ? "https:" : url.protocol;
  const allowedOrigins = [url.origin, host ? scheme + "//" + host : url.origin];
  if (origin && !allowedOrigins.includes(origin)) {
    return respond(403, { error: "Submit your request from the Solvexa website." });
  }
  const contentType = request.headers.get("content-type")?.split(";")[0].trim();
  if (contentType !== "application/json") {
    return respond(415, { error: "This form requires a JSON submission." });
  }

  const data = await readLead(request);
  if (!data) return respond(400, { error: "We couldn’t read this request. Please check your details." });
  if (typeof data.website === "string" && data.website.trim()) {
    return respond(400, { error: "We couldn’t accept this request. You can email our concierge directly." });
  }

  const lead = {};
  for (const [field, limit] of Object.entries(fieldLimits)) {
    const value = typeof data[field] === "string" ? data[field].trim() : "";
    if (!value || value.length > limit || controlCharacters.test(value)) {
      return respond(400, { error: "Please complete all four fields with valid details." });
    }
    lead[field] = value;
  }
  if (!emailPattern.test(lead.email)) {
    return respond(400, { error: "Please enter a valid work email address." });
  }
  const plan = plans.includes(data.plan) ? data.plan : "";

  const apiKey = process.env.BREVO_API_KEY?.trim();
  const sender = process.env.BREVO_SENDER_EMAIL?.trim() || concierge;
  const fallback = { error: "Online submission is temporarily unavailable. You can retry or send your details directly by email." };
  if (!apiKey || !emailPattern.test(sender)) return respond(503, fallback);

  try {
    const result = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": apiKey, "Content-Type": "application/json", Accept: "application/json" },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        sender: { name: "Solvexa Website", email: sender },
        to: [{ email: concierge }],
        replyTo: { email: lead.email, name: lead.name },
        subject: "Solvexa | New homepage concept request",
        textContent: [
          "Business: " + lead.business,
          "Name: " + lead.name,
          "Work email: " + lead.email,
          "City & industry: " + lead.location,
          ...(plan ? ["Selected package: " + plan] : []),
        ].join("\n"),
      }),
    });
    if (result.status !== 201) {
      console.error("Brevo lead notification rejected", result.status);
      return respond(502, fallback);
    }
    return respond(201, { ok: true });
  } catch {
    console.error("Brevo lead notification could not be confirmed");
    return respond(503, { error: "We couldn’t confirm your request. Please retry or email the concierge directly." });
  }
}
