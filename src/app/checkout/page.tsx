"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CreditCard,
  Lock,
  ShieldCheck,
  Smartphone,
  Tag,
  Truck,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { INDIAN_STATES, formatINR } from "@/lib/format";
import type { Order, PaymentMethod } from "@/types";

interface RazorpayInstance {
  open: () => void;
  on: (event: string, cb: (res: unknown) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

export default function CheckoutPage() {
  const router = useRouter();
  const {
    items,
    subtotal,
    discountAmount,
    shippingAmount,
    total,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    clearCart,
  } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [nameInput, setNameInput] = useState<string | null>(null);
  const [emailInput, setEmailInput] = useState<string | null>(null);
  const [phoneInput, setPhoneInput] = useState<string | null>(null);
  const customerName = nameInput ?? user?.name ?? "";
  const customerEmail = emailInput ?? user?.email ?? "";
  const customerPhone = phoneInput ?? user?.phone ?? "";
  const [shippingAddress, setShippingAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("Maharashtra");
  const [pinCode, setPinCode] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("razorpay");

  const [couponCodeInput, setCouponCodeInput] = useState("");
  const [couponError, setCouponError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError("");
    if (!couponCodeInput.trim()) return;
    const res = await applyCoupon(couponCodeInput);
    if (!res.ok) {
      setCouponError(res.error || "Invalid coupon.");
    } else {
      setCouponCodeInput("");
    }
  };

  const releaseOrderOnCancel = async (orderId: string, accessToken: string) => {
    try {
      await fetch(`/api/orders/${orderId}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessToken }),
      });
    } catch {
      // Reservation also expires automatically after 15 minutes
    }
  };

  const openOfficialRazorpay = (
    order: Order,
    accessToken: string,
    rzp: { orderId: string; amount: number; keyId: string }
  ) => {
    const launchWidget = () => {
      if (!window.Razorpay) {
        showToast("Could not initialize Razorpay checkout.", "error");
        void releaseOrderOnCancel(order.id, accessToken);
        setSubmitting(false);
        return;
      }

      const instance = new window.Razorpay({
        key: rzp.keyId,
        amount: rzp.amount,
        currency: "INR",
        name: "XYZ ATELIER",
        description: `Order ${order.orderNumber}`,
        order_id: rzp.orderId,
        prefill: {
          name: order.customerName,
          email: order.customerEmail,
          contact: order.customerPhone,
        },
        theme: { color: "#0B0B0B" },
        modal: {
          ondismiss: () => {
            void releaseOrderOnCancel(order.id, accessToken);
            showToast("Payment cancelled. Stock reservation released.", "info");
            setSubmitting(false);
          },
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await fetch("/api/payments/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: order.id,
                accessToken,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }),
            });

            if (verifyRes.ok) {
              clearCart();
              showToast("Payment verified & order confirmed.");
              router.push(`/order-confirmation/${order.orderNumber}`);
            } else {
              const err = (await verifyRes.json()) as { error?: string };
              showToast(err.error || "Payment verification failed.", "error");
              setSubmitting(false);
            }
          } catch {
            showToast("Payment verification error. Please contact support.", "error");
            setSubmitting(false);
          }
        },
      });

      instance.on("payment.failed", () => {
        void releaseOrderOnCancel(order.id, accessToken);
        showToast("Payment failed. Your reservation has been released.", "error");
        setSubmitting(false);
      });

      instance.open();
    };

    if (window.Razorpay) {
      launchWidget();
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = launchWidget;
    script.onerror = () => {
      void releaseOrderOnCancel(order.id, accessToken);
      showToast("Failed to load Razorpay payment script.", "error");
      setSubmitting(false);
    };
    document.body.appendChild(script);
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!items.length) {
      showToast("Your bag is empty.", "error");
      return;
    }

    if (!/^\d{6}$/.test(pinCode.trim())) {
      showToast("Please enter a valid 6-digit Indian PIN code.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress,
          city,
          state,
          pinCode,
          notes,
          paymentMethod,
          couponCode: appliedCoupon?.code || null,
          items: items.map((i) => ({
            productId: i.productId,
            size: i.size,
            color: i.color,
            quantity: i.quantity,
          })),
        }),
      });

      const data = (await res.json()) as {
        order?: Order;
        accessToken?: string;
        razorpay?: {
          orderId: string;
          amount: number;
          currency: string;
          mode: "live" | "test";
          keyId: string;
        } | null;
        error?: string;
      };

      if (!res.ok || !data.order || !data.accessToken) {
        showToast(data.error || "Could not place order.", "error");
        setSubmitting(false);
        return;
      }

      if (paymentMethod === "cod" || !data.razorpay) {
        clearCart();
        showToast(`Order ${data.order.orderNumber} confirmed.`);
        router.push(`/order-confirmation/${data.order.orderNumber}`);
        return;
      }

      openOfficialRazorpay(data.order, data.accessToken, data.razorpay);
    } catch {
      showToast("Network error while placing order.", "error");
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center space-y-5">
        <h1 className="font-display text-3xl font-bold uppercase">
          Your Shopping Bag Is Empty
        </h1>
        <p className="text-xs sm:text-sm text-[#57524B]">
          Add garments from our latest drop before proceeding to checkout.
        </p>
        <Link
          href="/shop"
          className="inline-block px-8 py-3.5 bg-obsidian text-bone text-[11px] uppercase tracking-[0.22em] font-medium"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-16">
      <div className="mb-8 pb-6 border-b border-obsidian/10 flex items-center justify-between">
        <div>
          <Link
            href="/shop"
            className="text-[11px] uppercase tracking-[0.2em] text-[#57524B] hover:text-obsidian inline-flex items-center gap-1.5 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Continue Shopping</span>
          </Link>
          <h1 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight">
            Checkout
          </h1>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#57524B]">
          <Lock className="w-3.5 h-3.5" />
          <span>256-Bit Encrypted Razorpay Gateway</span>
        </div>
      </div>

      <form
        onSubmit={handleCheckoutSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14"
      >
        {/* Left: Shipping & Payment */}
        <div className="lg:col-span-7 space-y-10">
          {/* Contact Info */}
          <section className="space-y-4">
            <h2 className="text-xs uppercase tracking-[0.24em] font-semibold pb-2 border-b border-obsidian/10">
              1. Contact Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label
                  htmlFor="chk-name"
                  className="block text-[11px] uppercase tracking-[0.16em] text-obsidian/80 mb-1.5"
                >
                  Full Name *
                </label>
                <input
                  id="chk-name"
                  type="text"
                  required
                  autoComplete="name"
                  value={customerName}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Arjun Mehta"
                  className="w-full bg-transparent border border-obsidian/30 focus:border-obsidian px-3.5 py-3 text-xs sm:text-sm outline-none placeholder:text-[#5C5750]"
                />
              </div>
              <div>
                <label
                  htmlFor="chk-email"
                  className="block text-[11px] uppercase tracking-[0.16em] text-obsidian/80 mb-1.5"
                >
                  Email Address *
                </label>
                <input
                  id="chk-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={customerEmail}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="name@example.in"
                  className="w-full bg-transparent border border-obsidian/30 focus:border-obsidian px-3.5 py-3 text-xs sm:text-sm outline-none placeholder:text-[#5C5750]"
                />
              </div>
              <div>
                <label
                  htmlFor="chk-phone"
                  className="block text-[11px] uppercase tracking-[0.16em] text-obsidian/80 mb-1.5"
                >
                  Phone Number *
                </label>
                <input
                  id="chk-phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  value={customerPhone}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="+91 98200 11223"
                  className="w-full bg-transparent border border-obsidian/30 focus:border-obsidian px-3.5 py-3 text-xs sm:text-sm outline-none placeholder:text-[#5C5750]"
                />
              </div>
            </div>
          </section>

          {/* Shipping Address */}
          <section className="space-y-4">
            <h2 className="text-xs uppercase tracking-[0.24em] font-semibold pb-2 border-b border-obsidian/10">
              2. Shipping Destination (India)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label
                  htmlFor="chk-address"
                  className="block text-[11px] uppercase tracking-[0.16em] text-obsidian/80 mb-1.5"
                >
                  Street Address / Apartment *
                </label>
                <input
                  id="chk-address"
                  type="text"
                  required
                  autoComplete="street-address"
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="14B Pali Hill Road, Bandra West"
                  className="w-full bg-transparent border border-obsidian/30 focus:border-obsidian px-3.5 py-3 text-xs sm:text-sm outline-none placeholder:text-[#5C5750]"
                />
              </div>
              <div>
                <label
                  htmlFor="chk-city"
                  className="block text-[11px] uppercase tracking-[0.16em] text-obsidian/80 mb-1.5"
                >
                  City *
                </label>
                <input
                  id="chk-city"
                  type="text"
                  required
                  autoComplete="address-level2"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Mumbai"
                  className="w-full bg-transparent border border-obsidian/30 focus:border-obsidian px-3.5 py-3 text-xs sm:text-sm outline-none placeholder:text-[#5C5750]"
                />
              </div>
              <div>
                <label
                  htmlFor="chk-state"
                  className="block text-[11px] uppercase tracking-[0.16em] text-obsidian/80 mb-1.5"
                >
                  State *
                </label>
                <select
                  id="chk-state"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full bg-canvas border border-obsidian/30 focus:border-obsidian px-3.5 py-3 text-xs sm:text-sm outline-none"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="chk-pin"
                  className="block text-[11px] uppercase tracking-[0.16em] text-obsidian/80 mb-1.5"
                >
                  PIN Code *
                </label>
                <input
                  id="chk-pin"
                  type="text"
                  required
                  maxLength={6}
                  autoComplete="postal-code"
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="400050"
                  className="w-full bg-transparent border border-obsidian/30 focus:border-obsidian px-3.5 py-3 text-xs sm:text-sm outline-none tabular-nums placeholder:text-[#5C5750]"
                />
              </div>
              <div>
                <label
                  htmlFor="chk-notes"
                  className="block text-[11px] uppercase tracking-[0.16em] text-obsidian/80 mb-1.5"
                >
                  Delivery Instructions
                </label>
                <input
                  id="chk-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional gate code or note"
                  className="w-full bg-transparent border border-obsidian/30 focus:border-obsidian px-3.5 py-3 text-xs sm:text-sm outline-none placeholder:text-[#5C5750]"
                />
              </div>
            </div>
          </section>

          {/* Payment Method */}
          <section className="space-y-4">
            <h2 className="text-xs uppercase tracking-[0.24em] font-semibold pb-2 border-b border-obsidian/10">
              3. Payment Method
            </h2>
            <div className="space-y-3">
              {[
                {
                  id: "razorpay" as PaymentMethod,
                  title: "Razorpay Checkout (UPI, Cards, Netbanking)",
                  subtitle: "Cryptographically verified online checkout in INR",
                  icon: ShieldCheck,
                },
                {
                  id: "upi" as PaymentMethod,
                  title: "UPI Instant Pay (GPay / PhonePe / Paytm)",
                  subtitle: "Zero convenience fee via Razorpay UPI",
                  icon: Smartphone,
                },
                {
                  id: "card" as PaymentMethod,
                  title: "Credit / Debit Card",
                  subtitle: "Visa, Mastercard, RuPay, Amex",
                  icon: CreditCard,
                },
                {
                  id: "cod" as PaymentMethod,
                  title: "Cash on Delivery (COD)",
                  subtitle: "Pay by cash or UPI QR at your doorstep",
                  icon: Truck,
                },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = paymentMethod === opt.id;
                return (
                  <label
                    key={opt.id}
                    className={`flex items-start gap-3.5 p-4 border cursor-pointer transition-colors ${
                      active
                        ? "border-obsidian bg-stone/45"
                        : "border-obsidian/20 hover:border-obsidian/50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={active}
                      onChange={() => setPaymentMethod(opt.id)}
                      className="mt-1 accent-obsidian"
                    />
                    <Icon className="w-4 h-4 mt-0.5 shrink-0 text-obsidian" />
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-obsidian">
                        {opt.title}
                      </p>
                      <p className="text-[11px] text-[#57524B] mt-0.5">
                        {opt.subtitle}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5">
          <div className="border border-obsidian/15 bg-stone/35 p-6 sm:p-8 space-y-6 sticky top-24">
            <h2 className="text-xs uppercase tracking-[0.24em] font-semibold pb-3 border-b border-obsidian/10">
              Order Summary ({items.reduce((s, i) => s + i.quantity, 0)} Items)
            </h2>

            <ul className="divide-y divide-obsidian/10 max-h-72 overflow-y-auto pr-1">
              {items.map((item) => (
                <li key={item.key} className="py-3.5 flex gap-3.5">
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
                    <p className="text-xs font-medium line-clamp-1">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-[#57524B] mt-0.5">
                      {item.color} / Size {item.size} × {item.quantity}
                    </p>
                  </div>
                  <div className="text-xs font-semibold tabular-nums shrink-0">
                    {formatINR(item.unitPrice * item.quantity)}
                  </div>
                </li>
              ))}
            </ul>

            {/* Coupon Box */}
            <div className="pt-3 border-t border-obsidian/10">
              {appliedCoupon ? (
                <div className="flex items-center justify-between bg-canvas border border-obsidian/15 px-3 py-2.5 text-xs">
                  <span className="flex items-center gap-2 font-medium">
                    <Tag className="w-3.5 h-3.5" />
                    <span>
                      {appliedCoupon.code} (-{formatINR(discountAmount)})
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="text-[11px] underline text-obsidian/80 hover:text-obsidian"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div>
                  <div className="flex gap-2">
                    <label htmlFor="chk-coupon" className="sr-only">
                      Discount code
                    </label>
                    <input
                      id="chk-coupon"
                      type="text"
                      value={couponCodeInput}
                      onChange={(e) => setCouponCodeInput(e.target.value)}
                      placeholder="Promo code"
                      className="flex-1 bg-canvas border border-obsidian/25 px-3 py-2 text-xs outline-none uppercase placeholder:normal-case placeholder:text-[#5C5750]"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      className="px-4 py-2 border border-obsidian text-[11px] uppercase tracking-[0.18em] font-medium hover:bg-obsidian hover:text-bone transition-colors"
                    >
                      Apply
                    </button>
                  </div>
                  {couponError && (
                    <p className="text-[11px] text-red-700 mt-1.5">
                      {couponError}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Totals */}
            <div className="space-y-2 text-xs pt-2 border-t border-obsidian/10">
              <div className="flex justify-between text-obsidian/80">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatINR(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-espresso font-medium">
                  <span>Discount</span>
                  <span className="tabular-nums">
                    -{formatINR(discountAmount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-obsidian/80">
                <span>Shipping</span>
                <span className="tabular-nums">
                  {shippingAmount === 0
                    ? "Complimentary"
                    : formatINR(shippingAmount)}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold pt-3 border-t border-obsidian/15">
                <span className="uppercase tracking-[0.14em]">Total</span>
                <span className="tabular-nums">{formatINR(total)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 bg-obsidian text-bone text-[11px] uppercase tracking-[0.24em] font-semibold hover:bg-charcoal transition-colors disabled:opacity-50"
            >
              {submitting
                ? "Initializing Order..."
                : paymentMethod === "cod"
                ? `Place COD Order (${formatINR(total)})`
                : `Pay ${formatINR(total)} Securely`}
            </button>

            <p className="text-[10px] text-[#57524B] text-center leading-relaxed">
              By placing your order, you agree to XYZ Atelier&apos;s Terms &amp;
              Conditions and Return Policy.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
