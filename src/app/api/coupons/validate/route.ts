import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { checkRateLimitAsync, getClientIp } from "@/lib/rate-limit";
import { getProductByIdAsync, validateCouponAsync } from "@/lib/repo";
import { validateCouponSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const limit = await checkRateLimitAsync(`coupon:ip:${ip}`, 25, 5 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { valid: false, error: "Too many promo checks. Please wait a moment." },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfterSeconds) },
        }
      );
    }

    const raw = await req.json();
    const parsed = validateCouponSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          valid: false,
          error: parsed.error.issues[0]?.message || "Invalid coupon request.",
        },
        { status: 400 }
      );
    }

    let computedSubtotal = 0;
    if (parsed.data.items && parsed.data.items.length > 0) {
      for (const item of parsed.data.items) {
        const prod = await getProductByIdAsync(item.productId, false);
        if (!prod) {
          return NextResponse.json(
            { valid: false, error: "Cart contains unavailable items." },
            { status: 400 }
          );
        }
        computedSubtotal += prod.price * item.quantity;
      }
    } else {
      computedSubtotal = Number(parsed.data.subtotal || 0);
    }

    const user = await getCurrentUser();
    const checkEmail = parsed.data.customerEmail || user?.email;

    const result = await validateCouponAsync(
      parsed.data.code,
      computedSubtotal,
      checkEmail
    );
    if (!result.valid || !result.coupon) {
      return NextResponse.json(
        { valid: false, error: result.error || "Invalid coupon." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      valid: true,
      code: result.coupon.code,
      discountType: result.coupon.discountType,
      discountValue: result.coupon.discountValue,
      maxDiscountAmount: result.coupon.maxDiscountAmount,
      discountAmount: result.discountAmount,
    });
  } catch {
    return NextResponse.json(
      { valid: false, error: "Could not validate coupon." },
      { status: 400 }
    );
  }
}
