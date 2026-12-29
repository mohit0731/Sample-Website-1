import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions",
};

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 lg:py-24 space-y-8">
      <div className="space-y-3 border-b border-obsidian/10 pb-6">
        <p className="text-[10px] uppercase tracking-[0.28em] text-espresso font-semibold">
          Legal Notice
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight">
          Terms &amp; Conditions
        </h1>
      </div>

      <div className="space-y-6 text-xs sm:text-sm text-obsidian/75 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-obsidian">
            1. General &amp; Pricing
          </h2>
          <p>
            By accessing and placing an order on XYZ Atelier, you agree to these
            Terms &amp; Conditions. All prices listed on the site are in Indian
            Rupees (₹) and inclusive of applicable GST unless stated otherwise.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-obsidian">
            2. Small-Batch Availability
          </h2>
          <p>
            Due to limited drop quantities, placing an item in your shopping bag
            does not reserve inventory until checkout is completed. We reserve
            the right to limit order quantities or discontinue styles without
            prior notice.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-obsidian">
            3. Intellectual Property &amp; Governing Law
          </h2>
          <p>
            All garment designs, photography, editorial copy, and trademarks
            displayed belong exclusively to XYZ Atelier India. These terms are
            governed by the laws of India, with exclusive jurisdiction in
            Mumbai, Maharashtra.
          </p>
        </section>
      </div>
    </div>
  );
}
