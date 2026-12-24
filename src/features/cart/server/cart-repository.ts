import "server-only";

import { and, asc, eq, lt, sql } from "drizzle-orm";
import type { Product } from "@/features/catalog/fixtures";
import { toProduct } from "@/features/catalog/server/catalog-repository";
import { brands, cartItems, carts, products } from "@/server/db/schema";
import { getDatabase } from "@/server/db/client";

export type CartLine = { product: Product; quantity: number };
export type CartSnapshot = { items: CartLine[]; itemCount: number };

async function ensureCart(sessionId: string) {
  const database = await getDatabase();
  const now = new Date();
  await database.delete(carts).where(and(eq(carts.id, sessionId), lt(carts.expiresAt, now)));
  await database
    .insert(carts)
    .values({ id: sessionId, expiresAt: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000) })
    .onConflictDoUpdate({
      target: carts.id,
      set: { expiresAt: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000), updatedAt: now },
    });
}

export async function readCart(sessionId: string): Promise<CartSnapshot> {
  const database = await getDatabase();
  await ensureCart(sessionId);
  const rows = await database
    .select({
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
      quantity: cartItems.quantity,
    })
    .from(cartItems)
    .innerJoin(products, eq(cartItems.productId, products.id))
    .innerJoin(brands, eq(products.brandId, brands.id))
    .where(and(eq(cartItems.cartId, sessionId), eq(products.isActive, true)))
    .orderBy(asc(cartItems.createdAt));

  const items = rows.map(({ quantity, ...record }) => ({ product: toProduct(record), quantity }));
  return { items, itemCount: items.reduce((total, item) => total + item.quantity, 0) };
}

export async function addCartItem(sessionId: string, slug: string, quantity: number): Promise<CartSnapshot | null> {
  const database = await getDatabase();
  const productWasAdded = await database.transaction(async (transaction) => {
    const now = new Date();
    await transaction.delete(carts).where(and(eq(carts.id, sessionId), lt(carts.expiresAt, now)));
    await transaction
      .insert(carts)
      .values({ id: sessionId, expiresAt: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000) })
      .onConflictDoUpdate({
        target: carts.id,
        set: { expiresAt: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000), updatedAt: now },
      });

    const [product] = await transaction
      .select({ id: products.id })
      .from(products)
      .where(and(eq(products.slug, slug), eq(products.isActive, true)))
      .limit(1);
    if (!product) return false;

    await transaction
      .insert(cartItems)
      .values({ cartId: sessionId, productId: product.id, quantity })
      .onConflictDoUpdate({
        target: [cartItems.cartId, cartItems.productId],
        set: {
          quantity: sql`case when ${cartItems.quantity} + ${quantity} > 99 then 99 else ${cartItems.quantity} + ${quantity} end`,
          updatedAt: new Date(),
        },
      });

    return true;
  });
  return productWasAdded ? readCart(sessionId) : null;
}

export async function removeCartItem(sessionId: string, slug: string): Promise<CartSnapshot> {
  const database = await getDatabase();
  await database
    .delete(cartItems)
    .where(
      and(
        eq(cartItems.cartId, sessionId),
        eq(cartItems.productId, sql`(select ${products.id} from ${products} where ${products.slug} = ${slug})`),
      ),
    );
  return readCart(sessionId);
}
