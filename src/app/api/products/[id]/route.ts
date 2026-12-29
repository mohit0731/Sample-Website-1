import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import {
  deleteProductAsync,
  getProductByIdAsync,
  getProductBySlugAsync,
  getRelatedProductsAsync,
  updateProductAsync,
} from "@/lib/repo";
import { updateProductSchema } from "@/lib/validation";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const admin = await requireAdmin();
  const includeInactive = Boolean(admin);

  const product =
    (await getProductByIdAsync(id, includeInactive)) ||
    (await getProductBySlugAsync(id, includeInactive));
  if (!product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  const related = await getRelatedProductsAsync(product, 4);
  return NextResponse.json({ product, related });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: "Admin authentication required." },
      { status: 401 }
    );
  }

  try {
    const { id } = await context.params;
    const raw = await req.json();
    const parsed = updateProductSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Invalid product update payload.",
        },
        { status: 400 }
      );
    }

    const updated = await updateProductAsync(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    return NextResponse.json({ product: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update product" },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: "Admin authentication required." },
      { status: 401 }
    );
  }

  const { id } = await context.params;
  const deleted = await deleteProductAsync(id);
  if (!deleted) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}
