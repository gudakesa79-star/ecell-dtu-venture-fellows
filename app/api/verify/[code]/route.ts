import { NextResponse } from "next/server";
import { POINT_RULE_MAP } from "@/content/site";
import { getDb, getFellowWithMetrics } from "@/lib/db";
import type { FellowRecord } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code: rawCode } = await context.params;
  const code = decodeURIComponent(rawCode).trim().toUpperCase();
  const row = getDb()
    .prepare("SELECT * FROM fellows WHERE UPPER(code) = ? AND active = 1")
    .get(code) as unknown as FellowRecord | undefined;

  if (!row) {
    return NextResponse.json({ error: `No verified Fellow found for code "${code}".` }, { status: 404 });
  }

  const data = getFellowWithMetrics(row);
  return NextResponse.json({
    verified: true,
    code: data.code,
    full_name: data.full_name,
    college: data.college,
    city: data.city,
    track: data.track,
    joined_at: data.joined_at,
    total_points: data.total_points,
    tier: data.tier,
    tier_label: data.tier_label,
    attendees_driven: data.attendees_driven,
    startups_scouted: data.startups_scouted,
    mous_signed: data.mous_signed,
    activations_hosted: data.activations_hosted,
    posts_published: data.posts_published,
    events: data.events.map((ev) => ({
      activity_label: POINT_RULE_MAP[ev.activity_type]?.label ?? ev.activity_type,
      points: ev.points,
      quantity: ev.quantity,
      proof_note: ev.proof_note,
      awarded_month: ev.awarded_month
    }))
  });
}
