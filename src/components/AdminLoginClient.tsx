"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, ShieldCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";

export function AdminLoginClient() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as {
        user?: { role: string };
        error?: string;
      };
      if (!res.ok) {
        showToast(data.error || "Invalid credentials.", "error");
        return;
      }
      if (data.user?.role !== "admin") {
        showToast("This account does not have admin privileges.", "error");
        return;
      }
      await refreshUser();
      showToast("Signed in to XYZ Admin Studio.");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-20 lg:py-28">
      <div className="border border-obsidian/20 bg-stone/30 p-8 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-obsidian text-bone flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.24em] text-[#57524B] font-semibold">
              Protected Access
            </p>
            <h1 className="font-display text-2xl font-bold uppercase tracking-tight">
              XYZ Admin Studio
            </h1>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-login-email"
              className="block text-[11px] uppercase tracking-[0.16em] text-obsidian/80 mb-1.5"
            >
              Administrator Email
            </label>
            <input
              id="admin-login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@xyzstudio.in"
              className="w-full bg-canvas border border-obsidian/30 focus:border-obsidian px-3.5 py-2.5 text-xs outline-none placeholder:text-[#5C5750]"
            />
          </div>
          <div>
            <label
              htmlFor="admin-login-password"
              className="block text-[11px] uppercase tracking-[0.16em] text-obsidian/80 mb-1.5"
            >
              Password
            </label>
            <input
              id="admin-login-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-canvas border border-obsidian/30 focus:border-obsidian px-3.5 py-2.5 text-xs outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-obsidian text-bone text-[11px] uppercase tracking-[0.22em] font-semibold hover:bg-charcoal transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>{submitting ? "Verifying..." : "Enter Admin Studio"}</span>
          </button>
        </form>

        <p className="pt-3 border-t border-obsidian/10 text-[11px] text-[#57524B]">
          Authorized administrators only. All login attempts are rate-limited
          and logged.
        </p>
      </div>
    </div>
  );
}
