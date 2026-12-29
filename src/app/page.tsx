import React from "react";
import { listProductsAsync } from "@/lib/repo";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const allProducts = await listProductsAsync({ sort: "popularity" });
  const trending = allProducts.filter((p) => p.trending).slice(0, 8);
  const displayProducts =
    trending.length >= 4 ? trending : allProducts.slice(0, 8);

  return <HomeClient trendingProducts={displayProducts} />;
}
