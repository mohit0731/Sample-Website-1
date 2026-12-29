import React from "react";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Discover XYZ Atelier — an independent Indian luxury menswear label rooted in heavyweight cotton, minimalist silhouettes, and enduring construction.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="bg-canvas">
      {/* Editorial Header */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24 border-b border-obsidian/10">
        <div className="max-w-3xl space-y-6">
          <p className="text-[10px] uppercase tracking-[0.28em] text-espresso font-semibold">
            Our Identity &amp; Craft
          </p>
          <h1 className="font-display text-[28px] sm:text-5xl lg:text-6xl font-extrabold uppercase tracking-tight leading-[1.02] break-words">
            Designed For Permanence, Not Noise.
          </h1>
          <p className="font-serif italic text-xl sm:text-2xl text-obsidian/85 leading-relaxed">
            “Luxury is felt in the first second a garment meets your shoulders—in
            the quiet density of combed cotton and the calm precision of cut.”
          </p>
        </div>
      </section>

      {/* Split Story */}
      <section className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 border-b border-obsidian/10">
        <div className="lg:col-span-6 relative aspect-[4/3] lg:aspect-auto lg:min-h-[520px] overflow-hidden border-b lg:border-b-0 lg:border-r border-obsidian/10">
          <Image
            src="/images/brand-atelier.webp"
            alt="XYZ Studio Garment Atelier in Mumbai showcasing monochrome menswear on matte black racks"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
        <div className="lg:col-span-6 p-8 sm:p-12 lg:p-16 flex flex-col justify-center space-y-6">
          <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight">
            Born In Mumbai. Engineered For Daily Uniform.
          </h2>
          <div className="space-y-4 text-xs sm:text-sm text-obsidian/80 leading-relaxed">
            <p>
              XYZ was established with a single rejection: modern Indian menswear
              had split into disposable fast fashion or loud graphic streetwear.
              Neither spoke to men seeking understated proportion, rich monochrome
              palettes, and enduring fabrics.
            </p>
            <p>
              Working directly with heritage knitting mills in Tiruppur and
              tailoring workshops in Mumbai, every XYZ piece starts from yarn
              weight. Our signature tees are knitted at 280 GSM for structured
              boxy drape; our hoodies are custom-milled at 480 GSM French terry
              that holds its architectural shoulder line wash after wash.
            </p>
            <p>
              We release in small numbered drops—producing strictly what our
              community wears, avoiding deadstock waste, and refining every block
              across XS to XXL.
            </p>
          </div>
          <div className="pt-2">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-obsidian text-bone text-[11px] uppercase tracking-[0.22em] font-medium hover:bg-charcoal transition-colors"
            >
              <span>Shop Current Archive</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Three Pillars */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              num: "01",
              title: "Material Honesty",
              copy: "Long-staple Indian organic cotton, recycled wool-cotton gabardine, and enzyme bio-washes that eliminate shrinkage before the garment reaches you.",
            },
            {
              num: "02",
              title: "Architectural Blocks",
              copy: "Dropped shoulders, wide rib collars, concealed cargo pleats, and cropped boxy outerwear proportions balanced for modern stature.",
            },
            {
              num: "03",
              title: "Neutral Discipline",
              copy: "Obsidian black, warm sand, roasted espresso, washed charcoal, and bone off-white—every piece pairs effortlessly across your wardrobe.",
            },
          ].map((item) => (
            <div
              key={item.num}
              className="border border-obsidian/15 p-8 space-y-4 bg-stone/25"
            >
              <span className="font-display text-xs font-bold tracking-[0.26em] text-espresso">
                {item.num}
              </span>
              <h3 className="font-display text-xl font-bold uppercase">
                {item.title}
              </h3>
              <p className="text-xs sm:text-sm text-obsidian/80 leading-relaxed">
                {item.copy}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
