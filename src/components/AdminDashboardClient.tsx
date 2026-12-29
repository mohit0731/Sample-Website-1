"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  Edit3,
  ImagePlus,
  LogOut,
  Package,
  Plus,
  ShoppingCart,
  Tag,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { ALL_SIZES, ORDER_STATUS_TRANSITIONS, formatINR } from "@/lib/format";
import { useDialogA11y } from "@/lib/use-dialog-a11y";
import type {
  Category,
  ColorOption,
  Coupon,
  Order,
  OrderStatus,
  PaymentStatus,
  Product,
  SalesStats,
  SizeCode,
} from "@/types";

interface AdminDashboardClientProps {
  initialStats: SalesStats;
  initialProducts: Product[];
  initialOrders: Order[];
  initialCoupons: Coupon[];
  categories: Category[];
}

type AdminTab = "overview" | "products" | "orders" | "coupons";

const COLLECTION_OPTIONS = [
  "New Arrivals",
  "Best Sellers",
  "T-Shirts",
  "Oversized Tees",
  "Hoodies",
  "Bottomwear",
  "Outerwear",
];

const ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
  "expired",
];

const PAYMENT_STATUSES: PaymentStatus[] = [
  "pending",
  "paid",
  "failed",
  "refunded",
];

export function AdminDashboardClient({
  initialStats,
  initialProducts,
  initialOrders,
  initialCoupons,
  categories,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const { logout } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState<AdminTab>("overview");
  const [stats, setStats] = useState<SalesStats>(initialStats);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [coupons, setCoupons] = useState<Coupon[]>(initialCoupons);

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [pName, setPName] = useState("");
  const [pSubtitle, setPSubtitle] = useState("");
  const [pDescription, setPDescription] = useState("");
  const [pFabricInfo, setPFabricInfo] = useState("");
  const [pFitInfo, setPFitInfo] = useState("");
  const [pPrice, setPPrice] = useState("2499");
  const [pComparePrice, setPComparePrice] = useState("");
  const [pCategorySlug, setPCategorySlug] = useState("oversized-tees");
  const [pCollections, setPCollections] = useState<string[]>(["New Arrivals"]);
  const [pImages, setPImages] = useState<string[]>(["/images/tee-black.webp"]);
  const [pImageUrlInput, setPImageUrlInput] = useState("");
  const [pSizes, setPSizes] = useState<SizeCode[]>([...ALL_SIZES]);
  const [pColors, setPColors] = useState<ColorOption[]>([
    { name: "Obsidian Black", hex: "#0E0E0E" },
  ]);
  const [newColorName, setNewColorName] = useState("");
  const [newColorHex, setNewColorHex] = useState("#2A2B2D");
  const [pStockByVariant, setPStockByVariant] = useState<Record<string, number>>(
    {}
  );
  const [pDefaultStock, setPDefaultStock] = useState("10");
  const [pFeatured, setPFeatured] = useState(true);
  const [pTrending, setPTrending] = useState(true);
  const [pIsActive, setPIsActive] = useState(true);
  const [savingProduct, setSavingProduct] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [cCode, setCCode] = useState("");
  const [cType, setCType] = useState<"percentage" | "fixed">("percentage");
  const [cValue, setCValue] = useState("15");
  const [cMinOrder, setCMinOrder] = useState("2499");
  const [cMaxUses, setCMaxUses] = useState("200");

  const [orderFilter, setOrderFilter] = useState<string>("all");

  const productModalRef = useRef<HTMLDivElement>(null);
  useDialogA11y(productModalOpen, productModalRef, () =>
    setProductModalOpen(false)
  );

  const reloadAdminData = async () => {
    const [statsRes, prodRes, ordRes, coupRes] = await Promise.all([
      fetch("/api/admin/stats", { cache: "no-store" }),
      fetch("/api/products?includeInactive=true", { cache: "no-store" }),
      fetch("/api/orders", { cache: "no-store" }),
      fetch("/api/coupons", { cache: "no-store" }),
    ]);
    if (statsRes.ok) {
      const s = (await statsRes.json()) as { stats: SalesStats };
      setStats(s.stats);
    }
    if (prodRes.ok) {
      const p = (await prodRes.json()) as { products: Product[] };
      setProducts(p.products);
    }
    if (ordRes.ok) {
      const o = (await ordRes.json()) as { orders: Order[] };
      setOrders(o.orders);
    }
    if (coupRes.ok) {
      const c = (await coupRes.json()) as { coupons: Coupon[] };
      setCoupons(c.coupons);
    }
  };

  const openCreateProduct = () => {
    setEditingProduct(null);
    setPName("");
    setPSubtitle("280 GSM Combed Organic Cotton");
    setPDescription("");
    setPFabricInfo("100% Combed Organic Cotton • 280 GSM");
    setPFitInfo("Boxy relaxed streetwear cut.");
    setPPrice("2799");
    setPComparePrice("");
    setPCategorySlug("oversized-tees");
    setPCollections(["New Arrivals"]);
    setPImages(["/images/tee-black.webp"]);
    setPSizes([...ALL_SIZES]);
    setPColors([{ name: "Obsidian Black", hex: "#0E0E0E" }]);
    setPStockByVariant({});
    setPDefaultStock("10");
    setPFeatured(true);
    setPTrending(true);
    setPIsActive(true);
    setProductModalOpen(true);
  };

  const openEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setPName(prod.name);
    setPSubtitle(prod.subtitle);
    setPDescription(prod.description);
    setPFabricInfo(prod.fabricInfo);
    setPFitInfo(prod.fitInfo);
    setPPrice(String(prod.price));
    setPComparePrice(prod.compareAtPrice ? String(prod.compareAtPrice) : "");
    setPCategorySlug(prod.categorySlug);
    setPCollections(prod.collectionTags);
    setPImages(prod.images.length ? prod.images : ["/images/tee-black.webp"]);
    setPSizes(prod.sizes);
    setPColors(prod.colors);
    setPStockByVariant(prod.stockByVariant);
    setPDefaultStock("10");
    setPFeatured(prod.featured);
    setPTrending(prod.trending);
    setPIsActive(prod.isActive);
    setProductModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        showToast(data.error || "Upload failed.", "error");
        return;
      }
      setPImages((prev) => [...prev, data.url!]);
      showToast("Product image uploaded & sanitized.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pSizes.length || !pColors.length) {
      showToast("Select at least one size and one color.", "error");
      return;
    }
    setSavingProduct(true);
    try {
      const payload = {
        name: pName,
        subtitle: pSubtitle,
        description: pDescription,
        fabricInfo: pFabricInfo,
        fitInfo: pFitInfo,
        price: Number(pPrice),
        compareAtPrice: pComparePrice ? Number(pComparePrice) : null,
        categorySlug: pCategorySlug,
        collectionTags: pCollections,
        images: pImages,
        colors: pColors,
        sizes: pSizes,
        stockByVariant: pStockByVariant,
        defaultStockPerVariant: Number(pDefaultStock || 10),
        featured: pFeatured,
        trending: pTrending,
        isActive: pIsActive,
      };

      const url = editingProduct
        ? `/api/products/${editingProduct.id}`
        : "/api/products";
      const method = editingProduct ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        showToast(data.error || "Failed to save product.", "error");
        return;
      }
      showToast(editingProduct ? "Product updated." : "Product created.");
      setProductModalOpen(false);
      await reloadAdminData();
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (prod: Product) => {
    if (!confirm(`Delete "${prod.name}" permanently?`)) return;
    const res = await fetch(`/api/products/${prod.id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Product deleted.");
      await reloadAdminData();
    } else {
      showToast("Could not delete product.", "error");
    }
  };

  const handleQuickStockAdjust = async (prod: Product, newQtyEach: number) => {
    const updatedMap: Record<string, number> = {};
    for (const c of prod.colors) {
      for (const s of prod.sizes) {
        updatedMap[`${c.name}-${s}`] = Math.max(0, newQtyEach);
      }
    }
    const res = await fetch(`/api/products/${prod.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stockByVariant: updatedMap }),
    });
    if (res.ok) {
      showToast(`Stock updated for ${prod.name}.`);
      await reloadAdminData();
    }
  };

  const handleOrderUpdate = async (
    orderId: string,
    orderStatus: OrderStatus,
    paymentStatus: PaymentStatus
  ) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderStatus, paymentStatus }),
    });
    const data = (await res.json()) as { error?: string };
    if (res.ok) {
      showToast("Order updated.");
      await reloadAdminData();
    } else {
      showToast(data.error || "Failed to update order.", "error");
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: cCode,
        discountType: cType,
        discountValue: Number(cValue),
        minOrderAmount: Number(cMinOrder),
        maxUses: cMaxUses ? Number(cMaxUses) : null,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      showToast(data.error || "Failed to create coupon.", "error");
      return;
    }
    setCCode("");
    showToast("Coupon created.");
    await reloadAdminData();
  };

  const handleToggleCoupon = async (coupon: Coupon) => {
    const res = await fetch(`/api/coupons/${coupon.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !coupon.isActive }),
    });
    if (res.ok) {
      showToast(
        `Coupon ${coupon.code} ${!coupon.isActive ? "activated" : "paused"}.`
      );
      await reloadAdminData();
    }
  };

  const handleDeleteCoupon = async (coupon: Coupon) => {
    const res = await fetch(`/api/coupons/${coupon.id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Coupon deleted.");
      await reloadAdminData();
    }
  };

  const filteredOrders =
    orderFilter === "all"
      ? orders
      : orders.filter((o) => o.orderStatus === orderFilter);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14 space-y-8">
      {/* Admin Header */}
      <div className="pb-6 border-b border-obsidian/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.26em] text-espresso font-semibold mb-1">
            XYZ Brand Control Center
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight">
            Admin Studio
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={openCreateProduct}
            className="px-5 py-2.5 bg-obsidian text-bone text-[11px] uppercase tracking-[0.2em] font-medium inline-flex items-center gap-2 hover:bg-charcoal"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Garment</span>
          </button>
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.refresh();
            }}
            className="px-4 py-2.5 border border-obsidian/30 text-[11px] uppercase tracking-[0.18em] inline-flex items-center gap-2 hover:border-obsidian"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-obsidian/10 pb-4 overflow-x-auto">
        {[
          { id: "overview" as AdminTab, label: "Sales Overview", icon: BarChart3 },
          {
            id: "products" as AdminTab,
            label: `Products (${products.length})`,
            icon: Package,
          },
          {
            id: "orders" as AdminTab,
            label: `Orders (${orders.length})`,
            icon: ShoppingCart,
          },
          {
            id: "coupons" as AdminTab,
            label: `Coupons (${coupons.length})`,
            icon: Tag,
          },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-5 py-2.5 text-[11px] uppercase tracking-[0.2em] font-medium border inline-flex items-center gap-2 shrink-0 transition-colors ${
                active
                  ? "bg-obsidian text-bone border-obsidian"
                  : "border-obsidian/25 text-obsidian/80 hover:border-obsidian"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {tab === "overview" && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="border border-obsidian/15 bg-stone/35 p-6">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#57524B]">
                Gross Revenue
              </p>
              <p className="font-display text-2xl sm:text-3xl font-bold mt-2 tabular-nums">
                {formatINR(stats.totalRevenue)}
              </p>
              <p className="text-[11px] text-[#57524B] mt-1">
                Avg Order: {formatINR(stats.averageOrderValue)}
              </p>
            </div>
            <div className="border border-obsidian/15 bg-stone/35 p-6">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#57524B]">
                Total Orders
              </p>
              <p className="font-display text-2xl sm:text-3xl font-bold mt-2 tabular-nums">
                {stats.totalOrders}
              </p>
              <p className="text-[11px] text-[#57524B] mt-1">
                {stats.paidOrders} Paid • {stats.pendingOrders} Active
              </p>
            </div>
            <div className="border border-obsidian/15 bg-stone/35 p-6">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#57524B]">
                Catalog Size
              </p>
              <p className="font-display text-2xl sm:text-3xl font-bold mt-2 tabular-nums">
                {stats.totalProducts}
              </p>
              <p className="text-[11px] text-[#57524B] mt-1">
                SKUs across {categories.length} collections
              </p>
            </div>
            <div className="border border-obsidian/15 bg-stone/35 p-6">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#57524B]">
                Low Stock Alert
              </p>
              <p className="font-display text-2xl sm:text-3xl font-bold mt-2 tabular-nums text-espresso">
                {stats.lowStockProducts}
              </p>
              <p className="text-[11px] text-[#57524B] mt-1">
                Products with ≤ 12 total units
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 border border-obsidian/15 p-6 space-y-5">
              <h2 className="text-xs uppercase tracking-[0.22em] font-semibold">
                Revenue By Category
              </h2>
              <div className="space-y-4">
                {stats.revenueByCategory.map((row) => {
                  const maxRev = Math.max(
                    1,
                    ...stats.revenueByCategory.map((r) => r.revenue)
                  );
                  const pct = Math.round((row.revenue / maxRev) * 100);
                  return (
                    <div key={row.category} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="uppercase tracking-wider font-medium">
                          {row.category.replace("-", " ")} ({row.units} pcs)
                        </span>
                        <span className="font-semibold tabular-nums">
                          {formatINR(row.revenue)}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-stone overflow-hidden">
                        <div
                          className="h-full bg-obsidian"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7 border border-obsidian/15 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xs uppercase tracking-[0.22em] font-semibold">
                  Recent Orders
                </h2>
                <button
                  type="button"
                  onClick={() => setTab("orders")}
                  className="text-[11px] uppercase tracking-wider underline"
                >
                  Manage All Orders
                </button>
              </div>
              <div className="divide-y divide-obsidian/10">
                {stats.recentOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="py-3 flex items-center justify-between gap-4 text-xs"
                  >
                    <div>
                      <p className="font-semibold">
                        {ord.orderNumber} — {ord.customerName}
                      </p>
                      <p className="text-[11px] text-[#57524B]">
                        {ord.city}, {ord.state} •{" "}
                        {ord.paymentMethod.toUpperCase()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold tabular-nums">
                        {formatINR(ord.totalAmount)}
                      </p>
                      <p className="text-[10px] uppercase tracking-wider text-espresso">
                        {ord.orderStatus}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PRODUCTS */}
      {tab === "products" && (
        <div className="overflow-x-auto border border-obsidian/15">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-stone/50 border-b border-obsidian/15 text-[10px] uppercase tracking-[0.2em]">
              <tr>
                <th className="p-4">Garment</th>
                <th className="p-4">Category</th>
                <th className="p-4">Price</th>
                <th className="p-4">Total Stock</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-obsidian/10">
              {products.map((prod) => (
                <tr key={prod.id} className="hover:bg-stone/20">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={prod.images[0] || "/images/tee-black.webp"}
                        alt={prod.name}
                        className="w-11 h-14 object-cover border border-obsidian/10 shrink-0"
                      />
                      <div>
                        <p className="font-semibold text-obsidian">{prod.name}</p>
                        <p className="text-[11px] text-[#57524B]">
                          {prod.colors.length} colors • {prod.sizes.join(", ")}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 uppercase tracking-wider text-[11px]">
                    {prod.categorySlug.replace("-", " ")}
                  </td>
                  <td className="p-4 tabular-nums">
                    <span className="font-semibold">{formatINR(prod.price)}</span>
                    {prod.compareAtPrice && (
                      <span className="block text-[10px] text-[#57524B] line-through">
                        {formatINR(prod.compareAtPrice)}
                      </span>
                    )}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-semibold tabular-nums ${
                          prod.totalStock === 0
                            ? "text-red-700"
                            : prod.totalStock <= 12
                            ? "text-espresso"
                            : ""
                        }`}
                      >
                        {prod.totalStock} units
                      </span>
                      <button
                        type="button"
                        onClick={() => handleQuickStockAdjust(prod, 15)}
                        className="px-2 py-0.5 border border-obsidian/25 text-[10px] hover:bg-obsidian hover:text-bone"
                      >
                        Restock
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuickStockAdjust(prod, 0)}
                        className="px-2 py-0.5 border border-obsidian/25 text-[10px] hover:bg-obsidian hover:text-bone"
                      >
                        Zero
                      </button>
                    </div>
                  </td>
                  <td className="p-4">
                    <span
                      className={`px-2 py-1 text-[10px] uppercase tracking-wider font-medium ${
                        prod.isActive
                          ? "bg-obsidian text-bone"
                          : "bg-stone text-obsidian/80"
                      }`}
                    >
                      {prod.isActive ? "Active" : "Hidden"}
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => openEditProduct(prod)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 border border-obsidian/30 hover:bg-obsidian hover:text-bone transition-colors"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(prod)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-red-800/35 text-red-800 hover:bg-red-800 hover:text-white transition-colors"
                      aria-label={`Delete ${prod.name}`}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 3: ORDERS */}
      {tab === "orders" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {["all", ...ORDER_STATUSES].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setOrderFilter(st)}
                className={`px-3.5 py-1.5 text-[10px] uppercase tracking-[0.18em] border ${
                  orderFilter === st
                    ? "bg-obsidian text-bone border-obsidian"
                    : "border-obsidian/25 text-obsidian/80"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const allowedNext = [
                order.orderStatus,
                ...ORDER_STATUS_TRANSITIONS[order.orderStatus],
              ];
              return (
                <div
                  key={order.id}
                  className="border border-obsidian/15 bg-canvas p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-obsidian/10">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-sm font-bold">
                          {order.orderNumber}
                        </span>
                        <span className="text-xs text-[#57524B]">
                          {new Date(order.createdAt).toLocaleString("en-IN")}
                        </span>
                      </div>
                      <p className="text-xs text-obsidian/80 mt-1">
                        <strong>{order.customerName}</strong> •{" "}
                        {order.customerEmail} • {order.customerPhone}
                      </p>
                      <p className="text-[11px] text-[#57524B]">
                        {order.shippingAddress}, {order.city}, {order.state} —{" "}
                        {order.pinCode}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <div>
                        <label
                          htmlFor={`ord-status-${order.id}`}
                          className="block text-[9px] uppercase tracking-wider text-[#57524B] mb-1"
                        >
                          Order Status
                        </label>
                        <select
                          id={`ord-status-${order.id}`}
                          value={order.orderStatus}
                          onChange={(e) =>
                            handleOrderUpdate(
                              order.id,
                              e.target.value as OrderStatus,
                              order.paymentStatus
                            )
                          }
                          className="border border-obsidian/30 bg-canvas px-2.5 py-1.5 text-xs uppercase outline-none"
                        >
                          {allowedNext.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor={`pay-status-${order.id}`}
                          className="block text-[9px] uppercase tracking-wider text-[#57524B] mb-1"
                        >
                          Payment ({order.paymentMethod.toUpperCase()})
                        </label>
                        <select
                          id={`pay-status-${order.id}`}
                          value={order.paymentStatus}
                          onChange={(e) =>
                            handleOrderUpdate(
                              order.id,
                              order.orderStatus,
                              e.target.value as PaymentStatus
                            )
                          }
                          className="border border-obsidian/30 bg-canvas px-2.5 py-1.5 text-xs uppercase outline-none"
                        >
                          {PAYMENT_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="text-right pl-2">
                        <p className="text-[9px] uppercase tracking-wider text-[#57524B]">
                          Total
                        </p>
                        <p className="text-sm font-bold tabular-nums">
                          {formatINR(order.totalAmount)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    {order.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2.5 border border-obsidian/10 bg-stone/30 px-3 py-2 text-xs"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-8 h-10 object-cover"
                        />
                        <div>
                          <p className="font-medium">{item.name}</p>
                          <p className="text-[11px] text-[#57524B]">
                            {item.color} / {item.size} × {item.quantity} (
                            {formatINR(item.unitPrice)})
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: COUPONS */}
      {tab === "coupons" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleCreateCoupon}
            className="lg:col-span-4 border border-obsidian/15 bg-stone/30 p-6 space-y-4 h-fit"
          >
            <h2 className="text-xs uppercase tracking-[0.22em] font-semibold">
              Create Discount Coupon
            </h2>
            <div>
              <label
                htmlFor="coupon-code-input"
                className="block text-[10px] uppercase tracking-wider text-[#57524B] mb-1"
              >
                Code *
              </label>
              <input
                id="coupon-code-input"
                type="text"
                required
                value={cCode}
                onChange={(e) => setCCode(e.target.value.toUpperCase())}
                placeholder="DROP04"
                className="w-full bg-canvas border border-obsidian/30 px-3 py-2 text-xs uppercase outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="coupon-type-select"
                  className="block text-[10px] uppercase tracking-wider text-[#57524B] mb-1"
                >
                  Type
                </label>
                <select
                  id="coupon-type-select"
                  value={cType}
                  onChange={(e) =>
                    setCType(e.target.value as "percentage" | "fixed")
                  }
                  className="w-full bg-canvas border border-obsidian/30 px-3 py-2 text-xs outline-none"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed (₹)</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="coupon-val-input"
                  className="block text-[10px] uppercase tracking-wider text-[#57524B] mb-1"
                >
                  Value *
                </label>
                <input
                  id="coupon-val-input"
                  type="number"
                  required
                  min={1}
                  value={cValue}
                  onChange={(e) => setCValue(e.target.value)}
                  className="w-full bg-canvas border border-obsidian/30 px-3 py-2 text-xs outline-none"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="coupon-min-input"
                  className="block text-[10px] uppercase tracking-wider text-[#57524B] mb-1"
                >
                  Min Order (₹)
                </label>
                <input
                  id="coupon-min-input"
                  type="number"
                  min={0}
                  value={cMinOrder}
                  onChange={(e) => setCMinOrder(e.target.value)}
                  className="w-full bg-canvas border border-obsidian/30 px-3 py-2 text-xs outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="coupon-uses-input"
                  className="block text-[10px] uppercase tracking-wider text-[#57524B] mb-1"
                >
                  Max Uses
                </label>
                <input
                  id="coupon-uses-input"
                  type="number"
                  min={1}
                  value={cMaxUses}
                  onChange={(e) => setCMaxUses(e.target.value)}
                  className="w-full bg-canvas border border-obsidian/30 px-3 py-2 text-xs outline-none"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-obsidian text-bone text-[11px] uppercase tracking-[0.2em] font-semibold"
            >
              Create Coupon
            </button>
          </form>

          <div className="lg:col-span-8 border border-obsidian/15 overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="bg-stone/50 border-b border-obsidian/15 text-[10px] uppercase tracking-[0.2em]">
                <tr>
                  <th className="p-4">Code</th>
                  <th className="p-4">Discount</th>
                  <th className="p-4">Min Order</th>
                  <th className="p-4">Usage</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-obsidian/10">
                {coupons.map((c) => (
                  <tr key={c.id}>
                    <td className="p-4 font-bold tracking-wider">{c.code}</td>
                    <td className="p-4">
                      {c.discountType === "percentage"
                        ? `${c.discountValue}% OFF`
                        : `${formatINR(c.discountValue)} OFF`}
                    </td>
                    <td className="p-4 tabular-nums">
                      {formatINR(c.minOrderAmount)}
                    </td>
                    <td className="p-4 tabular-nums">
                      {c.usedCount} / {c.maxUses ?? "∞"}
                    </td>
                    <td className="p-4">
                      <button
                        type="button"
                        onClick={() => handleToggleCoupon(c)}
                        className={`px-2.5 py-1 text-[10px] uppercase tracking-wider font-medium ${
                          c.isActive
                            ? "bg-obsidian text-bone"
                            : "bg-stone text-obsidian/80"
                        }`}
                      >
                        {c.isActive ? "Active" : "Paused"}
                      </button>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteCoupon(c)}
                        className="p-1.5 text-red-800 hover:bg-red-800 hover:text-white border border-red-800/35"
                        aria-label={`Delete coupon ${c.code}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ADD / EDIT PRODUCT MODAL */}
      {productModalOpen && (
        <div
          className="fixed inset-0 z-[90] bg-obsidian/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setProductModalOpen(false)}
        >
          <div
            ref={productModalRef}
            role="dialog"
            aria-modal="true"
            aria-label={editingProduct ? "Edit Garment" : "Add New Garment"}
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            className="bg-canvas border border-obsidian/20 w-full max-w-3xl max-h-[92vh] overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-6"
          >
            <div className="flex items-center justify-between pb-4 border-b border-obsidian/10">
              <h2 className="font-display text-xl font-bold uppercase">
                {editingProduct ? "Edit Garment" : "Add New Garment"}
              </h2>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                aria-label="Close product editor"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="prod-name"
                    className="block text-[10px] uppercase tracking-wider text-[#57524B] mb-1"
                  >
                    Product Name *
                  </label>
                  <input
                    id="prod-name"
                    type="text"
                    required
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    placeholder="XYZ 11 Heavyweight Zip Hoodie — Onyx"
                    className="w-full border border-obsidian/30 px-3 py-2.5 outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="prod-subtitle"
                    className="block text-[10px] uppercase tracking-wider text-[#57524B] mb-1"
                  >
                    Subtitle / Fabric Weight
                  </label>
                  <input
                    id="prod-subtitle"
                    type="text"
                    value={pSubtitle}
                    onChange={(e) => setPSubtitle(e.target.value)}
                    className="w-full border border-obsidian/30 px-3 py-2.5 outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="prod-cat"
                    className="block text-[10px] uppercase tracking-wider text-[#57524B] mb-1"
                  >
                    Category
                  </label>
                  <select
                    id="prod-cat"
                    value={pCategorySlug}
                    onChange={(e) => setPCategorySlug(e.target.value)}
                    className="w-full bg-canvas border border-obsidian/30 px-3 py-2.5 outline-none"
                  >
                    {categories
                      .filter(
                        (c) =>
                          c.slug !== "new-arrivals" && c.slug !== "best-sellers"
                      )
                      .map((cat) => (
                        <option key={cat.id} value={cat.slug}>
                          {cat.name}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="prod-price"
                    className="block text-[10px] uppercase tracking-wider text-[#57524B] mb-1"
                  >
                    Price (INR ₹) *
                  </label>
                  <input
                    id="prod-price"
                    type="number"
                    required
                    min={1}
                    value={pPrice}
                    onChange={(e) => setPPrice(e.target.value)}
                    className="w-full border border-obsidian/30 px-3 py-2.5 outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="prod-compare"
                    className="block text-[10px] uppercase tracking-wider text-[#57524B] mb-1"
                  >
                    Compare At Price (Optional Sale Badge)
                  </label>
                  <input
                    id="prod-compare"
                    type="number"
                    min={0}
                    value={pComparePrice}
                    onChange={(e) => setPComparePrice(e.target.value)}
                    placeholder="Leave blank if not on sale"
                    className="w-full border border-obsidian/30 px-3 py-2.5 outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="prod-desc"
                  className="block text-[10px] uppercase tracking-wider text-[#57524B] mb-1"
                >
                  Description *
                </label>
                <textarea
                  id="prod-desc"
                  required
                  rows={3}
                  value={pDescription}
                  onChange={(e) => setPDescription(e.target.value)}
                  className="w-full border border-obsidian/30 px-3 py-2.5 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="prod-fabric"
                    className="block text-[10px] uppercase tracking-wider text-[#57524B] mb-1"
                  >
                    Fabric Details
                  </label>
                  <input
                    id="prod-fabric"
                    type="text"
                    value={pFabricInfo}
                    onChange={(e) => setPFabricInfo(e.target.value)}
                    className="w-full border border-obsidian/30 px-3 py-2 outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="prod-fit"
                    className="block text-[10px] uppercase tracking-wider text-[#57524B] mb-1"
                  >
                    Fit Notes
                  </label>
                  <input
                    id="prod-fit"
                    type="text"
                    value={pFitInfo}
                    onChange={(e) => setPFitInfo(e.target.value)}
                    className="w-full border border-obsidian/30 px-3 py-2 outline-none"
                  />
                </div>
              </div>

              {/* Images & Upload */}
              <div className="space-y-2.5 border-t border-obsidian/10 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase tracking-wider text-[#57524B] font-semibold">
                    Product Images
                  </span>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-obsidian text-[10px] uppercase tracking-wider cursor-pointer hover:bg-obsidian hover:text-bone transition-colors">
                    <Upload className="w-3 h-3" />
                    <span>{uploadingImage ? "Uploading..." : "Upload Image"}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap gap-2">
                  {pImages.map((img, i) => (
                    <div
                      key={img + i}
                      className="relative w-16 h-20 border border-obsidian/20"
                    >
                      <img
                        src={img}
                        alt={`Product preview ${i + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setPImages((prev) => prev.filter((_, idx) => idx !== i))
                        }
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-obsidian text-bone rounded-full flex items-center justify-center"
                        aria-label="Remove image"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  <label htmlFor="prod-img-url" className="sr-only">
                    Image URL
                  </label>
                  <input
                    id="prod-img-url"
                    type="text"
                    value={pImageUrlInput}
                    onChange={(e) => setPImageUrlInput(e.target.value)}
                    placeholder="/images/tee-sand.webp or HTTPS image URL"
                    className="flex-1 border border-obsidian/30 px-3 py-2 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!pImageUrlInput.trim()) return;
                      setPImages((prev) => [...prev, pImageUrlInput.trim()]);
                      setPImageUrlInput("");
                    }}
                    className="px-3 py-2 border border-obsidian/30 inline-flex items-center gap-1 hover:bg-obsidian hover:text-bone"
                  >
                    <ImagePlus className="w-3.5 h-3.5" />
                    <span>Add URL</span>
                  </button>
                </div>
              </div>

              {/* Sizes */}
              <div className="space-y-2 border-t border-obsidian/10 pt-4">
                <span className="block text-[10px] uppercase tracking-wider text-[#57524B] font-semibold">
                  Available Sizes
                </span>
                <div className="flex flex-wrap gap-2">
                  {ALL_SIZES.map((sz) => {
                    const active = pSizes.includes(sz);
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() =>
                          setPSizes((prev) =>
                            active ? prev.filter((x) => x !== sz) : [...prev, sz]
                          )
                        }
                        className={`px-3 py-1.5 border text-xs ${
                          active
                            ? "bg-obsidian text-bone border-obsidian"
                            : "border-obsidian/25 text-obsidian/75"
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Colors */}
              <div className="space-y-2.5 border-t border-obsidian/10 pt-4">
                <span className="block text-[10px] uppercase tracking-wider text-[#57524B] font-semibold">
                  Color Options
                </span>
                <div className="flex flex-wrap gap-2">
                  {pColors.map((col, idx) => (
                    <div
                      key={col.name + idx}
                      className="flex items-center gap-2 border border-obsidian/20 px-2.5 py-1.5"
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-obsidian/20"
                        style={{ backgroundColor: col.hex }}
                      />
                      <span>{col.name}</span>
                      <button
                        type="button"
                        aria-label={`Remove color ${col.name}`}
                        onClick={() =>
                          setPColors((prev) => prev.filter((_, i) => i !== idx))
                        }
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 items-center">
                  <label htmlFor="new-color-name" className="sr-only">
                    New color name
                  </label>
                  <input
                    id="new-color-name"
                    type="text"
                    value={newColorName}
                    onChange={(e) => setNewColorName(e.target.value)}
                    placeholder="Color name (e.g. Warm Sand)"
                    className="border border-obsidian/30 px-3 py-1.5 outline-none"
                  />
                  <label htmlFor="new-color-hex" className="sr-only">
                    Color picker
                  </label>
                  <input
                    id="new-color-hex"
                    type="color"
                    value={newColorHex}
                    onChange={(e) => setNewColorHex(e.target.value)}
                    className="w-9 h-8 border border-obsidian/30 cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newColorName.trim()) return;
                      setPColors((prev) => [
                        ...prev,
                        { name: newColorName.trim(), hex: newColorHex },
                      ]);
                      setNewColorName("");
                    }}
                    className="px-3 py-1.5 border border-obsidian/30 hover:bg-obsidian hover:text-bone"
                  >
                    Add Color
                  </button>
                </div>
              </div>

              {/* Stock & Collections */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-obsidian/10 pt-4">
                <div>
                  <label
                    htmlFor="prod-default-stock"
                    className="block text-[10px] uppercase tracking-wider text-[#57524B] mb-1"
                  >
                    Default Stock Per Size/Color
                  </label>
                  <input
                    id="prod-default-stock"
                    type="number"
                    min={0}
                    value={pDefaultStock}
                    onChange={(e) => {
                      setPDefaultStock(e.target.value);
                      const qty = Number(e.target.value || 0);
                      const next: Record<string, number> = {};
                      for (const c of pColors) {
                        for (const s of pSizes) {
                          next[`${c.name}-${s}`] = qty;
                        }
                      }
                      setPStockByVariant(next);
                    }}
                    className="w-full border border-obsidian/30 px-3 py-2 outline-none"
                  />
                </div>
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-[#57524B] mb-1">
                    Collection Placement
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {COLLECTION_OPTIONS.map((tag) => {
                      const active = pCollections.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() =>
                            setPCollections((prev) =>
                              active
                                ? prev.filter((x) => x !== tag)
                                : [...prev, tag]
                            )
                          }
                          className={`px-2 py-1 text-[10px] border ${
                            active
                              ? "bg-obsidian text-bone border-obsidian"
                              : "border-obsidian/25 text-obsidian/75"
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-5 pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pTrending}
                    onChange={(e) => setPTrending(e.target.checked)}
                    className="accent-obsidian"
                  />
                  <span>Show in Trending Grid</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pFeatured}
                    onChange={(e) => setPFeatured(e.target.checked)}
                    className="accent-obsidian"
                  />
                  <span>Featured Piece</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pIsActive}
                    onChange={(e) => setPIsActive(e.target.checked)}
                    className="accent-obsidian"
                  />
                  <span>Visible on Storefront</span>
                </label>
              </div>

              {pColors.length > 0 && pSizes.length > 0 && (
                <div className="border-t border-obsidian/10 pt-4 space-y-2">
                  <span className="block text-[10px] uppercase tracking-wider text-[#57524B] font-semibold">
                    Per-Variant Stock Matrix (Color × Size)
                  </span>
                  <div className="overflow-x-auto border border-obsidian/15">
                    <table className="w-full text-[11px] text-left border-collapse">
                      <thead className="bg-stone/40 border-b border-obsidian/10">
                        <tr>
                          <th className="p-2">Color</th>
                          {pSizes.map((sz) => (
                            <th key={sz} className="p-2 text-center">
                              {sz}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-obsidian/10">
                        {pColors.map((col) => (
                          <tr key={col.name}>
                            <td className="p-2 font-medium whitespace-nowrap">
                              {col.name}
                            </td>
                            {pSizes.map((sz) => {
                              const k = `${col.name}-${sz}`;
                              const val =
                                typeof pStockByVariant[k] === "number"
                                  ? pStockByVariant[k]
                                  : Number(pDefaultStock || 10);
                              return (
                                <td key={k} className="p-1.5 text-center">
                                  <input
                                    type="number"
                                    min={0}
                                    aria-label={`Stock for ${col.name} ${sz}`}
                                    value={val}
                                    onChange={(e) =>
                                      setPStockByVariant((prev) => ({
                                        ...prev,
                                        [k]: Math.max(
                                          0,
                                          Number(e.target.value || 0)
                                        ),
                                      }))
                                    }
                                    className="w-12 border border-obsidian/25 px-1 py-1 text-center tabular-nums outline-none focus:border-obsidian"
                                  />
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-obsidian/10 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="px-5 py-2.5 border border-obsidian/30 text-[11px] uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="px-7 py-2.5 bg-obsidian text-bone text-[11px] uppercase tracking-[0.2em] font-semibold disabled:opacity-50"
                >
                  {savingProduct
                    ? "Saving..."
                    : editingProduct
                    ? "Save Changes"
                    : "Create Garment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
