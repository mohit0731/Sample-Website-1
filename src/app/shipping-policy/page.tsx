import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shipping Policy",
};

export default function ShippingPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 lg:py-24 space-y-8">
      <div className="space-y-3 border-b border-obsidian/10 pb-6">
        <p className="text-[10px] uppercase tracking-[0.28em] text-espresso font-semibold">
          Logistics &amp; Dispatch
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight">
          Shipping Policy
        </h1>
      </div>

      <div className="space-y-6 text-xs sm:text-sm text-obsidian/75 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-obsidian">
            Processing &amp; Dispatch Window
          </h2>
          <p>
            All confirmed orders are inspected, steamed, packed in custom XYZ
            archival garment bags, and dispatched from our Mumbai studio within
            24–48 business hours (Monday to Saturday, excluding public holidays).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-obsidian">
            Shipping Rates (Pan-India)
          </h2>
          <p>
            Orders of <strong>₹2,999 and above</strong> qualify for
            complimentary insured express shipping across India. Orders under
            ₹2,999 incur a flat standard courier fee of <strong>₹149</strong>.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-obsidian">
            Estimated Transit Times
          </h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Mumbai &amp; MMR: 1–2 business days</li>
            <li>Metro Cities (Delhi NCR, Bengaluru, Hyderabad, Pune, Chennai): 2–4 business days</li>
            <li>Rest of India: 4–6 business days via Bluedart / Delhivery Air</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-obsidian">
            Order Tracking
          </h2>
          <p>
            Once dispatched, tracking credentials are sent via email and SMS, and
            live fulfillment status is accessible anytime inside your{" "}
            <a href="/account" className="underline text-obsidian font-medium">
              XYZ Account
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
