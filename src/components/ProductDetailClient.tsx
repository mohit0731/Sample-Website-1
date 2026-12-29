"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Minus,
  Plus,
  RefreshCw,
  Ruler,
  ShieldCheck,
  Truck,
  X,
  ZoomIn,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { ProductCard } from "@/components/ProductCard";
import { QuickViewModal } from "@/components/QuickViewModal";
import { formatINR } from "@/lib/format";
import { useDialogA11y } from "@/lib/use-dialog-a11y";
import type { Product, SizeCode } from "@/types";

interface ProductDetailClientProps {
  product: Product;
  related: Product[];
}

export function ProductDetailClient({
  product,
  related,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { addItem } = useCart();

  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<SizeCode>(
    product.sizes.includes("L") ? "L" : product.sizes[0] || "M"
  );
  const [quantity, setQuantity] = useState(1);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [isZooming, setIsZooming] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [openSection, setOpenSection] = useState<"fabric" | "fit" | "shipping">(
    "fabric"
  );
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const lightboxRef = useRef<HTMLDivElement>(null);
  const sizeGuideRef = useRef<HTMLDivElement>(null);

  useDialogA11y(lightboxOpen, lightboxRef, () => setLightboxOpen(false));
  useDialogA11y(sizeGuideOpen, sizeGuideRef, () => setSizeGuideOpen(false));

  const activeColor = product.colors[selectedColorIdx] || product.colors[0];
  const galleryImages = product.images.length
    ? product.images
    : ["/images/tee-black.webp"];
  const mainImage = galleryImages[activeImageIdx] || galleryImages[0];

  const variantKey = `${activeColor?.name || ""}-${selectedSize}`;
  const availableStock =
    typeof product.stockByVariant[variantKey] === "number"
      ? product.stockByVariant[variantKey]
      : 0;

  const isOnSale =
    product.compareAtPrice !== null && product.compareAtPrice > product.price;
  const discountPct = isOnSale
    ? Math.round(
        ((product.compareAtPrice! - product.price) / product.compareAtPrice!) * 100
      )
    : 0;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x, y });
  };

  const handleColorSelect = (idx: number) => {
    setSelectedColorIdx(idx);
    const chosen = product.colors[idx];
    if (chosen?.image) {
      const imgIdx = galleryImages.indexOf(chosen.image);
      if (imgIdx >= 0) setActiveImageIdx(imgIdx);
    }
  };

  const handleAddToCart = () => {
    addItem(product, selectedSize, activeColor?.name, quantity, true);
  };

  const handleBuyNow = () => {
    addItem(product, selectedSize, activeColor?.name, quantity, false);
    router.push("/checkout");
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 lg:py-14">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#57524B] mb-8"
      >
        <Link href="/" className="hover:text-obsidian">
          Home
        </Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-obsidian">
          Shop
        </Link>
        <span>/</span>
        <Link
          href={`/shop?category=${product.categorySlug}`}
          className="hover:text-obsidian"
        >
          {product.categorySlug.replace("-", " ")}
        </Link>
        <span>/</span>
        <span className="text-obsidian truncate">{product.name}</span>
      </nav>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Left: Multi-Image Gallery with Interactive Zoom */}
        <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
          {/* Thumbnails */}
          <div className="flex sm:flex-col gap-3 sm:w-20 shrink-0 overflow-x-auto">
            {galleryImages.map((img, i) => (
              <button
                key={img + i}
                type="button"
                aria-label={`Show gallery view ${i + 1}`}
                onClick={() => setActiveImageIdx(i)}
                className={`relative w-16 sm:w-20 aspect-[3/4] shrink-0 overflow-hidden border transition-all ${
                  i === activeImageIdx
                    ? "border-obsidian opacity-100"
                    : "border-obsidian/20 opacity-65 hover:opacity-100"
                }`}
              >
                <Image
                  src={img}
                  alt={`${product.name} view ${i + 1}`}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>

          {/* Main Zoomable Stage */}
          <div
            role="button"
            tabIndex={0}
            aria-label={`Open full screen zoom for ${product.name}`}
            className="flex-1 relative aspect-[3/4] bg-[#EFECE6] border border-obsidian/10 overflow-hidden cursor-zoom-in group"
            onMouseEnter={() => setIsZooming(true)}
            onMouseLeave={() => setIsZooming(false)}
            onMouseMove={handleMouseMove}
            onClick={() => setLightboxOpen(true)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setLightboxOpen(true);
              }
            }}
          >
            <Image
              src={mainImage}
              alt={`${product.name} — ${activeColor?.name || "studio view"}`}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              style={{
                transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
              }}
              className={`object-cover transition-transform duration-200 ${
                isZooming ? "scale-[1.75]" : "scale-100"
              }`}
            />
            <span className="absolute bottom-4 right-4 bg-canvas/95 border border-obsidian/20 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] flex items-center gap-1.5 pointer-events-none">
              <ZoomIn className="w-3.5 h-3.5" />
              <span>Hover or Click to Zoom</span>
            </span>
          </div>
        </div>

        {/* Right: Product Info & Controls */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2 pb-6 border-b border-obsidian/10">
            <div className="flex items-center gap-2">
              {isOnSale && (
                <span className="bg-obsidian text-bone px-2.5 py-1 text-[9px] uppercase tracking-[0.2em] font-semibold">
                  Save {discountPct}%
                </span>
              )}
              <span className="text-[10px] uppercase tracking-[0.24em] text-[#57524B] font-medium">
                {product.categorySlug.replace("-", " ")}
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight uppercase pt-1">
              {product.name}
            </h1>
            <p className="text-xs sm:text-sm text-[#57524B]">
              {product.subtitle}
            </p>

            <div className="flex items-baseline gap-3 pt-2">
              <span className="text-xl sm:text-2xl font-semibold tabular-nums">
                {formatINR(product.price)}
              </span>
              {isOnSale && (
                <span className="text-sm text-[#57524B] line-through tabular-nums">
                  {formatINR(product.compareAtPrice!)}
                </span>
              )}
              <span className="text-[10px] uppercase tracking-[0.18em] text-[#57524B] ml-auto">
                Incl. of all taxes
              </span>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-obsidian/85 leading-relaxed">
            {product.description}
          </p>

          {/* Color Selector */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em]">
              <span className="text-[#57524B]">Colorway</span>
              <span className="font-semibold text-obsidian">
                {activeColor?.name}
              </span>
            </div>
            <div className="flex items-center gap-3">
              {product.colors.map((c, idx) => (
                <button
                  key={c.name}
                  type="button"
                  aria-pressed={idx === selectedColorIdx}
                  onClick={() => handleColorSelect(idx)}
                  aria-label={`Color ${c.name}`}
                  className={`w-8 h-8 rounded-full border transition-all ${
                    idx === selectedColorIdx
                      ? "border-obsidian ring-2 ring-obsidian ring-offset-2"
                      : "border-obsidian/30 hover:scale-105"
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>

          {/* Size Selector */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-[0.18em] text-[#57524B]">
                Select Size
              </span>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="text-[11px] uppercase tracking-[0.16em] font-medium flex items-center gap-1.5 underline underline-offset-4 hover:opacity-75"
              >
                <Ruler className="w-3.5 h-3.5" />
                <span>Size Guide</span>
              </button>
            </div>
            <div className="grid grid-cols-6 gap-2">
              {product.sizes.map((sz) => {
                const key = `${activeColor?.name || ""}-${sz}`;
                const st =
                  typeof product.stockByVariant[key] === "number"
                    ? product.stockByVariant[key]
                    : 0;
                return (
                  <button
                    key={sz}
                    type="button"
                    aria-pressed={selectedSize === sz}
                    disabled={st <= 0}
                    onClick={() => setSelectedSize(sz)}
                    className={`py-3 text-xs font-medium border transition-colors ${
                      selectedSize === sz
                        ? "bg-obsidian text-bone border-obsidian"
                        : "border-obsidian/25 text-obsidian hover:border-obsidian"
                    } disabled:opacity-30 disabled:line-through`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-[#57524B]">
              {availableStock > 5 ? (
                <span className="inline-flex items-center gap-1.5 text-obsidian/85">
                  <Check className="w-3.5 h-3.5 text-espresso" />
                  <span>
                    In stock — ready for dispatch ({availableStock} units)
                  </span>
                </span>
              ) : availableStock > 0 ? (
                <span className="text-espresso font-medium">
                  Low stock — only {availableStock} left in {selectedSize}
                </span>
              ) : (
                <span className="text-red-700 font-medium">
                  Out of stock in {selectedSize}
                </span>
              )}
            </p>
          </div>

          {/* Quantity + CTA Buttons */}
          <div className="space-y-3 pt-2">
            <div className="flex items-stretch gap-3">
              <div className="inline-flex items-center border border-obsidian/30">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-11 h-12 flex items-center justify-center hover:bg-stone/50"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-10 text-center text-xs font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) =>
                      Math.min(Math.max(1, availableStock), q + 1)
                    )
                  }
                  aria-label="Increase quantity"
                  className="w-11 h-12 flex items-center justify-center hover:bg-stone/50"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={availableStock <= 0}
                onClick={handleAddToCart}
                className="flex-1 bg-obsidian text-bone text-[11px] uppercase tracking-[0.22em] font-semibold hover:bg-charcoal transition-colors disabled:opacity-40"
              >
                {availableStock > 0 ? "Add to Bag" : "Sold Out"}
              </button>
            </div>

            <button
              type="button"
              disabled={availableStock <= 0}
              onClick={handleBuyNow}
              className="w-full py-3.5 border border-obsidian text-obsidian text-[11px] uppercase tracking-[0.22em] font-semibold hover:bg-obsidian hover:text-bone transition-colors disabled:opacity-40 flex items-center justify-center gap-2"
            >
              <span>Buy Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Trust Icons */}
          <div className="grid grid-cols-3 gap-3 py-4 border-y border-obsidian/10 text-[10px] uppercase tracking-[0.15em] text-obsidian/80">
            <div className="flex flex-col items-center text-center gap-1.5">
              <Truck className="w-4 h-4 stroke-[1.5]" />
              <span>Free Ship ₹2,999+</span>
            </div>
            <div className="flex flex-col items-center text-center gap-1.5">
              <RefreshCw className="w-4 h-4 stroke-[1.5]" />
              <span>7-Day Exchanges</span>
            </div>
            <div className="flex flex-col items-center text-center gap-1.5">
              <ShieldCheck className="w-4 h-4 stroke-[1.5]" />
              <span>Razorpay Secured</span>
            </div>
          </div>

          {/* Accordions */}
          <div className="divide-y divide-obsidian/10 border-b border-obsidian/10">
            <div>
              <button
                type="button"
                aria-expanded={openSection === "fabric"}
                onClick={() =>
                  setOpenSection((s) => (s === "fabric" ? "fit" : "fabric"))
                }
                className="w-full py-4 flex items-center justify-between text-xs uppercase tracking-[0.2em] font-medium"
              >
                <span>Fabric &amp; Craftsmanship</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${
                    openSection === "fabric" ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openSection === "fabric" && (
                <div className="pb-4 text-xs text-obsidian/80 space-y-2 leading-relaxed">
                  <p>{product.fabricInfo}</p>
                  <p>{product.careInfo}</p>
                </div>
              )}
            </div>

            <div>
              <button
                type="button"
                aria-expanded={openSection === "fit"}
                onClick={() =>
                  setOpenSection((s) => (s === "fit" ? "shipping" : "fit"))
                }
                className="w-full py-4 flex items-center justify-between text-xs uppercase tracking-[0.2em] font-medium"
              >
                <span>Fit &amp; Measurements</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${
                    openSection === "fit" ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openSection === "fit" && (
                <div className="pb-4 text-xs text-obsidian/80 space-y-2 leading-relaxed">
                  <p>{product.fitInfo}</p>
                  <Link
                    href="/size-guide"
                    className="inline-block underline underline-offset-4 text-obsidian font-medium"
                  >
                    Open complete garment measurement chart
                  </Link>
                </div>
              )}
            </div>

            <div>
              <button
                type="button"
                aria-expanded={openSection === "shipping"}
                onClick={() => setOpenSection("shipping")}
                className="w-full py-4 flex items-center justify-between text-xs uppercase tracking-[0.2em] font-medium"
              >
                <span>Shipping &amp; Returns</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${
                    openSection === "shipping" ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openSection === "shipping" && (
                <div className="pb-4 text-xs text-obsidian/80 space-y-2 leading-relaxed">
                  <p>
                    Dispatched within 24–48 business hours from our Mumbai
                    atelier. Metro delivery in 2–4 days; pan-India in 4–6 days.
                  </p>
                  <p>
                    Hassle-free 7-day returns and complimentary size exchanges on
                    unworn garments with tags intact.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-20 pt-14 border-t border-obsidian/10">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-[10px] uppercase tracking-[0.26em] text-[#57524B] font-semibold mb-1.5">
                Complete The Silhouette
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight">
                You May Also Pair With
              </h2>
            </div>
            <Link
              href="/shop"
              className="text-[11px] uppercase tracking-[0.2em] border-b border-obsidian pb-1"
            >
              View All
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        </section>
      )}

      {/* Lightbox Zoom Modal */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-[95] bg-obsidian/90 flex items-center justify-center p-4"
          >
            <div
              ref={lightboxRef}
              role="dialog"
              aria-modal="true"
              aria-label={`Fullscreen view of ${product.name}`}
              tabIndex={-1}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] max-w-[90vw]"
            >
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close zoom preview"
                className="fixed top-6 right-6 text-bone p-2 border border-white/25 bg-obsidian/60"
              >
                <X className="w-5 h-5" />
              </button>
              <Image
                src={mainImage}
                alt={product.name}
                width={1000}
                height={1333}
                className="max-h-[90vh] w-auto object-contain"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Inline Size Guide Modal */}
      <AnimatePresence>
        {sizeGuideOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSizeGuideOpen(false)}
            className="fixed inset-0 z-[90] bg-obsidian/55 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div
              ref={sizeGuideRef}
              role="dialog"
              aria-modal="true"
              aria-label="XYZ Menswear Size Chart"
              tabIndex={-1}
              onClick={(e) => e.stopPropagation()}
              className="bg-canvas border border-obsidian/20 max-w-2xl w-full p-6 sm:p-8 shadow-2xl"
            >
              <div className="flex items-center justify-between pb-4 border-b border-obsidian/10 mb-5">
                <h3 className="font-display text-lg font-bold uppercase">
                  XYZ Menswear Size Chart (Inches)
                </h3>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(false)}
                  aria-label="Close size guide"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="border-b border-obsidian/20 text-[10px] uppercase tracking-[0.18em] text-[#57524B]">
                      <th className="py-2.5 pr-4">Size</th>
                      <th className="py-2.5 pr-4">Chest (Boxy)</th>
                      <th className="py-2.5 pr-4">Length</th>
                      <th className="py-2.5 pr-4">Shoulder</th>
                      <th className="py-2.5">Waist (Bottoms)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-obsidian/10">
                    {[
                      ["XS", "42\"", "26.5\"", "20.5\"", "28\"–29\""],
                      ["S", "44\"", "27.5\"", "21.5\"", "30\"–31\""],
                      ["M", "46\"", "28.5\"", "22.5\"", "32\"–33\""],
                      ["L", "48\"", "29.5\"", "23.5\"", "34\"–35\""],
                      ["XL", "50\"", "30.5\"", "24.5\"", "36\"–37\""],
                      ["XXL", "52\"", "31.5\"", "25.5\"", "38\"–40\""],
                    ].map((row) => (
                      <tr key={row[0]}>
                        <td className="py-2.5 pr-4 font-semibold">{row[0]}</td>
                        <td className="py-2.5 pr-4">{row[1]}</td>
                        <td className="py-2.5 pr-4">{row[2]}</td>
                        <td className="py-2.5 pr-4">{row[3]}</td>
                        <td className="py-2.5">{row[4]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-[11px] text-[#57524B] mt-4">
                All XYZ oversized tops feature dropped shoulders and relaxed
                chest drape. Take your usual size for intended boxy silhouette.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
