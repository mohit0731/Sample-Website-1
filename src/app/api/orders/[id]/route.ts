import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, requireAdmin } from "@/lib/auth";
import { getOrderAccessTokenFromCookie } from "@/lib/order-access";
import { canAccessOrderAsync, updateOrderStatusAsync } from "@/lib/repo";
import { orderPatchSchema } from "@/lib/validation";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const user = await getCurrentUser();
  const explicitToken =
    req.headers.get("x-order-token") ||
    req.nextUrl.searchParams.get("token") ||
    (await getOrderAccessTokenFromCookie(id));

  const check = await canAccessOrderAsync({
    orderIdOrNumber: id,
    user,
    accessToken: explicitToken,
  });

  if (!check.allowed || !check.order) {
    if (!user && !explicitToken) {
      return NextResponse.json(
        { error: "Authentication or valid order access token required." },
        { status: 401 }
      );
    }
    return NextResponse.json(
      { error: "Order not found or access denied." },
      { status: 403 }
    );
  }

  return NextResponse.json({ order: check.order });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: "Admin authentication required." },
      { status: 401 }
    );
  }

  try {
    const { id } = await context.params;
    const raw = await req.json();
    const parsed = orderPatchSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message || "Invalid order status update.",
        },
        { status: 400 }
      );
    }

    const updated = await updateOrderStatusAsync(
      id,
      parsed.data.orderStatus,
      parsed.data.paymentStatus
    );
    if (!updated) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    return NextResponse.json({ order: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update order." },
      { status: 400 }
    );
  }
}
