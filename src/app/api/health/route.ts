import { NextResponse } from "next/server";
import { checkDatabaseHealthAsync } from "@/lib/repo";

export async function GET() {
  try {
    await checkDatabaseHealthAsync();
    return NextResponse.json({ status: "ok" });
  } catch {
    return NextResponse.json(
      { status: "unavailable" },
      { status: 503 }
    );
  }
}
