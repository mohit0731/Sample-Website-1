"use client";

import React, { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { useToast } from "@/context/ToastContext";

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const { showToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        showToast(data.error || "Please enter a valid email.", "error");
      } else {
        setStatusMessage(
          data.message || "Subscribed. Use code XYZ10 for 10% off."
        );
        showToast("Welcome to the XYZ Private Dispatch.");
        setEmail("");
      }
    } catch {
      showToast("Network error. Please try again.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="border-t border-obsidian/10 bg-stone/45">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-[10px] uppercase tracking-[0.28em] text-espresso font-semibold">
              Private Dispatch — Early Access
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight uppercase leading-[1.02]">
              Receive Drop Alerts &amp; Archive Releases.
            </h2>
            <p className="text-xs sm:text-sm text-obsidian/80 max-w-md leading-relaxed">
              Join the XYZ Studio list for 24-hour early access to numbered drops,
              private lookbooks, and a complimentary 10% welcome privilege.
            </p>
          </div>

          <div className="lg:col-span-6">
            <form
              onSubmit={handleSubmit}
              className="flex flex-col sm:flex-row gap-3"
            >
              <label htmlFor="newsletter-email" className="sr-only">
                Email address for newsletter
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 bg-canvas border border-obsidian/30 focus:border-obsidian px-4 py-3.5 text-xs sm:text-sm outline-none placeholder:text-[#5C5750]"
              />
              <button
                type="submit"
                disabled={submitting}
                className="px-8 py-3.5 bg-obsidian text-bone text-[11px] uppercase tracking-[0.22em] font-medium hover:bg-charcoal transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <span>{submitting ? "Subscribing..." : "Subscribe"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>

            {statusMessage ? (
              <p className="mt-3 text-xs text-espresso font-medium flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>{statusMessage}</span>
              </p>
            ) : (
              <p className="mt-3 text-[11px] text-[#57524B]">
                Unsubscribe anytime. Zero noise — only drop dispatches.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
