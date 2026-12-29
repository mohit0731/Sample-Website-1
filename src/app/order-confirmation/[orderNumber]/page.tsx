import React from "react";
import Link from "next/link";
import Image from "next/image";
import { CheckCircle2, Lock, Package, ArrowRight } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getOrderAccessTokenFromCookie } from "@/lib/order-access";
import { canAccessOrderAsync } from "@/lib/repo";
import { formatINR } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function OrderConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { orderNumber } = await params;
  const sp = await searchParams;
  const queryToken = typeof sp.token === "string" ? sp.token : null;

  const user = await getCurrentUser();
  const cookieToken = await getOrderAccessTokenFromCookie(orderNumber);

  const access = await canAccessOrderAsync({
    orderIdOrNumber: orderNumber,
    user,
    accessToken: queryToken || cookieToken,
  });

  if (!access.allowed || !access.order) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-24 text-center space-y-5">
        <div className="w-12 h-12 mx-auto border border-obsidian/20 bg-stone/40 flex items-center justify-center">
          <Lock className="w-5 h-5 text-obsidian" />
        </div>
        <p className="text-[10px] uppercase tracking-[0.26em] text-espresso font-semibold">
          Protected Order Record
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight">
          Order Access Verification Required
        </h1>
        <p className="text-xs sm:text-sm text-[#57524B] leading-relaxed">
          To protect customer privacy, order receipts are only visible to the
          signed-in owner or the browser session that placed the order.
        </p>
        <div className="pt-2 flex justify-center gap-3">
          <Link
            href="/account"
            className="px-6 py-3 bg-obsidian text-bone text-[11px] uppercase tracking-[0.2em] font-medium"
          >
            Sign In To View Orders
          </Link>
          <Link
            href="/shop"
            className="px-6 py-3 border border-obsidian/30 text-obsidian text-[11px] uppercase tracking-[0.2em] font-medium"
          >
            Return To Shop
          </Link>
        </div>
      </div>
    );
  }

  const order = access.order;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 lg:py-24">
      <div className="border border-obsidian/15 bg-stone/30 p-8 sm:p-12 space-y-8">
        <div className="flex items-start justify-between gap-4 pb-6 border-b border-obsidian/10">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.24em] text-espresso font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {order.paymentStatus === "paid"
                  ? "Payment Verified"
                  : order.paymentMethod === "cod"
                  ? "Order Confirmed"
                  : "Order Logged"}
              </span>
            </span>
            <h1 className="font-display text-2xl sm:text-4xl font-bold uppercase tracking-tight">
              Thank You, {order.customerName.split(" ")[0]}.
            </h1>
            <p className="text-xs sm:text-sm text-obsidian/80">
              Order reference{" "}
              <strong className="font-semibold text-obsidian">
                {order.orderNumber}
              </strong>{" "}
              has been logged with our Mumbai studio.
            </p>
          </div>
          <Package className="w-8 h-8 stroke-[1.4] text-obsidian/70 shrink-0 hidden sm:block" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
          <div className="space-y-1.5">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#57524B] font-semibold">
              Shipping Destination
            </p>
            <p className="font-medium text-obsidian">{order.customerName}</p>
            <p className="text-obsidian/80">{order.shippingAddress}</p>
            <p className="text-obsidian/80">
              {order.city}, {order.state} — {order.pinCode}
            </p>
            <p className="text-obsidian/80">{order.customerPhone}</p>
          </div>

          <div className="space-y-1.5">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#57524B] font-semibold">
              Payment &amp; Fulfillment
            </p>
            <p>
              Method:{" "}
              <span className="uppercase font-medium">{order.paymentMethod}</span>
            </p>
            <p>
              Payment Status:{" "}
              <span className="uppercase font-semibold text-espresso">
                {order.paymentStatus}
              </span>
            </p>
            <p>
              Order Status:{" "}
              <span className="uppercase font-semibold">{order.orderStatus}</span>
            </p>
            {order.razorpayPaymentId && (
              <p className="text-[11px] text-[#57524B]">
                Txn: {order.razorpayPaymentId}
              </p>
            )}
          </div>
        </div>

        <div className="border-t border-obsidian/10 pt-6">
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#57524B] font-semibold mb-4">
            Garments Ordered
          </p>
          <ul className="divide-y divide-obsidian/10">
            {order.items.map((item, idx) => (
              <li key={idx} className="py-3.5 flex items-center gap-4">
                <div className="relative w-14 h-20 bg-stone/60 border border-obsidian/10 shrink-0 overflow-hidden">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium">{item.name}</p>
                  <p className="text-[11px] text-[#57524B] mt-0.5">
                    {item.color} / Size {item.size} × {item.quantity}
                  </p>
                </div>
                <div className="text-xs font-semibold tabular-nums">
                  {formatINR(item.unitPrice * item.quantity)}
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="border-t border-obsidian/10 pt-5 space-y-2 text-xs">
          <div className="flex justify-between text-obsidian/80">
            <span>Subtotal</span>
            <span className="tabular-nums">{formatINR(order.subtotal)}</span>
          </div>
          {order.discountAmount > 0 && (
            <div className="flex justify-between text-espresso">
              <span>Discount ({order.couponCode})</span>
              <span className="tabular-nums">
                -{formatINR(order.discountAmount)}
              </span>
            </div>
          )}
          <div className="flex justify-between text-obsidian/80">
            <span>Shipping</span>
            <span className="tabular-nums">
              {order.shippingAmount === 0
                ? "Complimentary"
                : formatINR(order.shippingAmount)}
            </span>
          </div>
          <div className="flex justify-between text-base font-bold pt-2 border-t border-obsidian/10">
            <span>Total</span>
            <span className="tabular-nums">{formatINR(order.totalAmount)}</span>
          </div>
        </div>

        <div className="pt-4 flex flex-wrap gap-3">
          <Link
            href="/shop"
            className="px-7 py-3.5 bg-obsidian text-bone text-[11px] uppercase tracking-[0.22em] font-medium inline-flex items-center gap-2"
          >
            <span>Continue Exploring</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/account"
            className="px-7 py-3.5 border border-obsidian/30 text-obsidian text-[11px] uppercase tracking-[0.22em] font-medium hover:border-obsidian"
          >
            View My Orders
          </Link>
        </div>
      </div>
    </div>
  );
}
