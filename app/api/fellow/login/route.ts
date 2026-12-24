import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { cookieOptions, FELLOW_COOKIE_NAME } from "@/lib/auth";
import { getDb } from "@/lib/db";
import type { FellowRecord } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const email = String(body.email ?? "").trim().toLowerCase();
    const code = String(body.code ?? "").trim().toUpperCase();

    if (!email || !code) {
      return NextResponse.json({ error: "Enter both your registered email and EVF-XXXX code." }, { status: 400 });
    }

    const db = getDb();
    const fellow = db
      .prepare("SELECT * FROM fellows WHERE LOWER(email) = ? AND UPPER(code) = ? AND active = 1")
      .get(email, code) as unknown as FellowRecord | undefined;

    if (!fellow) {
      return NextResponse.json({ error: "No active Venture Fellow matches that email and code." }, { status: 401 });
    }

    const token = crypto.randomBytes(24).toString("hex");
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().replace("T", " ").slice(0, 19);
    db.prepare("INSERT INTO fellow_sessions (token, fellow_id, expires_at) VALUES (?, ?, ?)").run(token, fellow.id, expiresAt);

    const res = NextResponse.json({ ok: true, code: fellow.code, fullName: fellow.full_name });
    res.cookies.set(FELLOW_COOKIE_NAME, token, cookieOptions(req, 604800));
    return res;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid request body.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
