import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, cookieOptions, getAdminPassword, safeEqual } from "@/lib/auth";
import { getDb } from "@/lib/db";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const configured = getAdminPassword();
  if (!configured) {
    return NextResponse.json(
      { error: "ADMIN_PASSWORD environment variable is not configured on this server." },
      { status: 500 }
    );
  }
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const password = String(body.password ?? "");
    if (!safeEqual(password, configured)) {
      return NextResponse.json({ error: "Invalid admin password." }, { status: 401 });
    }
    const token = crypto.randomBytes(24).toString("hex");
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().replace("T", " ").slice(0, 19);
    getDb().prepare("INSERT INTO sessions (token, expires_at) VALUES (?, ?)").run(token, expiresAt);

    const res = NextResponse.json({ ok: true });
    res.cookies.set(ADMIN_COOKIE_NAME, token, cookieOptions(req, 604800));
    return res;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid request body.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
