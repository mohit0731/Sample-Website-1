import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getSalesStatsAsync } from "@/lib/repo";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
  }
  const stats = await getSalesStatsAsync();
  return NextResponse.json({ stats });
}
