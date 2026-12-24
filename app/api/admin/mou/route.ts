import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import type { MouRequestRecord } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const requests = getDb()
    .prepare("SELECT * FROM mou_requests ORDER BY id DESC")
    .all() as unknown as MouRequestRecord[];

  return NextResponse.json({ requests });
}
