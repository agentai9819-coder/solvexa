import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  createSessionToken,
  isAuthenticated,
  revokeSessionToken,
  verifyPassword,
} from "../../../lib/auth";
import { checkRateLimit, getClientIp, isAllowedSameOrigin } from "../../../lib/security";

function isHttpsRequest(request) {
  const proto = request.headers.get("x-forwarded-proto");
  if (proto) return proto.split(",")[0].trim() === "https";
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return false;
  }
}

export async function GET() {
  const authenticated = await isAuthenticated();
  return NextResponse.json({ authenticated }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request) {
  try {
    if (!isAllowedSameOrigin(request, { requireOrigin: false })) {
      return NextResponse.json(
        { error: "Forbidden origin." },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      );
    }

    const ip = getClientIp(request);
    const ipLimit = checkRateLimit("admin-login", ip, 5, 15 * 60 * 1000, { consume: false });
    if (!ipLimit.allowed) {
      console.warn(`[SECURITY] Admin login per-IP rate limit triggered for IP=${ip}`);
      return NextResponse.json(
        { error: "Too many login attempts. Please wait before trying again." },
        {
          status: 429,
          headers: {
            "Cache-Control": "no-store",
            "Retry-After": String(ipLimit.retryAfterSeconds),
          },
        }
      );
    }

    const body = await request.json().catch(() => ({}));
    const password = typeof body.password === "string" ? body.password.trim() : "";

    if (!process.env.ADMIN_DASHBOARD_PASSWORD?.trim()) {
      return NextResponse.json(
        { error: "Server authentication is not configured." },
        { status: 500, headers: { "Cache-Control": "no-store" } }
      );
    }

    if (!verifyPassword(password)) {
      const updatedIp = checkRateLimit("admin-login", ip, 5, 15 * 60 * 1000, { consume: true });
      const updatedGlobal = checkRateLimit("admin-login-global", "all", 20, 15 * 60 * 1000, {
        consume: true,
      });
      const delayMs = updatedGlobal.allowed ? 350 : 2000;
      await new Promise((r) => setTimeout(r, delayMs));
      console.warn(
        `[SECURITY] Failed admin login attempt from IP=${ip} (remaining=${updatedIp.remaining}, globalAllowed=${updatedGlobal.allowed})`
      );
      if (!updatedGlobal.allowed) {
        return NextResponse.json(
          { error: "Too many failed login attempts. Please wait before trying again." },
          {
            status: 429,
            headers: {
              "Cache-Control": "no-store",
              "Retry-After": String(updatedGlobal.retryAfterSeconds),
            },
          }
        );
      }
      return NextResponse.json(
        { error: "Invalid dashboard password." },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }

    const token = createSessionToken();
    if (!token) {
      return NextResponse.json(
        { error: "Session signing secret is not configured." },
        { status: 500, headers: { "Cache-Control": "no-store" } }
      );
    }

    const res = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttpsRequest(request),
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json(
      { error: "Login failed." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function DELETE(request) {
  if (!isAllowedSameOrigin(request, { requireOrigin: false })) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  let revokeOk = true;
  if (token) {
    const revokeRes = await revokeSessionToken(token);
    revokeOk = Boolean(revokeRes?.ok);
  }

  const res = NextResponse.json(
    revokeOk ? { ok: true } : { error: "Session revocation failed on server." },
    { status: revokeOk ? 200 : 500, headers: { "Cache-Control": "no-store" } }
  );
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttpsRequest(request),
    path: "/",
    maxAge: 0,
  });
  return res;
}
