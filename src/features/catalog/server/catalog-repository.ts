import "server-only";

import { and, asc, eq, or, sql } from "drizzle-orm";
import type { FeaturedProductShelves, Product } from "@/features/catalog/fixtures";
import { brands, products, productShelves } from "@/server/db/schema";
import { getDatabase } from "@/server/db/client";

export type CatalogShelf = "bundles" | "best-sellers" | "new-arrivals";

type CatalogRecord = {
  slug: string;
  name: string;
  brand: string;
  imagePath: string;
  priceMinMinor: number;
  priceMaxMinor: number | null;
  compareAtMinMinor: number | null;
  compareAtMaxMinor: number | null;
  discountLabel: string | null;
  isVariable: boolean;
};

function formatMoney(minorUnits: number): string {
  const whole = Math.floor(minorUnits / 100).toLocaleString("en-US");
  const cents = minorUnits % 100;
  return `${whole}${cents ? `.${cents.toString().padStart(2, "0")}` : ""} EGP`;
}

function formatRange(min: number, max: number | null): string {
  if (max === null || max === min) return formatMoney(min);
  return `${formatMoney(min)} – ${formatMoney(max)}`;
}

export function toProduct(record: CatalogRecord): Product {
  return {
    brand: record.brand,
    name: record.name,
    image: record.imagePath,
    price: formatRange(record.priceMinMinor, record.priceMaxMinor),
    ...(record.compareAtMinMinor === null
      ? {}
      : { oldPrice: formatRange(record.compareAtMinMinor, record.compareAtMaxMinor) }),
    ...(record.discountLabel ? { discount: record.discountLabel } : {}),
    href: `/product/${record.slug}/`,
    variable: record.isVariable,
  };
}

const productSelection = {
  slug: products.slug,
  name: products.name,
  brand: brands.name,
  imagePath: products.imagePath,
  priceMinMinor: products.priceMinMinor,
  priceMaxMinor: products.priceMaxMinor,
  compareAtMinMinor: products.compareAtMinMinor,
  compareAtMaxMinor: products.compareAtMaxMinor,
  discountLabel: products.discountLabel,
  isVariable: products.isVariable,
};

export async function listProducts(options: {
  shelf?: CatalogShelf;
  query?: string;
  limit?: number;
} = {}): Promise<Product[]> {
  const database = await getDatabase();
  const limit = Math.min(Math.max(options.limit ?? 30, 1), 50);
  const query = options.query?.trim();
  const searchCondition = query
    ? or(sql`lower(${products.name}) like lower(${`%${query}%`})`, sql`lower(${brands.name}) like lower(${`%${query}%`})`)
    : undefined;

  if (options.shelf) {
    const conditions = [eq(products.isActive, true), eq(productShelves.shelf, options.shelf)];
    if (searchCondition) conditions.push(searchCondition);
    const rows = await database
      .select(productSelection)
      .from(products)
      .innerJoin(brands, eq(products.brandId, brands.id))
      .innerJoin(productShelves, eq(products.id, productShelves.productId))
      .where(and(...conditions))
      .orderBy(asc(productShelves.position))
      .limit(limit);
    return rows.map(toProduct);
  }

  const conditions = [eq(products.isActive, true)];
  if (searchCondition) conditions.push(searchCondition);
  const rows = await database
    .select(productSelection)
    .from(products)
    .innerJoin(brands, eq(products.brandId, brands.id))
    .where(and(...conditions))
    .orderBy(asc(products.name))
    .limit(limit);
  return rows.map(toProduct);
}

export async function getFeaturedProducts(): Promise<FeaturedProductShelves> {
  const [bundles, bestSellers, newArrivals] = await Promise.all([
    listProducts({ shelf: "bundles", limit: 20 }),
    listProducts({ shelf: "best-sellers", limit: 20 }),
    listProducts({ shelf: "new-arrivals", limit: 20 }),
  ]);
  return { bundles, bestSellers, newArrivals };
}

export async function findProductBySlug(slug: string): Promise<Product | null> {
  const [row] = await (await getDatabase())
    .select(productSelection)
    .from(products)
    .innerJoin(brands, eq(products.brandId, brands.id))
    .where(and(eq(products.slug, slug), eq(products.isActive, true)))
    .limit(1);

  return row ? toProduct(row) : null;
}

export async function findProductRecordBySlug(slug: string) {
  const [row] = await (await getDatabase())
    .select({
      id: products.id,
      ...productSelection,
    })
    .from(products)
    .innerJoin(brands, eq(products.brandId, brands.id))
    .where(and(eq(products.slug, slug), eq(products.isActive, true)))
    .limit(1);

  return row ?? null;
}

