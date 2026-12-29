import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getOrderAccessTokenFromCookie } from "@/lib/order-access";
import {
  fetchAndVerifyRazorpayPayment,
  isRazorpayConfigured,
  verifyRazorpaySignature,
} from "@/lib/razorpay";
import { canAccessOrderAsync, commitOrderPaymentAsync } from "@/lib/repo";
import { verifyPaymentSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  try {
    if (!isRazorpayConfigured()) {
      return NextResponse.json(
        { error: "Razorpay gateway is not configured." },
        { status: 503 }
      );
    }

    const raw = await req.json();
    const parsed = verifyPaymentSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Invalid payment verification payload.",
        },
        { status: 400 }
      );
    }

    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } =
      parsed.data;

    // Authorize caller against the internal order
    const user = await getCurrentUser();
    const accessToken =
      parsed.data.accessToken ||
      req.headers.get("x-order-token") ||
      (await getOrderAccessTokenFromCookie(orderId));

    const access = await canAccessOrderAsync({
      orderIdOrNumber: orderId,
      user,
      accessToken,
    });

    if (!access.allowed || !access.order) {
      return NextResponse.json(
        { error: "Unauthorized order verification request." },
        { status: user || accessToken ? 403 : 401 }
      );
    }

    const order = access.order;

    if (!order.razorpayOrderId || order.razorpayOrderId !== razorpayOrderId) {
      return NextResponse.json(
        { error: "Payment order ID does not match internal order." },
        { status: 400 }
      );
    }

    // 1. Official cryptographic HMAC-SHA256 signature verification
    const sigValid = verifyRazorpaySignature(
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature
    );
    if (!sigValid) {
      return NextResponse.json(
        { error: "Razorpay signature verification failed." },
        { status: 400 }
      );
    }

    // 2. Authoritative server-to-server Razorpay payment check (amount, currency, order_id, status)
    const rzpPayment = await fetchAndVerifyRazorpayPayment(razorpayPaymentId);
    const expectedPaise = Math.round(order.totalAmount * 100);

    if (rzpPayment.orderId !== order.razorpayOrderId) {
      return NextResponse.json(
        { error: "Razorpay payment belongs to a different order." },
        { status: 400 }
      );
    }

    if (rzpPayment.amount !== expectedPaise || rzpPayment.currency !== "INR") {
      return NextResponse.json(
        { error: "Razorpay payment amount or currency mismatch." },
        { status: 400 }
      );
    }

    if (
      rzpPayment.status !== "captured" &&
      rzpPayment.status !== "authorized"
    ) {
      return NextResponse.json(
        { error: `Payment is not settled (status: ${rzpPayment.status}).` },
        { status: 400 }
      );
    }

    // 3. Idempotent transactional payment commitment & stock deduction
    const result = await commitOrderPaymentAsync({
      orderId: order.id,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    });

    return NextResponse.json({
      verified: true,
      alreadyPaid: result.alreadyPaid,
      order: result.order,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Payment verification failed.",
      },
      { status: 400 }
    );
  }
}
