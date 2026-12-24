import { NextResponse } from "next/server";
import { generateRefId, getDb } from "@/lib/db";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const contactName = String(body.contactName ?? "").trim();
    const societyCollege = String(body.societyCollege ?? "").trim();
    const contactInfo = String(body.contactInfo ?? "").trim();

    if (!contactName || !societyCollege || !contactInfo) {
      return NextResponse.json({ error: "Please complete all fields." }, { status: 400 });
    }

    const refId = generateRefId("MOU");
    getDb()
      .prepare(
        "INSERT INTO mou_requests (ref_id, contact_name, society_college, contact_info, status) VALUES (?, ?, ?, ?, 'new')"
      )
      .run(refId, contactName, societyCollege, contactInfo);

    return NextResponse.json({ ok: true, refId }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid request body.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
