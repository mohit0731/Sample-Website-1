"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Instagram } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { QuickViewModal } from "@/components/QuickViewModal";
import { NewsletterSection } from "@/components/NewsletterSection";
import type { Product } from "@/types";

interface HomeClientProps {
  trendingProducts: Product[];
}

const FEATURED_COLLECTIONS = [
  {
    title: "New Arrivals",
    subtitle: "Drop 04 / Architectural Layers",
    href: "/shop?category=new-arrivals",
    image: "/images/jacket-charcoal.webp",
    span: "lg:col-span-2 lg:row-span-2",
  },
  {
    title: "Best Sellers",
    subtitle: "Core Uniform Pieces",
    href: "/shop?category=best-sellers",
    image: "/images/tee-black.webp",
    span: "",
  },
  {
    title: "T-Shirts",
    subtitle: "220–280 GSM Combed Jersey",
    href: "/shop?category=t-shirts",
    image: "/images/detail-flatlay.webp",
    span: "",
  },
  {
    title: "Oversized Tees",
    subtitle: "Boxy Drop-Shoulder Block",
    href: "/shop?category=oversized-tees",
    image: "/images/tee-sand.webp",
    span: "",
  },
  {
    title: "Hoodies",
    subtitle: "480 GSM Heavy Loopback",
    href: "/shop?category=hoodies",
    image: "/images/hoodie-espresso.webp",
    span: "",
  },
  {
    title: "Bottomwear",
    subtitle: "Pleated Trousers & Cargos",
    href: "/shop?category=bottomwear",
    image: "/images/trousers-stone.webp",
    span: "lg:col-span-2",
  },
];

const INSTAGRAM_TILES = [
  {
    image: "/images/lookbook-street.webp",
    caption: "Travertine Study — Raw-Edge Tee in Taupe",
    href: "/shop?category=oversized-tees",
  },
  {
    image: "/images/detail-flatlay.webp",
    caption: "280 GSM Enzyme Washed Jersey Detail",
    href: "/shop?category=t-shirts",
  },
  {
    image: "/images/hoodie-charcoal.webp",
    caption: "Monolith 460 GSM Pigment Hoodie",
    href: "/shop?category=hoodies",
  },
  {
    image: "/images/cargos-black.webp",
    caption: "Concealed Flap Utility Trousers",
    href: "/shop?category=bottomwear",
  },
];

export function HomeClient({ trendingProducts }: HomeClientProps) {
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  return (
    <>
      {/* 1. HERO SECTION */}
      <section className="relative w-full min-h-[82vh] lg:min-h-[88vh] flex items-end overflow-hidden bg-obsidian text-bone border-b border-obsidian/15">
        <Image
          src="/images/hero-campaign.webp"
          alt="XYZ Atelier Autumn Winter campaign featuring washed charcoal boxy hoodie and stone wide-leg trousers"
          fill
          priority
          sizes="100vw"
          quality={85}
          className="object-cover object-[74%_20%] lg:object-center scale-[1.01]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-obsidian/35 to-obsidian/15 lg:bg-gradient-to-r lg:from-obsidian/85 lg:via-obsidian/45 lg:to-transparent" />

        <div className="relative z-10 max-w-[1440px] mx-auto w-full px-4 sm:px-6 lg:px-10 py-14 lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-2xl space-y-6"
          >
            <div className="inline-flex items-center gap-3 text-[10px] sm:text-[11px] uppercase tracking-[0.28em] text-sand font-medium">
              <span className="w-8 h-[1px] bg-sand" />
              <span>AUTUMN / WINTER ARCHIVE — DROP 04</span>
            </div>

            <h1 className="font-display text-4xl sm:text-6xl lg:text-[76px] font-extrabold uppercase tracking-tight leading-[0.94] text-canvas">
              WEAR YOUR
              <br />
              IDENTITY.
            </h1>

            <p className="text-xs sm:text-sm lg:text-base text-bone/90 max-w-md leading-relaxed">
              Architectural menswear engineered in heavyweight 280–480 GSM
              organic cotton. Unbranded permanence in obsidian black, warm stone,
              and roasted earth tones.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Link
                href="/shop"
                className="px-8 py-4 bg-canvas text-obsidian text-[11px] uppercase tracking-[0.24em] font-semibold hover:bg-sand transition-colors inline-flex items-center gap-2.5"
              >
                <span>SHOP NOW</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/shop?category=new-arrivals"
                className="px-7 py-4 border border-bone/50 text-bone text-[11px] uppercase tracking-[0.24em] font-medium hover:bg-bone hover:text-obsidian transition-colors"
              >
                View Drop 04
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Editorial Ticker */}
      <div className="border-b border-obsidian/10 bg-canvas py-3.5 overflow-hidden select-none">
        <div className="animate-marquee flex items-center gap-12 text-[10px] uppercase tracking-[0.28em] text-[#524E48] font-medium">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-12 shrink-0">
              <span>280 GSM COMBED JERSEY</span>
              <span aria-hidden="true">•</span>
              <span>480 GSM FRENCH TERRY</span>
              <span aria-hidden="true">•</span>
              <span>LIMITED SMALL-BATCH DROPS</span>
              <span aria-hidden="true">•</span>
              <span>DESIGNED IN INDIA</span>
              <span aria-hidden="true">•</span>
              <span>COMPLIMENTARY SHIPPING OVER ₹2,999</span>
              <span aria-hidden="true">•</span>
            </div>
          ))}
        </div>
      </div>

      {/* 2. FEATURED COLLECTIONS */}
      <section
        id="collections"
        className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[10px] uppercase tracking-[0.28em] text-[#57524B] font-semibold mb-2">
              Curated Categories
            </p>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold uppercase tracking-tight">
              Featured Collections
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-[11px] uppercase tracking-[0.22em] font-medium inline-flex items-center gap-1.5 border-b border-obsidian pb-1 self-start sm:self-auto hover:opacity-75 transition-opacity"
          >
            <span>Explore Full Catalog</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5 auto-rows-[280px] sm:auto-rows-[300px]">
          {FEATURED_COLLECTIONS.map((col, idx) => (
            <motion.div
              key={col.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: idx * 0.04 }}
              className={`group relative overflow-hidden border border-obsidian/10 bg-[#EDEAE3] ${col.span}`}
            >
              <Link href={col.href} className="block relative w-full h-full">
                <Image
                  src={col.image}
                  alt={`${col.title} — ${col.subtitle}`}
                  fill
                  sizes={
                    col.span.includes("col-span-2")
                      ? "(max-width: 1024px) 100vw, 50vw"
                      : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  }
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-obsidian/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex items-end justify-between text-bone">
                  <div>
                    <p className="text-[9px] uppercase tracking-[0.24em] text-sand mb-1">
                      {col.subtitle}
                    </p>
                    <h3 className="font-display text-lg sm:text-xl font-bold uppercase tracking-wide">
                      {col.title}
                    </h3>
                  </div>
                  <span className="w-8 h-8 border border-white/40 flex items-center justify-center group-hover:bg-canvas group-hover:text-obsidian transition-colors">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 3. TRENDING PRODUCTS (4-Column Desktop Grid) */}
      <section className="border-t border-obsidian/10 bg-canvas">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[10px] uppercase tracking-[0.28em] text-[#57524B] font-semibold mb-2">
                Most Requested Silhouettes
              </p>
              <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold uppercase tracking-tight">
                Trending Now
              </h2>
            </div>
            <Link
              href="/shop?sort=popularity"
              className="text-[11px] uppercase tracking-[0.22em] font-medium inline-flex items-center gap-1.5 border-b border-obsidian pb-1 self-start sm:self-auto hover:opacity-75 transition-opacity"
            >
              <span>Shop Best Sellers</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12">
            {trendingProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 4. BRAND STORY SECTION */}
      <section className="border-t border-obsidian/10 bg-obsidian text-bone">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-6 relative min-h-[380px] lg:min-h-[600px] overflow-hidden">
            <Image
              src="/images/brand-atelier.webp"
              alt="XYZ Studio concrete atelier featuring hanging monochrome streetwear and folded organic cotton stacks"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>

          <div className="lg:col-span-6 px-6 sm:px-10 lg:px-16 py-16 lg:py-24 flex flex-col justify-center space-y-6">
            <p className="text-[10px] uppercase tracking-[0.28em] text-sand font-semibold">
              The Brand Philosophy
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-tight leading-[1.03]">
              Built Beyond Trend Cycles.
            </h2>
            <p className="font-serif italic text-lg sm:text-xl text-stone">
              “Silence in form. Weight in fabric. Presence without loud logos.”
            </p>
            <p className="text-xs sm:text-sm text-bone/85 leading-relaxed max-w-lg">
              Founded as an independent menswear label in Mumbai, XYZ exists for
              men who value proportion and tactile integrity over seasonal hype.
              Every t-shirt, boxy hoodie, and pleated trouser is cut from
              custom-milled Indian organic cotton and natural blends—pre-washed
              for drape that deepens in character over years of wear.
            </p>

            <div className="grid grid-cols-3 gap-6 pt-4 border-t border-white/15 max-w-lg">
              <div>
                <p className="font-display text-xl sm:text-2xl font-bold text-canvas">
                  280+
                </p>
                <p className="text-[10px] uppercase tracking-[0.2em] text-bone/75 mt-1">
                  GSM Jersey
                </p>
              </div>
              <div>
                <p className="font-display text-xl sm:text-2xl font-bold text-canvas">
                  480
                </p>
                <p className="text-[10px] uppercase tracking-[0.2em] text-bone/75 mt-1">
                  GSM Fleece
                </p>
              </div>
              <div>
                <p className="font-display text-xl sm:text-2xl font-bold text-canvas">
                  100%
                </p>
                <p className="text-[10px] uppercase tracking-[0.2em] text-bone/75 mt-1">
                  Small-Batch
                </p>
              </div>
            </div>

            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 border border-bone/45 text-[11px] uppercase tracking-[0.22em] font-medium hover:bg-canvas hover:text-obsidian transition-colors"
              >
                <span>Read Our Story</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. INSTAGRAM / LOOKBOOK GALLERY */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[10px] uppercase tracking-[0.28em] text-[#57524B] font-semibold mb-2">
              Community &amp; Lookbook
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight">
              Worn In Studio — @xyz.atelier
            </h2>
          </div>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] font-medium border border-obsidian/30 px-4 py-2.5 hover:bg-obsidian hover:text-bone transition-colors self-start sm:self-auto"
          >
            <Instagram className="w-3.5 h-3.5" />
            <span>Follow @xyz.atelier</span>
          </a>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {INSTAGRAM_TILES.map((tile) => (
            <Link
              key={tile.caption}
              href={tile.href}
              className="group relative aspect-square overflow-hidden border border-obsidian/10 bg-stone/50"
            >
              <Image
                src={tile.image}
                alt={tile.caption}
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-obsidian/0 group-hover:bg-obsidian/60 transition-colors duration-300 flex items-end p-4">
                <p className="text-bone text-[11px] tracking-wide opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                  {tile.caption}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. NEWSLETTER */}
      <NewsletterSection />

      {/* Quick View Modal */}
      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </>
  );
}
