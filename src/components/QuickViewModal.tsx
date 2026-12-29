"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/lib/format";
import { useDialogA11y } from "@/lib/use-dialog-a11y";
import type { Product, SizeCode } from "@/types";

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

function QuickViewContent({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const { addItem } = useCart();
  const [selectedSize, setSelectedSize] = useState<SizeCode>(
    product.sizes.includes("L") ? "L" : product.sizes[0] || "M"
  );
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const modalRef = useRef<HTMLDivElement>(null);
  useDialogA11y(true, modalRef, onClose);

  const activeColor = product.colors[selectedColorIdx] || product.colors[0];
  const displayImage =
    product.images[activeImageIdx] ||
    activeColor?.image ||
    product.images[0] ||
    "/images/tee-black.webp";
  const variantKey = `${activeColor?.name || ""}-${selectedSize}`;
  const availableStock =
    typeof product.stockByVariant[variantKey] === "number"
      ? product.stockByVariant[variantKey]
      : 0;

  return (
    <motion.div
      ref={modalRef}
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      tabIndex={-1}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      onClick={(e) => e.stopPropagation()}
      className="bg-canvas border border-obsidian/20 w-full max-w-4xl max-h-[90vh] overflow-y-auto grid grid-cols-1 md:grid-cols-2 shadow-2xl"
    >
      {/* Left Gallery */}
      <div className="bg-stone/50 relative flex flex-col">
        <div className="relative aspect-[3/4] w-full overflow-hidden">
          <Image
            src={displayImage}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, 450px"
            className="object-cover"
          />
        </div>
        {product.images.length > 1 && (
          <div className="flex gap-2 p-3 bg-canvas border-t border-obsidian/10">
            {product.images.map((img, i) => (
              <button
                key={img + i}
                type="button"
                aria-label={`View image ${i + 1}`}
                onClick={() => setActiveImageIdx(i)}
                className={`relative w-14 h-16 overflow-hidden border ${
                  i === activeImageIdx
                    ? "border-obsidian"
                    : "border-obsidian/20 opacity-65 hover:opacity-100"
                }`}
              >
                <Image
                  src={img}
                  alt={`${product.name} thumbnail ${i + 1}`}
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right Info */}
      <div className="p-6 sm:p-8 flex flex-col justify-between relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute top-5 right-5 p-1.5 text-obsidian/75 hover:text-obsidian"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-5">
          <div>
            <p className="text-[10px] uppercase tracking-[0.24em] text-[#57524B] mb-2">
              {product.categorySlug.replace("-", " ")}
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight">
              {product.name}
            </h2>
            <p className="text-xs text-[#57524B] mt-1">{product.subtitle}</p>
            <div className="flex items-center gap-3 mt-3">
              <span className="text-lg font-semibold tabular-nums">
                {formatINR(product.price)}
              </span>
              {product.compareAtPrice &&
                product.compareAtPrice > product.price && (
                  <span className="text-sm text-[#57524B] line-through tabular-nums">
                    {formatINR(product.compareAtPrice)}
                  </span>
                )}
            </div>
          </div>

          <p className="text-xs text-obsidian/80 leading-relaxed">
            {product.description}
          </p>

          {/* Color Selection */}
          <div>
            <div className="flex justify-between text-[11px] uppercase tracking-[0.18em] mb-2">
              <span className="text-[#57524B]">Color</span>
              <span className="font-medium">{activeColor?.name}</span>
            </div>
            <div className="flex items-center gap-2.5">
              {product.colors.map((c, idx) => (
                <button
                  key={c.name}
                  type="button"
                  aria-pressed={idx === selectedColorIdx}
                  onClick={() => {
                    setSelectedColorIdx(idx);
                    if (c.image) {
                      const found = product.images.indexOf(c.image);
                      if (found >= 0) setActiveImageIdx(found);
                    }
                  }}
                  className={`w-7 h-7 rounded-full border ${
                    idx === selectedColorIdx
                      ? "border-obsidian ring-2 ring-obsidian ring-offset-2"
                      : "border-obsidian/30"
                  }`}
                  style={{ backgroundColor: c.hex }}
                  aria-label={c.name}
                />
              ))}
            </div>
          </div>

          {/* Size Selection */}
          <div>
            <div className="flex justify-between text-[11px] uppercase tracking-[0.18em] mb-2">
              <span className="text-[#57524B]">Size</span>
              <span className="text-obsidian/80">
                {availableStock > 0
                  ? `${availableStock} in stock`
                  : "Out of stock"}
              </span>
            </div>
            <div className="grid grid-cols-6 gap-2">
              {product.sizes.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  aria-pressed={selectedSize === sz}
                  onClick={() => setSelectedSize(sz)}
                  className={`py-2.5 text-xs font-medium border transition-colors ${
                    selectedSize === sz
                      ? "bg-obsidian text-bone border-obsidian"
                      : "border-obsidian/25 hover:border-obsidian"
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 space-y-3 pt-5 border-t border-obsidian/10">
          <button
            type="button"
            disabled={availableStock <= 0}
            onClick={() => {
              addItem(product, selectedSize, activeColor?.name, 1, true);
              onClose();
            }}
            className="w-full py-3.5 bg-obsidian text-bone text-[11px] uppercase tracking-[0.22em] font-medium hover:bg-charcoal transition-colors disabled:opacity-40 flex items-center justify-center gap-2"
          >
            <Check className="w-3.5 h-3.5" />
            <span>
              {availableStock > 0 ? "Add to Bag" : "Out of Stock"}
            </span>
          </button>
          <Link
            href={`/product/${product.slug}`}
            onClick={onClose}
            className="w-full py-3 border border-obsidian/30 text-obsidian text-[11px] uppercase tracking-[0.22em] font-medium hover:border-obsidian transition-colors flex items-center justify-center gap-2"
          >
            <span>View Full Garment Details</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

export function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[85] bg-obsidian/55 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <QuickViewContent key={product.id} product={product} onClose={onClose} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
