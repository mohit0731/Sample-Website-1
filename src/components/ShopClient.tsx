"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { QuickViewModal } from "@/components/QuickViewModal";
import { ALL_SIZES } from "@/lib/format";
import { useDialogA11y } from "@/lib/use-dialog-a11y";
import type { Category, PaginatedProductsResult, Product } from "@/types";

interface ShopClientProps {
  initialResult: PaginatedProductsResult;
  categories: Category[];
  initialFilters: {
    search: string;
    category: string;
    sort: string;
    page: number;
  };
}

const COLOR_FILTERS = [
  { label: "Black", value: "black", hex: "#0E0E0E" },
  { label: "Sand / Beige", value: "sand", hex: "#D2C4B0" },
  { label: "Espresso", value: "espresso", hex: "#3B2D26" },
  { label: "Charcoal", value: "charcoal", hex: "#2A2B2D" },
  { label: "Bone / White", value: "bone", hex: "#ECE8DF" },
  { label: "Stone", value: "stone", hex: "#C8BFA8" },
];

const PRICE_RANGES = [
  { label: "All Prices", min: undefined, max: undefined },
  { label: "Under ₹3,000", min: undefined, max: 3000 },
  { label: "₹3,000 – ₹5,500", min: 3000, max: 5500 },
  { label: "Above ₹5,500", min: 5500, max: undefined },
];

export function ShopClient({
  initialResult,
  categories,
  initialFilters,
}: ShopClientProps) {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>(initialResult.products);
  const [total, setTotal] = useState<number>(initialResult.total);
  const [page, setPage] = useState<number>(initialResult.page);
  const [totalPages, setTotalPages] = useState<number>(initialResult.totalPages);
  const [loading, setLoading] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const [search, setSearch] = useState(initialFilters.search);
  const [category, setCategory] = useState(initialFilters.category);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [priceRangeIdx, setPriceRangeIdx] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState<string>(initialFilters.sort);

  const isFirstRender = useRef(true);
  const mobileFilterRef = useRef<HTMLDivElement>(null);
  useDialogA11y(mobileFiltersOpen, mobileFilterRef, () =>
    setMobileFiltersOpen(false)
  );

  // Fetch dynamically from API only when filters change after initial SSR mount
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const controller = new AbortController();
    const fetchFiltered = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search.trim()) params.set("search", search.trim());
        if (category && category !== "all") params.set("category", category);
        if (selectedSize) params.set("size", selectedSize);
        if (selectedColor) params.set("color", selectedColor);
        const range = PRICE_RANGES[priceRangeIdx];
        if (range?.min !== undefined) params.set("minPrice", String(range.min));
        if (range?.max !== undefined) params.set("maxPrice", String(range.max));
        if (inStockOnly) params.set("inStock", "true");
        if (sort) params.set("sort", sort);
        params.set("page", String(page));
        params.set("limit", "8");

        const res = await fetch(`/api/products?${params.toString()}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = (await res.json()) as PaginatedProductsResult;
          setProducts(data.products);
          setTotal(data.total);
          setTotalPages(data.totalPages);
        }
      } catch {
        // Ignore aborted requests
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(() => {
      void fetchFiltered();
    }, 120);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, category, selectedSize, selectedColor, priceRangeIdx, inStockOnly, sort, page]);

  const activeCategoryName = useMemo(() => {
    if (category === "all") return "All Menswear";
    return (
      categories.find((c) => c.slug === category)?.name ||
      category.replace("-", " ")
    );
  }, [category, categories]);

  const hasActiveFilters =
    Boolean(search.trim()) ||
    category !== "all" ||
    Boolean(selectedSize) ||
    Boolean(selectedColor) ||
    priceRangeIdx !== 0 ||
    inStockOnly;

  const resetAllFilters = () => {
    setSearch("");
    setCategory("all");
    setSelectedSize("");
    setSelectedColor("");
    setPriceRangeIdx(0);
    setInStockOnly(false);
    setSort("newest");
    setPage(1);
    router.replace("/shop");
  };

  const applyFilterChange = (fn: () => void) => {
    fn();
    setPage(1);
  };

  const FilterPanel = (
    <div className="space-y-8">
      {/* Category */}
      <div>
        <h3 className="text-[10px] uppercase tracking-[0.24em] font-semibold text-[#57524B] mb-3">
          Category
        </h3>
        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => applyFilterChange(() => setCategory("all"))}
            className={`text-left py-1.5 text-xs transition-colors flex items-center justify-between ${
              category === "all"
                ? "font-semibold text-obsidian underline underline-offset-4"
                : "text-obsidian/75 hover:text-obsidian"
            }`}
          >
            <span>All Pieces</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => applyFilterChange(() => setCategory(cat.slug))}
              className={`text-left py-1.5 text-xs transition-colors ${
                category === cat.slug
                  ? "font-semibold text-obsidian underline underline-offset-4"
                  : "text-obsidian/75 hover:text-obsidian"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Size */}
      <div className="pt-6 border-t border-obsidian/10">
        <h3 className="text-[10px] uppercase tracking-[0.24em] font-semibold text-[#57524B] mb-3">
          Size
        </h3>
        <div className="grid grid-cols-3 gap-1.5">
          {ALL_SIZES.map((sz) => (
            <button
              key={sz}
              type="button"
              aria-pressed={selectedSize === sz}
              onClick={() =>
                applyFilterChange(() =>
                  setSelectedSize((prev) => (prev === sz ? "" : sz))
                )
              }
              className={`py-2 text-xs font-medium border transition-colors ${
                selectedSize === sz
                  ? "bg-obsidian text-bone border-obsidian"
                  : "border-obsidian/25 text-obsidian/85 hover:border-obsidian"
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      {/* Color */}
      <div className="pt-6 border-t border-obsidian/10">
        <h3 className="text-[10px] uppercase tracking-[0.24em] font-semibold text-[#57524B] mb-3">
          Colorway
        </h3>
        <div className="space-y-2">
          {COLOR_FILTERS.map((col) => (
            <button
              key={col.value}
              type="button"
              aria-pressed={selectedColor === col.value}
              onClick={() =>
                applyFilterChange(() =>
                  setSelectedColor((prev) =>
                    prev === col.value ? "" : col.value
                  )
                )
              }
              className={`w-full flex items-center gap-2.5 py-1 text-xs transition-colors ${
                selectedColor === col.value
                  ? "font-semibold text-obsidian"
                  : "text-obsidian/75 hover:text-obsidian"
              }`}
            >
              <span
                className={`w-4 h-4 rounded-full border shrink-0 ${
                  selectedColor === col.value
                    ? "border-obsidian ring-1 ring-obsidian ring-offset-1"
                    : "border-obsidian/30"
                }`}
                style={{ backgroundColor: col.hex }}
              />
              <span>{col.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Price */}
      <div className="pt-6 border-t border-obsidian/10">
        <h3 className="text-[10px] uppercase tracking-[0.24em] font-semibold text-[#57524B] mb-3">
          Price (INR)
        </h3>
        <div className="space-y-1.5">
          {PRICE_RANGES.map((range, idx) => (
            <button
              key={range.label}
              type="button"
              onClick={() => applyFilterChange(() => setPriceRangeIdx(idx))}
              className={`block text-left py-1 text-xs transition-colors ${
                priceRangeIdx === idx
                  ? "font-semibold text-obsidian underline underline-offset-4"
                  : "text-obsidian/75 hover:text-obsidian"
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stock */}
      <div className="pt-6 border-t border-obsidian/10">
        <label className="flex items-center gap-2.5 text-xs cursor-pointer select-none">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) =>
              applyFilterChange(() => setInStockOnly(e.target.checked))
            }
            className="w-4 h-4 accent-obsidian"
          />
          <span>In Stock Only</span>
        </label>
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={resetAllFilters}
          className="w-full py-2.5 border border-obsidian/30 text-[11px] uppercase tracking-[0.18em] flex items-center justify-center gap-2 hover:bg-obsidian hover:text-bone transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset All Filters</span>
        </button>
      )}
    </div>
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-16">
      {/* Header */}
      <div className="pb-8 border-b border-obsidian/10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p className="text-[10px] uppercase tracking-[0.26em] text-[#57524B] font-semibold mb-2">
            XYZ Atelier Catalog
          </p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-tight">
            {activeCategoryName}
          </h1>
          <p className="text-xs text-[#57524B] mt-2">
            {total} {total === 1 ? "garment" : "garments"} available
          </p>
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 w-full lg:w-auto">
          <div className="relative flex-1 sm:flex-none sm:w-64">
            <label htmlFor="shop-search-input" className="sr-only">
              Search garments
            </label>
            <Search className="w-4 h-4 text-[#57524B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="shop-search-input"
              type="search"
              value={search}
              onChange={(e) =>
                applyFilterChange(() => setSearch(e.target.value))
              }
              placeholder="Search garments..."
              className="w-full bg-transparent border border-obsidian/30 focus:border-obsidian pl-9 pr-3 py-2.5 text-xs outline-none placeholder:text-[#5C5750]"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden flex-1 sm:flex-none px-4 py-2.5 border border-obsidian/30 text-[11px] uppercase tracking-[0.18em] font-medium flex items-center justify-center gap-2"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filters</span>
            </button>

            <label htmlFor="shop-sort-select" className="sr-only">
              Sort products
            </label>
            <select
              id="shop-sort-select"
              value={sort}
              onChange={(e) =>
                applyFilterChange(() => setSort(e.target.value))
              }
              className="bg-canvas border border-obsidian/30 focus:border-obsidian px-3 py-2.5 text-xs outline-none cursor-pointer"
            >
              <option value="newest">Sort: Newest</option>
              <option value="popularity">Sort: Popularity</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Quick Category Pills */}
      <div className="py-5 border-b border-obsidian/10 flex items-center gap-2 overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => applyFilterChange(() => setCategory("all"))}
          className={`px-4 py-2 text-[10px] uppercase tracking-[0.2em] font-medium border shrink-0 transition-colors ${
            category === "all"
              ? "bg-obsidian text-bone border-obsidian"
              : "border-obsidian/25 text-obsidian/80 hover:border-obsidian"
          }`}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => applyFilterChange(() => setCategory(cat.slug))}
            className={`px-4 py-2 text-[10px] uppercase tracking-[0.2em] font-medium border shrink-0 transition-colors ${
              category === cat.slug
                ? "bg-obsidian text-bone border-obsidian"
                : "border-obsidian/25 text-obsidian/80 hover:border-obsidian"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Main Content Layout */}
      <div className="pt-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 xl:col-span-2 pr-4">
          {FilterPanel}
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9 xl:col-span-10 space-y-12">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="space-y-3 animate-pulse">
                  <div className="aspect-[3/4] bg-stone/70" />
                  <div className="h-3.5 bg-stone/70 w-3/4" />
                  <div className="h-3 bg-stone/60 w-1/2" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="border border-obsidian/15 bg-stone/35 p-12 text-center space-y-4">
              <h2 className="font-display text-xl font-bold uppercase">
                No Matching Garments Found
              </h2>
              <p className="text-xs text-[#57524B] max-w-md mx-auto">
                Try clearing your active size, color, or search filters to view
                the full XYZ collection.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="px-6 py-3 bg-obsidian text-bone text-[11px] uppercase tracking-[0.2em]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onQuickView={setQuickViewProduct}
                  />
                ))}
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="pt-8 border-t border-obsidian/10 flex items-center justify-between text-xs">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="px-4 py-2.5 border border-obsidian/30 uppercase tracking-[0.18em] text-[11px] font-medium inline-flex items-center gap-1.5 hover:bg-obsidian hover:text-bone transition-colors disabled:opacity-40"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Previous</span>
                  </button>
                  <span className="text-[11px] uppercase tracking-[0.2em] text-[#57524B]">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() =>
                      setPage((p) => Math.min(totalPages, p + 1))
                    }
                    className="px-4 py-2.5 border border-obsidian/30 uppercase tracking-[0.18em] text-[11px] font-medium inline-flex items-center gap-1.5 hover:bg-obsidian hover:text-bone transition-colors disabled:opacity-40"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-[80] bg-obsidian/50 backdrop-blur-sm lg:hidden flex justify-end"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            ref={mobileFilterRef}
            role="dialog"
            aria-modal="true"
            aria-label="Filter Collection"
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            className="w-[82vw] max-w-sm h-full bg-canvas p-6 overflow-y-auto border-l border-obsidian/15"
          >
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-obsidian/10">
              <span className="text-xs uppercase tracking-[0.22em] font-semibold">
                Filter Collection
              </span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
