import { bestSellers, bundles, newArrivals } from "../src/features/catalog/fixtures";
import { brands, products, productShelves } from "../src/server/db/schema";

import { openDatabase } from "../src/server/db/database";

let closeDatabase: (() => Promise<void>) | undefined;

function slugify(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function amountsInMinorUnits(value: string | undefined): number[] {
  if (!value) return [];
  return (value.match(/[0-9][0-9,]*(?:\.[0-9]{1,2})?/g) ?? [])
    .map((amount) => Math.round(Number(amount.replaceAll(",", "")) * 100));
}

function productSlug(href: string): string {
  const segments = href.split("/").filter(Boolean);
  const slug = segments.at(-1);
  if (!slug || segments.at(-2) !== "product") throw new Error(`Unexpected product route: ${href}`);
  return slug;
}

const seedEntries = [
  ...bundles.map((product, position) => ({ product, shelf: "bundles", position })),
  ...bestSellers.map((product, position) => ({ product, shelf: "best-sellers", position })),
  ...newArrivals.map((product, position) => ({ product, shelf: "new-arrivals", position })),
];

async function seedCatalog() {
  const { database, close } = await openDatabase();
  closeDatabase = close;
  const brandNames = [...new Set(seedEntries.map(({ product }) => product.brand))];
  for (const name of brandNames) {
    const slug = slugify(name) || `brand-${brandNames.indexOf(name) + 1}`;
    await database.insert(brands).values({ slug, name }).onConflictDoUpdate({
      target: brands.slug,
      set: { name },
    });
  }

  const savedBrands = await database.select({ id: brands.id, slug: brands.slug }).from(brands);
  const brandIdBySlug = new Map(savedBrands.map(({ id, slug }) => [slug, id]));

  for (const { product, shelf, position } of seedEntries) {
    const prices = amountsInMinorUnits(product.price);
    const oldPrices = amountsInMinorUnits(product.oldPrice);
    const priceMinMinor = prices[0];
    const priceMaxMinor = prices.length > 1 ? prices.at(-1) ?? null : null;
    const compareAtMinMinor = oldPrices[0] ?? null;
    const compareAtMaxMinor = oldPrices.length > 1 ? oldPrices.at(-1) ?? null : null;
    const brandId = brandIdBySlug.get(slugify(product.brand));
    if (!priceMinMinor || !brandId) throw new Error(`Missing price or brand for ${product.name}`);

    const [savedProduct] = await database.insert(products).values({
      slug: productSlug(product.href),
      name: product.name,
      brandId,
      imagePath: product.image,
      priceMinMinor,
      priceMaxMinor,
      compareAtMinMinor,
      compareAtMaxMinor,
      discountLabel: product.discount ?? null,
      isVariable: product.variable ?? priceMaxMinor !== null,
      isActive: true,
      updatedAt: new Date(),
    }).onConflictDoUpdate({
      target: products.slug,
      set: {
        name: product.name,
        brandId,
        imagePath: product.image,
        priceMinMinor,
        priceMaxMinor,
        compareAtMinMinor,
        compareAtMaxMinor,
        discountLabel: product.discount ?? null,
        isVariable: product.variable ?? priceMaxMinor !== null,
        isActive: true,
        updatedAt: new Date(),
      },
    }).returning({ id: products.id });

    await database.insert(productShelves).values({ productId: savedProduct.id, shelf, position }).onConflictDoUpdate({
      target: [productShelves.productId, productShelves.shelf],
      set: { position },
    });
  }

  console.log(`Seeded ${seedEntries.length} featured catalog entries.`);
}

seedCatalog()
  .catch((error: unknown) => {
    console.error("Catalog seed failed.", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDatabase?.();
  });
