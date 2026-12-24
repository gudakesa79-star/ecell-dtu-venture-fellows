import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import type { MouRequestRecord } from "@/lib/types";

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
    return NextResponse.json({ error: "Invalid MoU ID." }, { status: 400 });
  }

  const db = getDb();
  const existing = db.prepare("SELECT * FROM mou_requests WHERE id = ?").get(id) as unknown as MouRequestRecord | undefined;
  if (!existing) {
    return NextResponse.json({ error: "MoU request not found." }, { status: 404 });
  }

  try {
    const b = (await req.json()) as Record<string, unknown>;
    const valid = new Set(["new", "contacted", "signed", "archived"]);
    const nextStatus = typeof b.status === "string" && valid.has(b.status) ? b.status : existing.status;
    const notes = b.notes !== undefined ? String(b.notes).trim() : existing.notes;
    db.prepare("UPDATE mou_requests SET status = ?, notes = ? WHERE id = ?").run(nextStatus, notes, id);
    const updated = db.prepare("SELECT * FROM mou_requests WHERE id = ?").get(id) as unknown as MouRequestRecord;
    return NextResponse.json({ ok: true, request: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid request body.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
