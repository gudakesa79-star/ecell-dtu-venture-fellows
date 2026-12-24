import { NextResponse } from "next/server";
import { POINT_RULE_MAP } from "@/content/site";
import { requireFellow } from "@/lib/auth";
import { getDb, getFellowWithMetrics } from "@/lib/db";
import type { TaskSubmissionRecord } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireFellow();
  if (!auth.ok) return auth.response;

  const fellow = getFellowWithMetrics(auth.fellow);
  const submissions = getDb()
    .prepare("SELECT * FROM task_submissions WHERE fellow_id = ? ORDER BY id DESC")
    .all(auth.fellow.id) as unknown as TaskSubmissionRecord[];

  return NextResponse.json({ fellow, rules: POINT_RULE_MAP, submissions });
}
