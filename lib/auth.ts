import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import type { FellowRecord } from "@/lib/types";

export const ADMIN_COOKIE_NAME = "evf_admin_session";
export const FELLOW_COOKIE_NAME = "evf_fellow_session";

export function getAdminPassword(): string {
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD;
  if (process.env.NODE_ENV === "production") return "";
  return "ecelldtu2026";
}

export function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}

export function cookieOptions(req: Request, maxAge: number) {
  const proto = req.headers.get("x-forwarded-proto") ?? "";
  let isHttps = proto.includes("https");
  if (!isHttps) {
    try {
      isHttps = new URL(req.url).protocol === "https:";
    } catch {
      isHttps = false;
    }
  }
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge,
    secure: isHttps
  };
}

export async function requireAdmin(): Promise<
  | { ok: true; token: string }
  | { ok: false; response: NextResponse }
> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Admin authentication required." }, { status: 401 })
    };
  }
  const session = getDb()
    .prepare("SELECT token FROM sessions WHERE token = ? AND datetime(expires_at) > datetime('now')")
    .get(token) as { token: string } | undefined;
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Session expired. Please sign in again." }, { status: 401 })
    };
  }
  return { ok: true, token };
}

export async function requireFellow(): Promise<
  | { ok: true; fellow: FellowRecord; token: string }
  | { ok: false; response: NextResponse }
> {
  const store = await cookies();
  const token = store.get(FELLOW_COOKIE_NAME)?.value;
  if (!token) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Please sign in with your email and EVF-XXXX code." }, { status: 401 })
    };
  }
  const session = getDb()
    .prepare(
      `SELECT fs.token, fs.fellow_id FROM fellow_sessions fs
       JOIN fellows f ON f.id = fs.fellow_id
       WHERE fs.token = ? AND f.active = 1 AND datetime(fs.expires_at) > datetime('now')`
    )
    .get(token) as { token: string; fellow_id: number } | undefined;
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Session expired. Please sign in again." }, { status: 401 })
    };
  }
  const fellow = getDb().prepare("SELECT * FROM fellows WHERE id = ?").get(session.fellow_id) as unknown as FellowRecord | undefined;
  if (!fellow) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Fellow record not found." }, { status: 401 })
    };
  }
  return { ok: true, fellow, token };
}
