import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { awardPoints, generateUniqueFellowCode, getDb } from "@/lib/db";
import type { ApplicationRecord } from "@/lib/types";

export const runtime = "nodejs";

function clamp(val: unknown, min: number, max: number, fallback: number): number {
  if (val === undefined || val === null || val === "") return fallback;
  const n = Math.floor(Number(val));
  if (Number.isNaN(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const { id: rawId } = await context.params;
  const id = Number(rawId);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: "Invalid application ID." }, { status: 400 });
  }

  const db = getDb();
  const app = db.prepare("SELECT * FROM applications WHERE id = ?").get(id) as unknown as ApplicationRecord | undefined;
  if (!app) {
    return NextResponse.json({ error: "Application not found." }, { status: 404 });
  }

  try {
    const b = (await req.json()) as Record<string, unknown>;
    const scoreNetwork = clamp(b.score_network, 0, 30, app.score_network);
    const scoreExecution = clamp(b.score_execution, 0, 30, app.score_execution);
    const scoreCommunication = clamp(b.score_communication, 0, 20, app.score_communication);
    const scoreHunger = clamp(b.score_hunger, 0, 20, app.score_hunger);
    const totalScore = scoreNetwork + scoreExecution + scoreCommunication + scoreHunger;

    const validStatuses = new Set(["submitted", "shortlisted", "approved", "waitlisted", "rejected"]);
    const nextStatus = typeof b.status === "string" && validStatuses.has(b.status) ? b.status : app.status;
    const collegeTier = b.college_tier === "A" || b.college_tier === "B" || b.college_tier === "C" ? b.college_tier : app.college_tier;
    const notes = b.reviewer_notes !== undefined ? String(b.reviewer_notes).trim() : app.reviewer_notes;

    let fellowCode = app.fellow_code;
    if (nextStatus === "approved" && !fellowCode) {
      fellowCode = generateUniqueFellowCode();
      const fInfo = db
        .prepare(
          `INSERT INTO fellows (application_id, code, full_name, email, college, college_tier, city, track)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(id, fellowCode, app.full_name, app.email, app.college, collegeTier, app.city, app.track);
      if (b.awardOnboarding === true) {
        awardPoints(Number(fInfo.lastInsertRowid), {
          activityType: "onboarding_sprint",
          quantity: 1,
          eventTag: "cohort-1",
          proofNote: "Awarded on approval"
        });
      }
    } else if (fellowCode) {
      db.prepare("UPDATE fellows SET college_tier = ?, active = ? WHERE code = ?").run(
        collegeTier,
        nextStatus === "approved" ? 1 : 0,
        fellowCode
      );
    }

    db.prepare(
      `UPDATE applications
       SET status = ?, college_tier = ?, score_network = ?, score_execution = ?,
           score_communication = ?, score_hunger = ?, total_score = ?,
           reviewer_notes = ?, fellow_code = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(nextStatus, collegeTier, scoreNetwork, scoreExecution, scoreCommunication, scoreHunger, totalScore, notes, fellowCode, id);

    const updated = db.prepare("SELECT * FROM applications WHERE id = ?").get(id) as unknown as ApplicationRecord;
    return NextResponse.json({ ok: true, application: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid request body.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const { id: rawId } = await context.params;
  const id = Number(rawId);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: "Invalid application ID." }, { status: 400 });
  }
  getDb().prepare("DELETE FROM applications WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
