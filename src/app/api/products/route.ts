import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import {
  createProductAsync,
  listCategoriesAsync,
  listProductsPaginatedAsync,
} from "@/lib/repo";
import { createProductSchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const includeInactiveParam = sp.get("includeInactive") === "true";
    const admin = includeInactiveParam ? await requireAdmin() : null;

    const minPriceRaw = sp.get("minPrice");
    const maxPriceRaw = sp.get("maxPrice");
    const pageRaw = sp.get("page");
    const limitRaw = sp.get("limit");

    const [result, categories] = await Promise.all([
      listProductsPaginatedAsync({
        search: sp.get("search") || undefined,
        category: sp.get("category") || undefined,
        collection: sp.get("collection") || undefined,
        size: sp.get("size") || undefined,
        color: sp.get("color") || undefined,
        minPrice: minPriceRaw ? Number(minPriceRaw) : undefined,
        maxPrice: maxPriceRaw ? Number(maxPriceRaw) : undefined,
        inStockOnly: sp.get("inStock") === "true",
        sort:
          (sp.get("sort") as "newest" | "popularity" | "price-asc" | "price-desc") ||
          "newest",
        includeInactive: Boolean(admin && includeInactiveParam),
        page: pageRaw ? Number(pageRaw) : 1,
        limit: limitRaw ? Number(limitRaw) : 24,
      }),
      listCategoriesAsync(),
    ]);

    return NextResponse.json({
      products: result.products,
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
      categories,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch products." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: "Admin authentication required." },
      { status: 401 }
    );
  }

  try {
    const raw = await req.json();
    const parsed = createProductSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Invalid product payload.",
        },
        { status: 400 }
      );
    }

    const product = await createProductAsync(parsed.data);
    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create product" },
      { status: 400 }
    );
  }
}
