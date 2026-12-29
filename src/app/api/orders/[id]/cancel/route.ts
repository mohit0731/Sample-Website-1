import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getOrderAccessTokenFromCookie } from "@/lib/order-access";
import { canAccessOrderAsync, failOrCancelOrderAsync } from "@/lib/repo";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const user = await getCurrentUser();
    const body = (await req.json().catch(() => ({}))) as {
      accessToken?: string;
      reason?: string;
    };

    const token =
      body.accessToken ||
      req.headers.get("x-order-token") ||
      (await getOrderAccessTokenFromCookie(id));

    const access = await canAccessOrderAsync({
      orderIdOrNumber: id,
      user,
      accessToken: token,
    });

    if (!access.allowed || !access.order) {
      return NextResponse.json(
        { error: "Unauthorized to cancel this order." },
        { status: user || token ? 403 : 401 }
      );
    }

    const updated = await failOrCancelOrderAsync(
      access.order.id,
      "cancelled",
      access.order.paymentStatus === "paid" ? "refunded" : "failed"
    );

    return NextResponse.json({ order: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not cancel order." },
      { status: 400 }
    );
  }
}
