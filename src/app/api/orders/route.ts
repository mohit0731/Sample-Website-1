import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getRazorpayConfig } from "@/lib/env";
import { buildUpdatedOrderAccessCookieConfig } from "@/lib/order-access";
import { checkRateLimitAsync, getClientIp } from "@/lib/rate-limit";
import { createRazorpayOrder, isRazorpayConfigured } from "@/lib/razorpay";
import {
  attachRazorpayOrderIdAsync,
  createOrderAsync,
  failOrCancelOrderAsync,
  getOrdersByUserAsync,
  listOrdersAsync,
} from "@/lib/repo";
import { createOrderSchema } from "@/lib/validation";
import type { OrderStatus } from "@/types";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  if (user.role === "admin") {
    const status = req.nextUrl.searchParams.get("status") as OrderStatus | null;
    const orders = await listOrdersAsync(status || undefined);
    return NextResponse.json({ orders });
  }

  const orders = await getOrdersByUserAsync(user);
  return NextResponse.json({ orders });
}

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const limit = await checkRateLimitAsync(`order:ip:${ip}`, 12, 10 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many checkout requests. Please wait a few minutes." },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfterSeconds) },
        }
      );
    }

    const user = await getCurrentUser();
    const raw = await req.json();
    const parsed = createOrderSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Please check your shipping and order details.",
        },
        { status: 400 }
      );
    }

    const body = parsed.data;

    // Fail closed BEFORE creating order/reserving inventory if Razorpay is selected while unconfigured
    if (body.paymentMethod !== "cod" && !isRazorpayConfigured()) {
      return NextResponse.json(
        {
          error:
            "Online payment gateway (Razorpay) is not configured on the server. Choose Cash on Delivery or configure Razorpay credentials.",
        },
        { status: 503 }
      );
    }

    const { order, accessToken } = await createOrderAsync({
      customerId: user?.id ?? null,
      customerName: body.customerName,
      customerEmail: body.customerEmail,
      customerPhone: body.customerPhone,
      shippingAddress: body.shippingAddress,
      city: body.city,
      state: body.state,
      pinCode: body.pinCode,
      paymentMethod: body.paymentMethod,
      couponCode: body.couponCode ?? null,
      notes: body.notes,
      items: body.items,
    });

    const cookieCfg = await buildUpdatedOrderAccessCookieConfig(
      order.id,
      order.orderNumber,
      accessToken
    );

    if (body.paymentMethod === "cod") {
      const res = NextResponse.json(
        { order, accessToken, razorpay: null },
        { status: 201 }
      );
      res.cookies.set(cookieCfg);
      return res;
    }

    try {
      const rzpOrder = await createRazorpayOrder(
        order.totalAmount,
        order.orderNumber
      );
      await attachRazorpayOrderIdAsync(order.id, rzpOrder.id);
      const rzpCfg = getRazorpayConfig();

      const res = NextResponse.json(
        {
          order: { ...order, razorpayOrderId: rzpOrder.id },
          accessToken,
          razorpay: {
            orderId: rzpOrder.id,
            amount: rzpOrder.amount,
            currency: rzpOrder.currency,
            mode: rzpOrder.mode,
            keyId: rzpCfg.keyId,
          },
        },
        { status: 201 }
      );
      res.cookies.set(cookieCfg);
      return res;
    } catch (rzpErr) {
      // Release inventory reservation immediately if Razorpay order init fails
      await failOrCancelOrderAsync(order.id, "cancelled", "failed");
      return NextResponse.json(
        {
          error:
            rzpErr instanceof Error
              ? rzpErr.message
              : "Could not initialize Razorpay order.",
        },
        { status: 502 }
      );
    }
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to place order." },
      { status: 400 }
    );
  }
}
