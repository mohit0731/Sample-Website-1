import React from "react";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import {
  getSalesStatsAsync,
  listCategoriesAsync,
  listCouponsAsync,
  listOrdersAsync,
  listProductsAsync,
} from "@/lib/repo";
import { AdminLoginClient } from "@/components/AdminLoginClient";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Studio",
};

export default async function AdminPage() {
  const admin = await requireAdmin();
  if (!admin) {
    return <AdminLoginClient />;
  }

  const [stats, products, orders, coupons, categories] = await Promise.all([
    getSalesStatsAsync(),
    listProductsAsync({ includeInactive: true }),
    listOrdersAsync(),
    listCouponsAsync(),
    listCategoriesAsync(),
  ]);

  return (
    <AdminDashboardClient
      initialStats={stats}
      initialProducts={products}
      initialOrders={orders}
      initialCoupons={coupons}
      categories={categories}
    />
  );
}
