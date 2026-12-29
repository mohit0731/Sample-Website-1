"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { FREE_SHIPPING_THRESHOLD, formatINR } from "@/lib/format";
import { useDialogA11y } from "@/lib/use-dialog-a11y";

export function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    removeItem,
    updateQuantity,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    subtotal,
    discountAmount,
    shippingAmount,
    total,
  } = useCart();

  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");
  const [applying, setApplying] = useState(false);

  const drawerRef = useRef<HTMLElement>(null);
  useDialogA11y(isOpen, drawerRef, closeCart);

  const amountToFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - Math.max(0, subtotal - discountAmount)
  );
  const progressPct = Math.min(
    100,
    Math.round(
      (Math.max(0, subtotal - discountAmount) / FREE_SHIPPING_THRESHOLD) * 100
    )
  );

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError("");
    if (!couponInput.trim()) return;
    setApplying(true);
    const res = await applyCoupon(couponInput);
    setApplying(false);
    if (!res.ok) {
      setCouponError(res.error || "Invalid coupon code.");
    } else {
      setCouponInput("");
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] bg-obsidian/50 backdrop-blur-sm flex justify-end"
          onClick={closeCart}
        >
          <motion.aside
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
            tabIndex={-1}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.3 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full bg-canvas border-l border-obsidian/15 flex flex-col justify-between shadow-2xl"
          >
            {/* Header */}
            <div>
              <div className="px-6 py-5 border-b border-obsidian/10 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <ShoppingBag className="w-4 h-4 stroke-[1.6]" />
                  <h2 className="text-xs uppercase tracking-[0.22em] font-semibold">
                    Your Bag ({items.reduce((s, i) => s + i.quantity, 0)})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeCart}
                  aria-label="Close shopping bag"
                  className="p-1.5 text-obsidian/75 hover:text-obsidian transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Free Shipping Progress */}
              {items.length > 0 && (
                <div className="px-6 py-3.5 bg-stone/60 border-b border-obsidian/10">
                  <div className="flex items-center gap-2 text-[11px] tracking-wide text-obsidian/85 mb-2">
                    <Truck className="w-3.5 h-3.5 shrink-0" />
                    {amountToFreeShipping > 0 ? (
                      <span>
                        Add{" "}
                        <strong className="font-semibold text-obsidian">
                          {formatINR(amountToFreeShipping)}
                        </strong>{" "}
                        more for complimentary express shipping
                      </span>
                    ) : (
                      <span className="font-medium text-obsidian">
                        Complimentary Express Shipping Unlocked
                      </span>
                    )}
                  </div>
                  <div className="w-full h-1 bg-obsidian/10 overflow-hidden">
                    <div
                      className="h-full bg-obsidian transition-all duration-500"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Cart Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 border border-obsidian/15 bg-stone/40 flex items-center justify-center mb-5">
                    <ShoppingBag className="w-6 h-6 stroke-[1.4] text-[#57524B]" />
                  </div>
                  <h3 className="font-display text-lg font-bold tracking-wide uppercase mb-2">
                    Your Bag Is Empty
                  </h3>
                  <p className="text-xs text-[#57524B] max-w-[260px] leading-relaxed mb-7">
                    Explore our heavyweight oversized tees, studio hoodies, and
                    architectural bottomwear engineered in small drops.
                  </p>
                  <Link
                    href="/shop"
                    onClick={closeCart}
                    className="px-7 py-3.5 bg-obsidian text-bone text-[11px] uppercase tracking-[0.22em] font-medium hover:bg-charcoal transition-colors"
                  >
                    Explore Collection
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-obsidian/10">
                  {items.map((item) => (
                    <li key={item.key} className="py-5 first:pt-1 flex gap-4">
                      <Link
                        href={`/product/${item.slug}`}
                        onClick={closeCart}
                        className="relative w-20 h-24 bg-stone/50 shrink-0 overflow-hidden border border-obsidian/10"
                      >
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </Link>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={`/product/${item.slug}`}
                              onClick={closeCart}
                              className="text-xs font-medium text-obsidian leading-snug hover:underline line-clamp-2"
                            >
                              {item.name}
                            </Link>
                            <button
                              type="button"
                              onClick={() => removeItem(item.key)}
                              aria-label={`Remove ${item.name}`}
                              className="text-[#57524B] hover:text-obsidian transition-colors p-0.5 shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="mt-1.5 flex items-center gap-2 text-[11px] text-[#57524B]">
                            <span
                              className="w-2.5 h-2.5 border border-obsidian/20 inline-block"
                              style={{ backgroundColor: item.colorHex }}
                            />
                            <span>{item.color}</span>
                            <span>/</span>
                            <span className="font-medium text-obsidian">
                              Size {item.size}
                            </span>
                          </div>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center border border-obsidian/25">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.key, item.quantity - 1)
                              }
                              aria-label="Decrease quantity"
                              className="w-7 h-7 flex items-center justify-center text-obsidian/80 hover:text-obsidian hover:bg-stone/50"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-8 text-center text-xs font-medium tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.key, item.quantity + 1)
                              }
                              aria-label="Increase quantity"
                              className="w-7 h-7 flex items-center justify-center text-obsidian/80 hover:text-obsidian hover:bg-stone/50"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <div className="text-xs font-semibold tabular-nums">
                            {formatINR(item.unitPrice * item.quantity)}
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer Totals + Coupon */}
            {items.length > 0 && (
              <div className="border-t border-obsidian/15 p-6 bg-canvas space-y-4">
                {appliedCoupon ? (
                  <div className="flex items-center justify-between bg-stone/70 border border-obsidian/15 px-3 py-2 text-xs">
                    <span className="flex items-center gap-2 font-medium">
                      <Tag className="w-3.5 h-3.5" />
                      <span>
                        {appliedCoupon.code} (-{formatINR(discountAmount)})
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="text-[11px] uppercase tracking-wider text-obsidian/80 hover:text-obsidian underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div>
                    <form onSubmit={handleApplyCoupon} className="flex gap-2">
                      <label htmlFor="drawer-coupon" className="sr-only">
                        Promo code
                      </label>
                      <input
                        id="drawer-coupon"
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="Promo code (e.g. XYZ10)"
                        className="flex-1 bg-transparent border border-obsidian/30 focus:border-obsidian px-3 py-2 text-xs outline-none uppercase placeholder:normal-case placeholder:text-[#5C5750]"
                      />
                      <button
                        type="submit"
                        disabled={applying}
                        className="px-4 py-2 border border-obsidian text-[11px] uppercase tracking-[0.18em] font-medium hover:bg-obsidian hover:text-bone transition-colors disabled:opacity-50"
                      >
                        {applying ? "..." : "Apply"}
                      </button>
                    </form>
                    {couponError && (
                      <p className="text-[11px] text-red-700 mt-1.5">{couponError}</p>
                    )}
                  </div>
                )}

                <div className="space-y-1.5 text-xs">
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
                  <div className="flex justify-between text-sm font-semibold pt-2 border-t border-obsidian/10">
                    <span className="uppercase tracking-[0.16em]">Total</span>
                    <span className="tabular-nums">{formatINR(total)}</span>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="w-full py-3.5 bg-obsidian text-bone text-[11px] uppercase tracking-[0.22em] font-medium hover:bg-charcoal transition-colors flex items-center justify-center gap-2"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
