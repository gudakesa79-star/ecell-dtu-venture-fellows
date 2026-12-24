import { NextResponse } from "next/server";
import { getLeaderboardData } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json(getLeaderboardData());
}
