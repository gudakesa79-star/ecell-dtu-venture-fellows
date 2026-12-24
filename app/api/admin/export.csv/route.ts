import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb, getFellowWithMetrics } from "@/lib/db";
import { buildCsv } from "@/lib/utils";
import type { FellowRecord } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const type = new URL(req.url).searchParams.get("type") ?? "applications";
  const db = getDb();
  let csv = "";

  if (type === "applications") {
    const rows = db.prepare("SELECT * FROM applications ORDER BY total_score DESC, id DESC").all() as Record<string, unknown>[];
    csv = buildCsv(
      ["ref_id", "full_name", "email", "phone", "college", "college_tier", "city", "degree", "track", "status", "total_score", "fellow_code", "exam_month", "created_at"],
      rows
    );
  } else if (type === "fellows") {
    const rows = (db.prepare("SELECT * FROM fellows").all() as unknown as FellowRecord[]).map((r) => ({
      ...getFellowWithMetrics(r)
    })) as unknown as Record<string, unknown>[];
    csv = buildCsv(
      ["code", "full_name", "email", "college", "college_tier", "city", "track", "total_points", "tier_label", "attendees_driven", "startups_scouted", "mous_signed", "activations_hosted"],
      rows
    );
  } else if (type === "points") {
    const rows = db
      .prepare(
        `SELECT p.id, f.code, f.full_name, f.college, p.activity_type, p.points, p.quantity, p.event_tag, p.proof_note, p.awarded_month, p.created_at
         FROM point_events p JOIN fellows f ON f.id = p.fellow_id ORDER BY p.id DESC`
      )
      .all() as Record<string, unknown>[];
    csv = buildCsv(
      ["id", "code", "full_name", "college", "activity_type", "points", "quantity", "event_tag", "proof_note", "awarded_month", "created_at"],
      rows
    );
  } else if (type === "mou") {
    const rows = db.prepare("SELECT * FROM mou_requests ORDER BY id DESC").all() as Record<string, unknown>[];
    csv = buildCsv(["ref_id", "contact_name", "society_college", "contact_info", "status", "notes", "created_at"], rows);
  } else {
    return NextResponse.json({ error: "Unknown export type." }, { status: 400 });
  }

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${type}.csv"`,
      "Cache-Control": "no-store"
    }
  });
}
