import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { cookieOptions, FELLOW_COOKIE_NAME } from "@/lib/auth";
import { getDb } from "@/lib/db";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const store = await cookies();
  const token = store.get(FELLOW_COOKIE_NAME)?.value;
  if (token) {
    getDb().prepare("DELETE FROM fellow_sessions WHERE token = ?").run(token);
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(FELLOW_COOKIE_NAME, "", cookieOptions(req, 0));
  return res;
}
