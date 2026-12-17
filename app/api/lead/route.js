import nodemailer from "nodemailer";
import { checkRateLimit, getClientIp, isAllowedSameOrigin } from "../../../lib/security";

const fieldLimits = { business: 150, name: 120, email: 200, location: 170 };
const plans = ["Signature Launch", "Flagship Authority"];
const emailPattern = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const controlCharacters = /[\u0000-\u001f\u007f]/;
const maxBytes = 8192;

function respond(status, body, extraHeaders = {}) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...extraHeaders },
  });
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
  if (!isAllowedSameOrigin(request, { requireOrigin: true })) {
    return respond(403, { error: "Submit your request from the Solvexa website." });
  }

  const ip = getClientIp(request);
  const ipLimit = checkRateLimit("public-lead", ip, 5, 15 * 60 * 1000);
  if (!ipLimit.allowed) {
    console.warn(`[SECURITY] Public lead form per-IP rate limit triggered for IP=${ip}`);
    return respond(
      429,
      { error: "Too many requests. Please wait a few minutes or email hello@solvexa.dpdns.org." },
      { "Retry-After": String(ipLimit.retryAfterSeconds) }
    );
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
  for (const [field, limitLen] of Object.entries(fieldLimits)) {
    const value = typeof data[field] === "string" ? data[field].trim() : "";
    if (!value || value.length > limitLen || controlCharacters.test(value)) {
      return respond(400, { error: "Please complete all four fields with valid details." });
    }
    lead[field] = value;
  }
  if (!emailPattern.test(lead.email)) {
    return respond(400, { error: "Please enter a valid work email address." });
  }
  const emailLimit = checkRateLimit("public-lead-email", lead.email.toLowerCase(), 2, 60 * 60 * 1000);
  if (!emailLimit.allowed) {
    return respond(
      429,
      { error: "We already received a recent request from this email. Please check your inbox or email hello@solvexa.dpdns.org." },
      { "Retry-After": String(emailLimit.retryAfterSeconds) }
    );
  }
  const plan = plans.includes(data.plan) ? data.plan : "";

  const globalHourlyLimit = checkRateLimit("public-lead-global-1h", "all", 25, 60 * 60 * 1000, {
    consume: false,
  });
  const globalDailyLimit = checkRateLimit("public-lead-global-24h", "all", 50, 24 * 60 * 60 * 1000, {
    consume: false,
  });
  if (!globalHourlyLimit.allowed || !globalDailyLimit.allowed) {
    console.warn(`[SECURITY] Public lead form global Gmail quota guard triggered (IP=${ip})`);
    return respond(
      429,
      { error: "Online intake is temporarily busy. Please email hello@solvexa.dpdns.org directly." },
      {
        "Retry-After": String(
          Math.max(globalHourlyLimit.retryAfterSeconds, globalDailyLimit.retryAfterSeconds)
        ),
      }
    );
  }

  const gmailUser = process.env.GMAIL_USER?.trim();
  const gmailPass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "").trim();
  const recipient =
    process.env.ADMIN_EMAIL?.trim() ||
    process.env.BREVO_TO_EMAIL?.trim() ||
    gmailUser;
  const fallback = {
    error: "Online submission is temporarily unavailable. You can retry or send your details directly by email.",
  };
  if (!gmailUser || !gmailPass || !emailPattern.test(gmailUser) || !emailPattern.test(recipient || "")) {
    console.error("Gmail SMTP configuration missing or invalid");
    return respond(503, fallback);
  }

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: gmailUser, pass: gmailPass },
    });
    const info = await transporter.sendMail({
      from: { name: "Solvexa Leads", address: gmailUser },
      to: recipient,
      replyTo: { name: lead.name, address: lead.email },
      subject: "Solvexa | New homepage concept request",
      text: [
        "Business: " + lead.business,
        "Name: " + lead.name,
        "Work email: " + lead.email,
        "City & industry: " + lead.location,
        ...(plan ? ["Selected package: " + plan] : []),
      ].join("\n"),
    });
    if (!info.messageId) {
      console.error("Gmail lead notification did not return a messageId");
      return respond(502, fallback);
    }
    checkRateLimit("public-lead-global-1h", "all", 25, 60 * 60 * 1000, { consume: true });
    checkRateLimit("public-lead-global-24h", "all", 50, 24 * 60 * 60 * 1000, { consume: true });
    return respond(200, { ok: true });
  } catch (error) {
    console.error("Gmail lead notification failed", error instanceof Error ? error.message : error);
    return respond(503, { error: "We couldn’t confirm your request. Please retry or email the concierge directly." });
  }
}
