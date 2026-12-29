"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, LogOut, Package, ShieldCheck, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { formatINR } from "@/lib/format";
import type { Order } from "@/types";

type AccountAuthMode = "login" | "register" | "forgot" | "reset";

export default function AccountPage() {
  const router = useRouter();
  const { user, loading, refreshUser, logout } = useAuth();
  const { showToast } = useToast();

  const [mode, setMode] = useState<AccountAuthMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [recoveryNotice, setRecoveryNotice] = useState("");

  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  useEffect(() => {
    if (!user) return;
    let active = true;
    Promise.resolve().then(async () => {
      if (active) setLoadingOrders(true);
      try {
        const res = await fetch("/api/orders", { cache: "no-store" });
        if (res.ok && active) {
          const data = (await res.json()) as { orders: Order[] };
          setOrders(data.orders);
        }
      } finally {
        if (active) setLoadingOrders(false);
      }
    });
    return () => {
      active = false;
    };
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setRecoveryNotice("");
    try {
      if (mode === "forgot") {
        const res = await fetch("/api/auth/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        const data = (await res.json()) as { message?: string; error?: string };
        if (!res.ok) {
          showToast(data.error || "Unable to send recovery request.", "error");
          return;
        }
        setRecoveryNotice(
          data.message || "Recovery instructions dispatched if account exists."
        );
        setMode("reset");
        return;
      }

      if (mode === "reset") {
        const res = await fetch("/api/auth/reset-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: resetToken, password }),
        });
        const data = (await res.json()) as { message?: string; error?: string };
        if (!res.ok) {
          showToast(data.error || "Invalid or expired token.", "error");
          return;
        }
        showToast(data.message || "Password reset successful.");
        setPassword("");
        setResetToken("");
        setMode("login");
        return;
      }

      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email, password }
          : { name, email, phone, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        error?: string;
        user?: { role: string };
      };

      if (!res.ok) {
        showToast(data.error || "Authentication failed.", "error");
        return;
      }

      await refreshUser();
      showToast(mode === "login" ? "Welcome back." : "Account created.");
      if (data.user?.role === "admin") {
        router.push("/admin");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-xs uppercase tracking-widest text-[#57524B]">
        Loading account...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 lg:py-24">
        <div className="border border-obsidian/15 bg-stone/30 p-8 space-y-6">
          <div>
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#57524B] font-semibold mb-2">
              XYZ Atelier Member Portal
            </p>
            <h1 className="font-display text-3xl font-bold uppercase tracking-tight">
              {mode === "login"
                ? "Sign In"
                : mode === "register"
                ? "Create Account"
                : mode === "forgot"
                ? "Reset Password"
                : "Set New Password"}
            </h1>
          </div>

          {(mode === "login" || mode === "register") && (
            <div className="grid grid-cols-2 border border-obsidian/20 text-[11px] uppercase tracking-[0.18em]">
              <button
                type="button"
                onClick={() => setMode("login")}
                className={`py-2.5 font-medium ${
                  mode === "login"
                    ? "bg-obsidian text-bone"
                    : "text-obsidian/75 hover:text-obsidian"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode("register")}
                className={`py-2.5 font-medium ${
                  mode === "register"
                    ? "bg-obsidian text-bone"
                    : "text-obsidian/75 hover:text-obsidian"
                }`}
              >
                Register
              </button>
            </div>
          )}

          {recoveryNotice && (
            <p className="text-xs text-espresso bg-canvas border border-obsidian/15 p-3">
              {recoveryNotice}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <>
                <div>
                  <label
                    htmlFor="acc-name"
                    className="block text-[11px] uppercase tracking-[0.16em] text-obsidian/80 mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="acc-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-canvas border border-obsidian/30 focus:border-obsidian px-3.5 py-2.5 text-xs outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="acc-phone"
                    className="block text-[11px] uppercase tracking-[0.16em] text-obsidian/80 mb-1.5"
                  >
                    Phone Number
                  </label>
                  <input
                    id="acc-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98200 11223"
                    className="w-full bg-canvas border border-obsidian/30 focus:border-obsidian px-3.5 py-2.5 text-xs outline-none placeholder:text-[#5C5750]"
                  />
                </div>
              </>
            )}

            {mode !== "reset" && (
              <div>
                <label
                  htmlFor="acc-email"
                  className="block text-[11px] uppercase tracking-[0.16em] text-obsidian/80 mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="acc-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-canvas border border-obsidian/30 focus:border-obsidian px-3.5 py-2.5 text-xs outline-none"
                />
              </div>
            )}

            {mode === "reset" && (
              <div>
                <label
                  htmlFor="acc-reset-token"
                  className="block text-[11px] uppercase tracking-[0.16em] text-obsidian/80 mb-1.5"
                >
                  Recovery Token
                </label>
                <input
                  id="acc-reset-token"
                  type="text"
                  required
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  className="w-full bg-canvas border border-obsidian/30 focus:border-obsidian px-3.5 py-2.5 text-xs outline-none"
                />
              </div>
            )}

            {mode !== "forgot" && (
              <div>
                <label
                  htmlFor="acc-password"
                  className="block text-[11px] uppercase tracking-[0.16em] text-obsidian/80 mb-1.5"
                >
                  {mode === "reset" ? "New Password" : "Password"}
                </label>
                <input
                  id="acc-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-canvas border border-obsidian/30 focus:border-obsidian px-3.5 py-2.5 text-xs outline-none"
                />
                {(mode === "register" || mode === "reset") && (
                  <p className="text-[11px] text-[#57524B] mt-1.5">
                    Minimum 10 characters with uppercase, lowercase, digit, and
                    special symbol.
                  </p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-obsidian text-bone text-[11px] uppercase tracking-[0.22em] font-semibold hover:bg-charcoal transition-colors disabled:opacity-50"
            >
              {submitting
                ? "Processing..."
                : mode === "login"
                ? "Sign In"
                : mode === "register"
                ? "Create Account"
                : mode === "forgot"
                ? "Send Recovery Link"
                : "Update Password"}
            </button>
          </form>

          <div className="pt-3 border-t border-obsidian/10 flex items-center justify-between text-[11px]">
            {mode === "login" ? (
              <button
                type="button"
                onClick={() => setMode("forgot")}
                className="underline text-obsidian/80 hover:text-obsidian"
              >
                Forgot password?
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setMode("login")}
                className="underline text-obsidian/80 hover:text-obsidian"
              >
                Back to Sign In
              </button>
            )}
            {mode === "forgot" && (
              <button
                type="button"
                onClick={() => setMode("reset")}
                className="underline text-obsidian/80 hover:text-obsidian"
              >
                Have a token?
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-16 space-y-10">
      <div className="pb-6 border-b border-obsidian/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-obsidian text-bone flex items-center justify-center">
            <User className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="text-[10px] uppercase tracking-[0.24em] text-[#57524B]">
                {user.role === "admin"
                  ? "Studio Administrator"
                  : "Member Account"}
              </p>
              {user.emailVerified && (
                <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-espresso font-medium">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Verified</span>
                </span>
              )}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold uppercase">
              {user.name}
            </h1>
            <p className="text-xs text-[#57524B]">{user.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {user.role === "admin" && (
            <Link
              href="/admin"
              className="px-5 py-2.5 bg-obsidian text-bone text-[11px] uppercase tracking-[0.2em] font-medium inline-flex items-center gap-2"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Open Admin Studio</span>
            </Link>
          )}
          <button
            type="button"
            onClick={async () => {
              await logout();
              showToast("Signed out.");
            }}
            className="px-4 py-2.5 border border-obsidian/30 text-[11px] uppercase tracking-[0.18em] inline-flex items-center gap-2 hover:border-obsidian"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Order History */}
      <section className="space-y-4">
        <h2 className="text-xs uppercase tracking-[0.24em] font-semibold">
          Order History ({orders.length})
        </h2>

        {loadingOrders ? (
          <p className="text-xs text-[#57524B]">Loading orders...</p>
        ) : orders.length === 0 ? (
          <div className="border border-obsidian/15 bg-stone/30 p-10 text-center space-y-4">
            <Package className="w-7 h-7 mx-auto text-[#57524B]" />
            <p className="text-xs text-obsidian/75">
              You have not placed any orders yet.
            </p>
            <Link
              href="/shop"
              className="inline-block px-6 py-3 bg-obsidian text-bone text-[11px] uppercase tracking-[0.2em]"
            >
              Browse Drop 04
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="border border-obsidian/15 bg-canvas p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold tracking-wider">
                      {order.orderNumber}
                    </span>
                    <span className="px-2 py-0.5 bg-stone text-[10px] uppercase tracking-wider font-medium">
                      {order.orderStatus}
                    </span>
                    <span className="px-2 py-0.5 border border-obsidian/20 text-[10px] uppercase tracking-wider">
                      {order.paymentStatus}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#57524B]">
                    {new Date(order.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}{" "}
                    • {order.items.length}{" "}
                    {order.items.length === 1 ? "item" : "items"} • Ship to{" "}
                    {order.city}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-sm font-semibold tabular-nums">
                    {formatINR(order.totalAmount)}
                  </span>
                  <Link
                    href={`/order-confirmation/${order.orderNumber}`}
                    className="px-4 py-2 border border-obsidian/30 text-[11px] uppercase tracking-[0.18em] hover:bg-obsidian hover:text-bone transition-colors"
                  >
                    Receipt
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
