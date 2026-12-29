import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Return & Refund Policy",
};

export default function ReturnPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 lg:py-24 space-y-8">
      <div className="space-y-3 border-b border-obsidian/10 pb-6">
        <p className="text-[10px] uppercase tracking-[0.28em] text-espresso font-semibold">
          Client Guarantee
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight">
          Return &amp; Refund Policy
        </h1>
      </div>

      <div className="space-y-6 text-xs sm:text-sm text-obsidian/75 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-obsidian">
            7-Day Return &amp; Exchange Eligibility
          </h2>
          <p>
            We accept return and size-exchange requests within{" "}
            <strong>7 calendar days</strong> from the date of delivery. Garments
            must be unworn, unwashed, free of scent or marks, and returned with
            all original XYZ woven labels and packaging intact.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-obsidian">
            Complimentary Size Exchanges
          </h2>
          <p>
            Need a different size? Your first size exchange pickup and
            re-dispatch is completely complimentary across serviceable Indian PIN
            codes, subject to stock availability.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-obsidian">
            Refund Processing
          </h2>
          <p>
            Once the returned parcel passes quality inspection at our Mumbai
            atelier (usually within 48 hours of pickup arrival), refunds for
            prepaid Razorpay/UPI/Card orders are issued back to the original
            payment source within 5–7 business days. COD order refunds are
            remitted via instant UPI or NEFT transfer.
          </p>
        </section>
      </div>
    </div>
  );
}
