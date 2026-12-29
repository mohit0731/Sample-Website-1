"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Eye, Plus } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/lib/format";
import type { Product, SizeCode } from "@/types";

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
}

export function ProductCard({ product, onQuickView }: ProductCardProps) {
  const { addItem } = useCart();
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [hovered, setHovered] = useState(false);

  const activeColor = product.colors[selectedColorIdx] || product.colors[0];
  const primaryImage =
    activeColor?.image || product.images[0] || "/images/tee-black.webp";
  const secondaryImage = product.images[1] || primaryImage;
  const displayImage = hovered && secondaryImage ? secondaryImage : primaryImage;

  const isOnSale =
    product.compareAtPrice !== null && product.compareAtPrice > product.price;
  const discountPct = isOnSale
    ? Math.round(
        ((product.compareAtPrice! - product.price) / product.compareAtPrice!) * 100
      )
    : 0;
  const isOutOfStock = product.totalStock <= 0;

  const handleQuickAdd = (size: SizeCode) => {
    addItem(product, size, activeColor?.name, 1, true);
  };

  return (
    <article
      className="group flex flex-col"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Image Box */}
      <div className="relative aspect-[3/4] bg-[#EFECE6] overflow-hidden border border-obsidian/10">
        <Link href={`/product/${product.slug}`} className="block relative w-full h-full">
          <Image
            src={displayImage}
            alt={`${product.name} in ${activeColor?.name || "standard colorway"}`}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {isOutOfStock ? (
            <span className="bg-obsidian text-bone px-2.5 py-1 text-[9px] uppercase tracking-[0.2em] font-semibold">
              Sold Out
            </span>
          ) : isOnSale ? (
            <span className="bg-obsidian text-bone px-2.5 py-1 text-[9px] uppercase tracking-[0.2em] font-semibold">
              Save {discountPct}%
            </span>
          ) : product.collectionTags.includes("New Arrivals") ? (
            <span className="bg-canvas/95 text-obsidian border border-obsidian/15 px-2.5 py-1 text-[9px] uppercase tracking-[0.2em] font-semibold">
              New
            </span>
          ) : null}
          {!isOutOfStock && product.totalStock <= 15 && (
            <span className="bg-canvas/95 text-espresso border border-obsidian/15 px-2.5 py-1 text-[9px] uppercase tracking-[0.18em] font-semibold">
              Low Stock
            </span>
          )}
        </div>

        {/* Quick View Button */}
        {onQuickView && (
          <button
            type="button"
            onClick={() => onQuickView(product)}
            aria-label={`Quick view ${product.name}`}
            className="absolute top-3 right-3 w-8 h-8 bg-canvas/95 hover:bg-obsidian hover:text-bone text-obsidian border border-obsidian/20 flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all duration-200"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Quick Add Size Bar on Hover / Focus-Within */}
        {!isOutOfStock && (
          <div className="absolute inset-x-0 bottom-0 bg-canvas/95 backdrop-blur-sm border-t border-obsidian/10 p-2.5 translate-y-full group-hover:translate-y-0 group-focus-within:translate-y-0 transition-transform duration-300 hidden md:block">
            <div className="flex items-center justify-between mb-1.5 px-1">
              <span className="text-[9px] uppercase tracking-[0.2em] text-[#57524B] font-semibold">
                Quick Add
              </span>
              <span className="text-[9px] uppercase tracking-[0.15em] text-[#57524B]">
                {activeColor?.name}
              </span>
            </div>
            <div className="grid grid-cols-6 gap-1">
              {product.sizes.map((sz) => {
                const variantKey = `${activeColor?.name || ""}-${sz}`;
                const avail =
                  typeof product.stockByVariant[variantKey] === "number"
                    ? product.stockByVariant[variantKey]
                    : 0;
                return (
                  <button
                    key={sz}
                    type="button"
                    disabled={avail <= 0}
                    onClick={() => handleQuickAdd(sz)}
                    className="py-1.5 text-[10px] font-medium border border-obsidian/20 hover:bg-obsidian hover:text-bone transition-colors disabled:opacity-30 disabled:line-through"
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="pt-3.5 flex flex-col gap-1.5 flex-1">
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`/product/${product.slug}`}
            className="text-xs sm:text-[13px] font-medium text-obsidian leading-snug hover:underline line-clamp-1"
          >
            {product.name}
          </Link>
        </div>

        <p className="text-[11px] text-[#57524B] line-clamp-1">
          {product.subtitle}
        </p>

        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-2 text-xs font-semibold tabular-nums">
            <span>{formatINR(product.price)}</span>
            {isOnSale && (
              <span className="text-[#57524B] line-through font-normal">
                {formatINR(product.compareAtPrice!)}
              </span>
            )}
          </div>

          {/* Color Swatches */}
          <div className="flex items-center gap-1.5">
            {product.colors.map((c, idx) => (
              <button
                key={c.name}
                type="button"
                aria-label={`Select color ${c.name}`}
                aria-pressed={idx === selectedColorIdx}
                onClick={() => setSelectedColorIdx(idx)}
                className={`w-3.5 h-3.5 rounded-full border transition-transform ${
                  idx === selectedColorIdx
                    ? "border-obsidian scale-110 ring-1 ring-obsidian ring-offset-1"
                    : "border-obsidian/30"
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        </div>

        {/* Mobile Quick Add button */}
        {!isOutOfStock && (
          <button
            type="button"
            onClick={() =>
              handleQuickAdd(
                product.sizes.includes("L") ? "L" : product.sizes[0]
              )
            }
            className="mt-2 md:hidden w-full py-2 border border-obsidian/30 text-[10px] uppercase tracking-[0.2em] font-medium flex items-center justify-center gap-1.5 hover:bg-obsidian hover:text-bone transition-colors"
          >
            <Plus className="w-3 h-3" />
            <span>Quick Add (L)</span>
          </button>
        )}
      </div>
    </article>
  );
}
