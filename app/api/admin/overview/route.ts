import { NextResponse } from "next/server";
import { SITE } from "@/content/site";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const db = getDb();
  const statusRows = db.prepare("SELECT status, COUNT(*) AS c FROM applications GROUP BY status").all() as { status: string; c: number }[];
  const byStatus: Record<string, number> = { submitted: 0, shortlisted: 0, approved: 0, waitlisted: 0, rejected: 0 };
  for (const r of statusRows) byStatus[r.status] = r.c;

  const tierRows = db.prepare("SELECT college_tier, COUNT(*) AS c FROM fellows WHERE active = 1 GROUP BY college_tier").all() as { college_tier: string; c: number }[];
  const byCollegeTier: Record<string, number> = { A: 0, B: 0, C: 0 };
  for (const r of tierRows) byCollegeTier[r.college_tier] = r.c;

  const totalApplications = (db.prepare("SELECT COUNT(*) AS c FROM applications").get() as { c: number }).c;
  const activeFellows = (db.prepare("SELECT COUNT(*) AS c FROM fellows WHERE active = 1").get() as { c: number }).c;
  const totalPointsIssued = (db.prepare("SELECT COALESCE(SUM(points), 0) AS c FROM point_events").get() as { c: number }).c;
  const newMouInquiries = (db.prepare("SELECT COUNT(*) AS c FROM mou_requests WHERE status = 'new'").get() as { c: number }).c;
  const pendingTasks = (db.prepare("SELECT COUNT(*) AS c FROM task_submissions WHERE status = 'pending'").get() as { c: number }).c;

  return NextResponse.json({
    totalSeats: SITE.totalSeats,
    totalApplications,
    activeFellows,
    totalPointsIssued,
    newMouInquiries,
    pendingTasks,
    byStatus,
    byCollegeTier
  });
}
