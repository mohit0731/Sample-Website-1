import { NextResponse } from "next/server";
import { listCategoriesAsync } from "@/lib/repo";

export async function GET() {
  try {
    const categories = await listCategoriesAsync();
    return NextResponse.json({ categories });
  } catch {
    return NextResponse.json(
      { error: "Failed to load categories." },
      { status: 500 }
    );
  }
}
