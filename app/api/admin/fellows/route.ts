import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb, getFellowWithMetrics } from "@/lib/db";
import type { FellowRecord } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const rows = getDb().prepare("SELECT * FROM fellows ORDER BY id DESC").all() as unknown as FellowRecord[];
  const fellows = rows.map(getFellowWithMetrics).sort((a, b) => b.total_points - a.total_points);
  return NextResponse.json({ fellows });
}
