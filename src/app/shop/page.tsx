import React, { Suspense } from "react";
import type { Metadata } from "next";
import {
  listCategoriesAsync,
  listProductsPaginatedAsync,
} from "@/lib/repo";
import { ShopClient } from "@/components/ShopClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop Menswear",
  description:
    "Explore XYZ minimalist luxury menswear: oversized heavyweight tees, hoodies, pleated wide trousers, and technical cargos.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const search = typeof sp.search === "string" ? sp.search : undefined;
  const category = typeof sp.category === "string" ? sp.category : undefined;
  const sort =
    typeof sp.sort === "string"
      ? (sp.sort as "newest" | "popularity" | "price-asc" | "price-desc")
      : "newest";
  const page = typeof sp.page === "string" ? Math.max(1, Number(sp.page) || 1) : 1;

  const [initialResult, categories] = await Promise.all([
    listProductsPaginatedAsync({
      search,
      category,
      sort,
      page,
      limit: 8,
    }),
    listCategoriesAsync(),
  ]);

  return (
    <Suspense
      fallback={
        <div className="max-w-[1440px] mx-auto px-6 py-20 text-xs uppercase tracking-widest text-[#57524B]">
          Loading collection...
        </div>
      }
    >
      <ShopClient
        key={`${search || ""}|${category || "all"}|${sort}|${page}`}
        initialResult={initialResult}
        categories={categories}
        initialFilters={{
          search: search || "",
          category: category || "all",
          sort,
          page,
        }}
      />
    </Suspense>
  );
}
