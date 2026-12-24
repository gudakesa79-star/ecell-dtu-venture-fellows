import { NextResponse } from "next/server";
import { getPublicStats } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json(getPublicStats());
}
