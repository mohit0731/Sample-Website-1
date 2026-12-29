import React from "react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Size Guide",
  description:
    "XYZ Menswear sizing and garment measurement guide in inches and centimeters for oversized tees, hoodies, and tailored trousers.",
};

export default function SizeGuidePage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 lg:py-24 space-y-12">
      <div className="space-y-3">
        <p className="text-[10px] uppercase tracking-[0.28em] text-espresso font-semibold">
          Proportions &amp; Fit
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight">
          Garment Size Guide
        </h1>
        <p className="text-xs sm:text-sm text-obsidian/70 max-w-2xl leading-relaxed">
          Measurements below represent finished garment dimensions laid flat.
          XYZ tops use intentional drop-shoulder boxy architecture; select your
          standard size for the lookbook fit.
        </p>
      </div>

      {/* Tops */}
      <section className="space-y-4">
        <h2 className="text-xs uppercase tracking-[0.22em] font-semibold">
          1. Oversized Tees, Hoodies &amp; Outerwear (Inches)
        </h2>
        <div className="overflow-x-auto border border-obsidian/15">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-stone/50 border-b border-obsidian/15 text-[10px] uppercase tracking-[0.2em]">
              <tr>
                <th className="p-3.5">Size</th>
                <th className="p-3.5">Chest (Round)</th>
                <th className="p-3.5">Garment Length</th>
                <th className="p-3.5">Shoulder Width</th>
                <th className="p-3.5">Sleeve (Drop)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-obsidian/10">
              {[
                ["XS", "42.0\"", "26.5\"", "20.5\"", "8.5\""],
                ["S", "44.0\"", "27.5\"", "21.5\"", "9.0\""],
                ["M", "46.0\"", "28.5\"", "22.5\"", "9.5\""],
                ["L", "48.0\"", "29.5\"", "23.5\"", "10.0\""],
                ["XL", "50.0\"", "30.5\"", "24.5\"", "10.5\""],
                ["XXL", "52.0\"", "31.5\"", "25.5\"", "11.0\""],
              ].map((r) => (
                <tr key={r[0]}>
                  <td className="p-3.5 font-semibold">{r[0]}</td>
                  <td className="p-3.5">{r[1]}</td>
                  <td className="p-3.5">{r[2]}</td>
                  <td className="p-3.5">{r[3]}</td>
                  <td className="p-3.5">{r[4]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bottomwear */}
      <section className="space-y-4">
        <h2 className="text-xs uppercase tracking-[0.22em] font-semibold">
          2. Pleated Trousers &amp; Cargo Bottoms (Inches)
        </h2>
        <div className="overflow-x-auto border border-obsidian/15">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-stone/50 border-b border-obsidian/15 text-[10px] uppercase tracking-[0.2em]">
              <tr>
                <th className="p-3.5">Size</th>
                <th className="p-3.5">Waist</th>
                <th className="p-3.5">Outseam</th>
                <th className="p-3.5">Inseam</th>
                <th className="p-3.5">Leg Opening</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-obsidian/10">
              {[
                ["XS (28)", "28\"–29\"", "40.0\"", "29.5\"", "9.0\""],
                ["S (30)", "30\"–31\"", "40.5\"", "30.0\"", "9.5\""],
                ["M (32)", "32\"–33\"", "41.0\"", "30.5\"", "9.8\""],
                ["L (34)", "34\"–35\"", "41.5\"", "31.0\"", "10.2\""],
                ["XL (36)", "36\"–37\"", "42.0\"", "31.0\"", "10.5\""],
                ["XXL (38)", "38\"–40\"", "42.5\"", "31.5\"", "10.8\""],
              ].map((r) => (
                <tr key={r[0]}>
                  <td className="p-3.5 font-semibold">{r[0]}</td>
                  <td className="p-3.5">{r[1]}</td>
                  <td className="p-3.5">{r[2]}</td>
                  <td className="p-3.5">{r[3]}</td>
                  <td className="p-3.5">{r[4]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="pt-2">
        <Link
          href="/shop"
          className="inline-block px-7 py-3.5 bg-obsidian text-bone text-[11px] uppercase tracking-[0.22em] font-medium"
        >
          Shop With Confidence
        </Link>
      </div>
    </div>
  );
}
