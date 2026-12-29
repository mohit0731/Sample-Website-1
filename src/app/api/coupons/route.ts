import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createCouponAsync, listCouponsAsync } from "@/lib/repo";
import { createCouponSchema } from "@/lib/validation";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: "Admin authentication required." },
      { status: 401 }
    );
  }
  const coupons = await listCouponsAsync();
  return NextResponse.json({ coupons });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: "Admin authentication required." },
      { status: 401 }
    );
  }

  try {
    const raw = await req.json();
    const parsed = createCouponSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message || "Invalid coupon payload.",
        },
        { status: 400 }
      );
    }

    const coupon = await createCouponAsync(parsed.data);
    return NextResponse.json({ coupon }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create coupon." },
      { status: 400 }
    );
  }
}
