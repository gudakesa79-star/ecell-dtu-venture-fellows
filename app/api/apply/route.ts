import { NextResponse } from "next/server";
import { generateRefId, getDb } from "@/lib/db";
import { countWords } from "@/lib/utils";

export const runtime = "nodejs";

const REQUIRED_FIELDS = [
  "fullName",
  "email",
  "phone",
  "college",
  "city",
  "degree",
  "linkedin",
  "footprint",
  "scenario1",
  "scenario2",
  "track",
  "examMonth"
] as const;

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    for (const key of REQUIRED_FIELDS) {
      if (!String(body[key] ?? "").trim()) {
        return NextResponse.json({ error: `Missing required field: ${key}` }, { status: 400 });
      }
    }

    const email = String(body.email).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (countWords(String(body.scenario1)) > 100) {
      return NextResponse.json({ error: "Scenario Q1 must be 100 words or fewer." }, { status: 400 });
    }
    if (countWords(String(body.scenario2)) > 80) {
      return NextResponse.json({ error: "Scenario Q2 must be 80 words or fewer." }, { status: 400 });
    }

    const db = getDb();
    const existing = db.prepare("SELECT ref_id FROM applications WHERE LOWER(email) = ?").get(email) as { ref_id: string } | undefined;
    if (existing) {
      return NextResponse.json(
        { error: `An application with ${email} already exists (Ref: ${existing.ref_id}).` },
        { status: 409 }
      );
    }

    const track = body.track === "Regional Cluster Lead" ? "Regional Cluster Lead" : "Campus Venture Fellow";
    const refId = generateRefId("EVF-APP");
    const collegeTier = body.collegeTier === "B" || body.collegeTier === "C" ? body.collegeTier : "A";
    const fullName = String(body.fullName).trim();
    const college = String(body.college).trim();

    const info = db
      .prepare(
        `INSERT INTO applications (
          ref_id, full_name, email, phone, college, college_tier, city, degree, linkedin,
          footprint, scenario1, scenario2, track, video_url, exam_month, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'submitted')`
      )
      .run(
        refId,
        fullName,
        email,
        String(body.phone).trim(),
        college,
        collegeTier,
        String(body.city).trim(),
        String(body.degree).trim(),
        String(body.linkedin).trim(),
        String(body.footprint).trim(),
        String(body.scenario1).trim(),
        String(body.scenario2).trim(),
        track,
        String(body.videoUrl ?? "").trim(),
        String(body.examMonth).trim()
      );

    return NextResponse.json(
      { ok: true, id: Number(info.lastInsertRowid), refId, fullName, college, track },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid request body.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
