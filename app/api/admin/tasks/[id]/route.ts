import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { awardPoints, getDb } from "@/lib/db";
import type { TaskSubmissionRecord } from "@/lib/types";

export const runtime = "nodejs";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const { id: rawId } = await context.params;
  const id = Number(rawId);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: "Invalid task ID." }, { status: 400 });
  }

  const db = getDb();
  const task = db.prepare("SELECT * FROM task_submissions WHERE id = ?").get(id) as unknown as TaskSubmissionRecord | undefined;
  if (!task) {
    return NextResponse.json({ error: "Task submission not found." }, { status: 404 });
  }
  if (task.status !== "pending") {
    return NextResponse.json({ error: `This task has already been ${task.status}.` }, { status: 409 });
  }

  try {
    const b = (await req.json()) as Record<string, unknown>;
    const decision = b.decision === "approved" ? "approved" : b.decision === "rejected" ? "rejected" : null;
    if (!decision) {
      return NextResponse.json({ error: "Decision must be 'approved' or 'rejected'." }, { status: 400 });
    }
    const reviewerNote = String(b.reviewerNote ?? "").trim().slice(0, 300);

    let pointsAwarded = 0;
    if (decision === "approved") {
      const result = awardPoints(task.fellow_id, {
        activityType: task.activity_type,
        quantity: task.quantity,
        eventTag: task.event_tag,
        proofNote: task.proof_note || `Task ${task.ref_id}`,
        awardedMonth: task.awarded_month
      });
      if (!result.ok) {
        return NextResponse.json({ error: result.error }, { status: result.status });
      }
      pointsAwarded = result.pointsAwarded;
    }

    db.prepare(
      `UPDATE task_submissions
       SET status = ?, points_awarded = ?, reviewer_note = ?, reviewed_at = datetime('now')
       WHERE id = ?`
    ).run(decision, pointsAwarded, reviewerNote, id);

    const updated = db.prepare("SELECT * FROM task_submissions WHERE id = ?").get(id) as unknown as TaskSubmissionRecord;
    return NextResponse.json({ ok: true, task: updated, pointsAwarded });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid request body.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
