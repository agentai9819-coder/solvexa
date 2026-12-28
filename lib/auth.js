import crypto from "crypto";
import fs from "fs/promises";
import os from "os";
import path from "path";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { isAllowedSameOrigin } from "./security";

export const SESSION_COOKIE_NAME = "solvexa_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

const REVOKED_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "solvexa-data")
  : path.join(process.cwd(), "data");
const REVOKED_PATH = path.join(REVOKED_DIR, "revoked-sessions.json");

const revokedJtiCache = new Set();

class NoopWebSocket {}

function getSupabase() {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  const options = { auth: { persistSession: false } };
  if (typeof globalThis.WebSocket === "undefined") {
    options.realtime = { transport: NoopWebSocket };
  }
  return createClient(url, key, options);
}

function getSecret() {
  // Prefer dedicated random SESSION_SECRET so session cookies cannot be used to brute-force ADMIN_DASHBOARD_PASSWORD
  const dedicated = process.env.SESSION_SECRET?.trim();
  if (dedicated) {
    return crypto.createHash("sha256").update(dedicated, "utf8").digest();
  }
  // Only allow fallback in local non-production dev if SESSION_SECRET wasn't generated yet
  if (process.env.NODE_ENV !== "production") {
    const pw = process.env.ADMIN_DASHBOARD_PASSWORD?.trim();
    if (pw) {
      return crypto.createHmac("sha256", "solvexa-dev-ephemeral-salt").update(pw).digest();
    }
  }
  return null;
}

export function verifyPassword(inputPassword) {
  const expected = process.env.ADMIN_DASHBOARD_PASSWORD?.trim();
  if (!expected || typeof inputPassword !== "string") return false;
  const a = crypto.createHash("sha256").update(inputPassword, "utf8").digest();
  const b = crypto.createHash("sha256").update(expected, "utf8").digest();
  return crypto.timingSafeEqual(a, b);
}

export function createSessionToken() {
  const secret = getSecret();
  if (!secret) return null;
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const jti = crypto.randomBytes(16).toString("hex");
  const payload = Buffer.from(JSON.stringify({ role: "admin", exp, jti })).toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function parseSessionToken(token) {
  const secret = getSecret();
  if (!secret || typeof token !== "string") return { valid: false };
  const parts = token.split(".");
  if (parts.length !== 2) return { valid: false };
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac("sha256", secret).update(payload).digest("base64url");
  const a = crypto.createHash("sha256").update(sig, "utf8").digest();
  const b = crypto.createHash("sha256").update(expectedSig, "utf8").digest();
  if (!crypto.timingSafeEqual(a, b)) return { valid: false };
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (
      parsed.role !== "admin" ||
      typeof parsed.exp !== "number" ||
      typeof parsed.jti !== "string" ||
      !parsed.jti
    ) {
      return { valid: false };
    }
    if (parsed.exp <= Math.floor(Date.now() / 1000)) {
      return { valid: false };
    }
    return {
      valid: true,
      jti: parsed.jti,
      exp: parsed.exp,
    };
  } catch {
    return { valid: false };
  }
}

export function verifySessionToken(token) {
  return parseSessionToken(token).valid;
}

async function readLocalRevoked() {
  try {
    const raw = await fs.readFile(REVOKED_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch (err) {
    if (err && err.code === "ENOENT") return {};
    throw err;
  }
}

async function isSessionRevoked(jti) {
  if (!jti) return true;
  if (revokedJtiCache.has(jti)) return true;

  const supabase = getSupabase();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("revoked_sessions")
        .select("jti")
        .eq("jti", jti)
        .maybeSingle();
      if (error) {
        const msg = String(error.message || "");
        if (error.code === "PGRST205" || error.code === "42P01" || msg.includes("revoked_sessions")) {
          console.warn("[AUTH] revoked_sessions table missing in Supabase; falling back to in-memory revocation check.");
          return false;
        }
        console.error("[SECURITY] revoked_sessions lookup failed; failing closed:", msg);
        return true;
      }
      if (data?.jti) {
        revokedJtiCache.add(jti);
        return true;
      }
      return false;
    } catch (err) {
      console.error(
        "[SECURITY] revoked_sessions lookup exception; failing closed:",
        err instanceof Error ? err.message : err
      );
      return true;
    }
  }

  try {
    const local = await readLocalRevoked();
    if (local[jti]) {
      revokedJtiCache.add(jti);
      return true;
    }
    return false;
  } catch {
    return true;
  }
}

export async function revokeSessionToken(token) {
  const parsed = parseSessionToken(token);
  if (!parsed.valid || !parsed.jti) return { ok: true };

  revokedJtiCache.add(parsed.jti);
  const expiresAt = new Date(
    (parsed.exp || Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS) * 1000
  ).toISOString();

  const supabase = getSupabase();
  if (supabase) {
    const { error } = await supabase
      .from("revoked_sessions")
      .upsert({ jti: parsed.jti, expires_at: expiresAt }, { onConflict: "jti" });
    if (error) {
      console.error("[SECURITY] Failed to persist revoked session in Supabase:", error.message);
      return { ok: false, error: "Failed to revoke session." };
    }
    return { ok: true };
  }

  const existing = await readLocalRevoked();
  const now = Date.now();
  const pruned = {};
  for (const [id, expIso] of Object.entries(existing)) {
    if (new Date(expIso).getTime() > now) pruned[id] = expIso;
  }
  pruned[parsed.jti] = expiresAt;
  await fs.mkdir(REVOKED_DIR, { recursive: true });
  await fs.writeFile(REVOKED_PATH, JSON.stringify(pruned), "utf8");
  return { ok: true };
}

export async function isAuthenticated() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const parsed = parseSessionToken(token);
  if (!parsed.valid) return false;
  if (await isSessionRevoked(parsed.jti)) return false;
  return true;
}

export async function requireAdminMutation(request) {
  if (!isAllowedSameOrigin(request, { requireOrigin: true })) {
    return { ok: false, status: 403, error: "Forbidden cross-origin request." };
  }
  if (!(await isAuthenticated())) {
    return { ok: false, status: 401, error: "Unauthorized" };
  }
  return { ok: true };
}
