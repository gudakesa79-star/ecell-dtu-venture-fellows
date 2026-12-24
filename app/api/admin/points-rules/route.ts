import { NextResponse } from "next/server";
import { POINT_RULE_MAP } from "@/content/site";
import { requireAdmin } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;
  return NextResponse.json({ rules: POINT_RULE_MAP });
}
