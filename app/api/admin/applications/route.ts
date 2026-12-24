import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import type { ApplicationRecord } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") ?? "";
  const track = searchParams.get("track") ?? "";
  const search = (searchParams.get("search") ?? "").trim().toLowerCase();

  const clauses: string[] = [];
  const params: string[] = [];
  if (status && status !== "all") {
    clauses.push("status = ?");
    params.push(status);
  }
  if (track && track !== "all") {
    clauses.push("track = ?");
    params.push(track);
  }
  if (search) {
    clauses.push("(LOWER(full_name) LIKE ? OR LOWER(college) LIKE ? OR LOWER(email) LIKE ? OR LOWER(ref_id) LIKE ?)");
    const like = `%${search}%`;
    params.push(like, like, like, like);
  }

  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const applications = getDb()
    .prepare(`SELECT * FROM applications ${where} ORDER BY total_score DESC, id DESC`)
    .all(...params) as unknown as ApplicationRecord[];

  return NextResponse.json({ applications });
}
