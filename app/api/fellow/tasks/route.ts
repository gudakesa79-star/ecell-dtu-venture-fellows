import { NextResponse } from "next/server";
import { POINT_RULE_MAP } from "@/content/site";
import { requireFellow } from "@/lib/auth";
import { generateRefId, getDb } from "@/lib/db";
import { isValidHttpUrl } from "@/lib/utils";
import type { TaskSubmissionRecord } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const auth = await requireFellow();
  if (!auth.ok) return auth.response;

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const activityType = String(body.activityType ?? "").trim();
    if (!POINT_RULE_MAP[activityType]) {
      return NextResponse.json({ error: "Please select a valid task / activity." }, { status: 400 });
    }

    const qty = Math.min(50, Math.max(1, Math.floor(Number(body.quantity) || 1)));
    const proofUrl = String(body.proofUrl ?? "").trim();
    if (!isValidHttpUrl(proofUrl)) {
      return NextResponse.json({ error: "Proof link must start with https:// or http://." }, { status: 400 });
    }
    const proofNote = String(body.proofNote ?? "").trim();
    if (!proofNote) {
      return NextResponse.json({ error: "Please add a short proof description." }, { status: 400 });
    }

    const eventTag = String(body.eventTag ?? "").trim().slice(0, 60);
    const rawMonth = String(body.awardedMonth ?? "");
    const month = /^\d{4}-\d{2}$/.test(rawMonth) ? rawMonth : new Date().toISOString().slice(0, 7);
    const refId = generateRefId("TSK");

    const db = getDb();
    const info = db
      .prepare(
        `INSERT INTO task_submissions (ref_id, fellow_id, activity_type, quantity, event_tag, proof_url, proof_note, awarded_month, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')`
      )
      .run(refId, auth.fellow.id, activityType, qty, eventTag, proofUrl, proofNote.slice(0, 500), month);

    const submission = db
      .prepare("SELECT * FROM task_submissions WHERE id = ?")
      .get(Number(info.lastInsertRowid)) as unknown as TaskSubmissionRecord;

    return NextResponse.json({ ok: true, submission }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid request body.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
