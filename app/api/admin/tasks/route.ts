import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import type { TaskSubmissionRecord } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const status = new URL(req.url).searchParams.get("status") ?? "all";
  const where = status && status !== "all" ? "WHERE t.status = ?" : "";
  const params = status && status !== "all" ? [status] : [];
  const tasks = getDb()
    .prepare(
      `SELECT t.*, f.code AS fellow_code, f.full_name AS fellow_name, f.college AS fellow_college
       FROM task_submissions t
       JOIN fellows f ON f.id = t.fellow_id
       ${where}
       ORDER BY CASE t.status WHEN 'pending' THEN 0 ELSE 1 END, t.id DESC`
    )
    .all(...params) as unknown as TaskSubmissionRecord[];

  return NextResponse.json({ tasks });
}
