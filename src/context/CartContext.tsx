"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { calculateShipping } from "@/lib/format";
import type { CartItem, Product, SizeCode } from "@/types";
import { useAuth } from "./AuthContext";
import { useToast } from "./ToastContext";

interface AppliedCoupon {
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  maxDiscountAmount?: number | null;
  discountAmount: number;
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (
    product: Product,
    size: SizeCode,
    colorName?: string,
    quantity?: number,
    openDrawer?: boolean
  ) => void;
  removeItem: (key: string) => void;
  updateQuantity: (key: string, quantity: number) => void;
  clearCart: () => void;
  appliedCoupon: AppliedCoupon | null;
  applyCoupon: (code: string) => Promise<{ ok: boolean; error?: string }>;
  removeCoupon: () => void;
  itemCount: number;
  subtotal: number;
  discountAmount: number;
  shippingAmount: number;
  total: number;
}

const CartContext = createContext<CartContextValue | null>(null);

const CART_STORAGE_KEY = "xyz_menswear_cart_v1";
const COUPON_STORAGE_KEY = "xyz_menswear_coupon_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const { showToast } = useToast();
  const { user } = useAuth();

  const userEmail = user?.email;

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      try {
        const savedCart = localStorage.getItem(CART_STORAGE_KEY);
        if (savedCart) {
          const parsed = JSON.parse(savedCart) as CartItem[];
          setItems(
            parsed.map((item) => ({
              ...item,
              image:
                item.image.startsWith("/images/") && item.image.endsWith(".jpg")
                  ? item.image.replace(/\.jpg$/, ".webp")
                  : item.image,
            }))
          );
        }
        const savedCoupon = localStorage.getItem(COUPON_STORAGE_KEY);
        if (savedCoupon) {
          setAppliedCoupon(JSON.parse(savedCoupon) as AppliedCoupon);
        }
      } catch {
        // Ignore malformed storage
      } finally {
        setHydrated(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    if (appliedCoupon) {
      localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify(appliedCoupon));
    } else {
      localStorage.removeItem(COUPON_STORAGE_KEY);
    }
  }, [appliedCoupon, hydrated]);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [items]
  );

  const discountAmount = useMemo(() => {
    if (!appliedCoupon || subtotal <= 0) return 0;
    let raw =
      appliedCoupon.discountType === "percentage"
        ? Math.round((subtotal * appliedCoupon.discountValue) / 100)
        : appliedCoupon.discountValue;
    if (
      appliedCoupon.maxDiscountAmount &&
      appliedCoupon.maxDiscountAmount > 0
    ) {
      raw = Math.min(raw, appliedCoupon.maxDiscountAmount);
    }
    return Math.min(raw, subtotal);
  }, [appliedCoupon, subtotal]);

  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const shippingAmount = useMemo(
    () => calculateShipping(discountedSubtotal),
    [discountedSubtotal]
  );
  const total = discountedSubtotal + shippingAmount;
  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback(
    (
      product: Product,
      size: SizeCode,
      colorName?: string,
      quantity = 1,
      openDrawer = true
    ) => {
      const selectedColor =
        product.colors.find((c) => c.name === colorName) || product.colors[0];
      const color = selectedColor?.name || "Obsidian Black";
      const colorHex = selectedColor?.hex || "#0B0B0B";
      const variantKey = `${color}-${size}`;
      const maxStock =
        typeof product.stockByVariant[variantKey] === "number"
          ? product.stockByVariant[variantKey]
          : 0;

      if (maxStock <= 0) {
        showToast(`${product.name} (${size}) is currently out of stock.`, "error");
        return;
      }

      const key = `${product.id}__${size}__${color}`;
      const img =
        selectedColor?.image || product.images[0] || "/images/tee-black.webp";

      setItems((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          const nextQty = Math.min(maxStock, existing.quantity + quantity);
          return prev.map((i) =>
            i.key === key ? { ...i, quantity: nextQty, maxStock } : i
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            slug: product.slug,
            name: product.name,
            image: img,
            size,
            color,
            colorHex,
            unitPrice: product.price,
            compareAtPrice: product.compareAtPrice,
            quantity: Math.min(maxStock, Math.max(1, quantity)),
            maxStock,
          },
        ];
      });

      showToast(`Added ${product.name} (${size}) to bag.`);
      if (openDrawer) setIsOpen(true);
    },
    [showToast]
  );

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const updateQuantity = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.key !== key));
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.key === key
          ? {
              ...i,
              quantity: Math.min(
                Math.max(1, quantity),
                Math.max(1, i.maxStock)
              ),
            }
          : i
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setAppliedCoupon(null);
  }, []);

  const applyCoupon = useCallback(
    async (code: string) => {
      try {
        const res = await fetch("/api/coupons/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            code,
            subtotal,
            items: items.map((i) => ({
              productId: i.productId,
              quantity: i.quantity,
            })),
            ...(userEmail ? { customerEmail: userEmail } : {}),
          }),
        });
        const data = (await res.json()) as {
          valid: boolean;
          code?: string;
          discountType?: "percentage" | "fixed";
          discountValue?: number;
          maxDiscountAmount?: number | null;
          discountAmount?: number;
          error?: string;
        };

        if (!res.ok || !data.valid || !data.code || !data.discountType) {
          return { ok: false, error: data.error || "Invalid coupon." };
        }

        setAppliedCoupon({
          code: data.code,
          discountType: data.discountType,
          discountValue: data.discountValue || 0,
          maxDiscountAmount: data.maxDiscountAmount ?? null,
          discountAmount: data.discountAmount || 0,
        });
        showToast(`Coupon ${data.code} applied.`);
        return { ok: true };
      } catch {
        return { ok: false, error: "Could not verify coupon." };
      }
    },
    [subtotal, items, userEmail, showToast]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
    showToast("Coupon removed.", "info");
  }, [showToast]);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        openCart,
        closeCart,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        itemCount,
        subtotal,
        discountAmount,
        shippingAmount,
        total,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
