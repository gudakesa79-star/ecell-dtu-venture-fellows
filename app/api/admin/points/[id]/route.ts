import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";

export const runtime = "nodejs";

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const { id: rawId } = await context.params;
  const eventId = Number(rawId);
  if (!Number.isInteger(eventId)) {
    return NextResponse.json({ error: "Invalid event ID." }, { status: 400 });
  }
  getDb().prepare("DELETE FROM point_events WHERE id = ?").run(eventId);
  return NextResponse.json({ ok: true });
}
