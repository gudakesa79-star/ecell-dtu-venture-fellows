import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { awardPoints } from "@/lib/db";

export const runtime = "nodejs";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const { id: rawId } = await context.params;
  const fellowId = Number(rawId);
  if (!Number.isInteger(fellowId)) {
    return NextResponse.json({ error: "Invalid fellow ID." }, { status: 400 });
  }

  try {
    const b = (await req.json()) as Record<string, unknown>;
    const result = awardPoints(fellowId, {
      activityType: String(b.activityType ?? ""),
      quantity: Number(b.quantity) || 1,
      eventTag: String(b.eventTag ?? ""),
      proofNote: String(b.proofNote ?? ""),
      awardedMonth: typeof b.awardedMonth === "string" ? b.awardedMonth : undefined
    });
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid request body.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
