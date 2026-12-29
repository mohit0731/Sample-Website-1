import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 lg:py-24 space-y-8">
      <div className="space-y-3 border-b border-obsidian/10 pb-6">
        <p className="text-[10px] uppercase tracking-[0.28em] text-espresso font-semibold">
          Data Stewardship
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight">
          Privacy Policy
        </h1>
      </div>

      <div className="space-y-6 text-xs sm:text-sm text-obsidian/75 leading-relaxed">
        <p>
          XYZ Atelier respects your privacy and handles personal data strictly
          in accordance with applicable Indian data protection standards.
        </p>
        <section className="space-y-2">
          <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-obsidian">
            Information We Collect
          </h2>
          <p>
            When you place an order, create an account, or join our dispatch
            list, we collect your name, email address, phone number, shipping
            address, and order history solely to fulfill your orders and improve
            your shopping experience.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-obsidian">
            Payment Security
          </h2>
          <p>
            XYZ never stores raw debit/credit card numbers or UPI PINs on our
            servers. All online payments are encrypted and processed through
            PCI-DSS compliant Razorpay infrastructure.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-obsidian">
            Contact For Privacy Requests
          </h2>
          <p>
            To request access, correction, or deletion of your account data,
            email{" "}
            <strong className="text-obsidian">concierge@xyzstudio.in</strong>.
          </p>
        </section>
      </div>
    </div>
  );
}
