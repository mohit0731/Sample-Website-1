"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "How do XYZ oversized tees and hoodies fit?",
    a: "Our oversized silhouettes are cut on custom boxy blocks with dropped shoulders and slightly cropped hems. Take your true size for the intended relaxed studio drape, or size down one size if you prefer a closer fit.",
  },
  {
    q: "What fabric weight does XYZ use?",
    a: "Core tees are milled in 220 GSM long-staple Supima cotton, while our signature oversized tees use 280 GSM combed organic cotton jersey. Hoodies and crewnecks are cut from 440–480 GSM heavyweight French terry.",
  },
  {
    q: "How long does delivery across India take?",
    a: "Orders ship within 24–48 business hours from Mumbai. Metro cities (Mumbai, Delhi NCR, Bengaluru, Hyderabad, Pune, Chennai) receive orders within 2–4 business days. Rest of India takes 4–6 business days.",
  },
  {
    q: "Is shipping complimentary?",
    a: "Yes. All orders of ₹2,999 and above qualify for complimentary express shipping across India. Orders below ₹2,999 carry a flat ₹149 shipping fee.",
  },
  {
    q: "What payment methods are accepted?",
    a: "We accept UPI (GPay, PhonePe, Paytm), Credit & Debit Cards, Netbanking via Razorpay, as well as Cash on Delivery (COD) across 19,000+ Indian PIN codes.",
  },
  {
    q: "Can I exchange sizes or return a garment?",
    a: "Yes, we offer a 7-day easy exchange and return window on unworn, unwashed items with original tags intact. Size exchanges are complimentary on your first request.",
  },
];

export default function FaqPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 lg:py-24">
      <div className="mb-12 space-y-3">
        <p className="text-[10px] uppercase tracking-[0.28em] text-espresso font-semibold">
          Client Assistance
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight">
          Frequently Asked Questions
        </h1>
      </div>

      <div className="divide-y divide-obsidian/15 border-y border-obsidian/15">
        {FAQS.map((item, idx) => {
          const open = openIdx === idx;
          return (
            <div key={item.q}>
              <button
                type="button"
                onClick={() => setOpenIdx(open ? null : idx)}
                className="w-full py-5 flex items-center justify-between gap-4 text-left"
              >
                <span className="text-sm sm:text-base font-medium text-obsidian">
                  {item.q}
                </span>
                <ChevronDown
                  className={`w-4 h-4 shrink-0 transition-transform ${
                    open ? "rotate-180" : ""
                  }`}
                />
              </button>
              {open && (
                <p className="pb-6 text-xs sm:text-sm text-obsidian/70 leading-relaxed">
                  {item.a}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-12 p-7 border border-obsidian/15 bg-stone/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider">
            Still need assistance?
          </p>
          <p className="text-xs text-obsidian/65 mt-1">
            Our concierge desk replies within one business day.
          </p>
        </div>
        <Link
          href="/contact"
          className="px-6 py-3 bg-obsidian text-bone text-[11px] uppercase tracking-[0.2em] font-medium text-center"
        >
          Contact Concierge
        </Link>
      </div>
    </div>
  );
}
