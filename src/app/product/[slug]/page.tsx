import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSiteUrl } from "@/lib/env";
import { getProductBySlugAsync, getRelatedProductsAsync } from "@/lib/repo";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlugAsync(slug, false);
  if (!product) return { title: "Product Not Found" };

  const primaryImage = product.images[0] || "/images/tee-black.webp";
  return {
    title: product.name,
    description: product.description,
    alternates: {
      canonical: `/product/${product.slug}`,
    },
    openGraph: {
      title: `${product.name} | XYZ Atelier`,
      description: product.description,
      images: [{ url: primaryImage, alt: product.name }],
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlugAsync(slug, false);
  if (!product) notFound();

  const related = await getRelatedProductsAsync(product, 4);
  const siteUrl = getSiteUrl();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.slug,
    brand: {
      "@type": "Brand",
      name: "XYZ Atelier",
    },
    image: product.images.map((img) =>
      siteUrl && img.startsWith("/") ? `${siteUrl}${img}` : img
    ),
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: product.price,
      availability:
        product.totalStock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      ...(siteUrl ? { url: `${siteUrl}/product/${product.slug}` } : {}),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailClient product={product} related={related} />
    </>
  );
}
