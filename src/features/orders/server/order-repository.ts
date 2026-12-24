import "server-only";

import { randomBytes } from "node:crypto";
import { and, eq, inArray } from "drizzle-orm";
import { databaseProvider } from "@/server/db/provider";
import { getDatabase } from "@/server/db/client";
import { brands, cartItems, orderAddresses, orderItems, orders, products } from "@/server/db/schema";

export type OrderInput = {
  items: { slug: string; quantity: number }[];
  customer: { name: string; email: string; phone: string };
  shippingAddress: {
    line1: string;
    line2?: string;
    city: string;
    governorate: string;
    postalCode?: string;
  };
};

export class OrderProductUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OrderProductUnavailableError";
  }
}

function createOrderNumber(): string {
  const date = new Date().toISOString().slice(0, 10).replaceAll("-", "");
  return `IF-${date}-${randomBytes(4).toString("hex").toUpperCase()}`;
}

export async function createPendingOrder(input: OrderInput, cartSessionId: string) {
  const database = await getDatabase();
  return database.transaction(async (transaction) => {
    const requestedSlugs = input.items.map((item) => item.slug);
    const productQuery = transaction
      .select({
        id: products.id,
        slug: products.slug,
        name: products.name,
        brandName: brands.name,
        imagePath: products.imagePath,
        currency: products.currency,
        priceMinMinor: products.priceMinMinor,
        priceMaxMinor: products.priceMaxMinor,
        isVariable: products.isVariable,
      })
      .from(products)
      .innerJoin(brands, eq(products.brandId, brands.id))
      .where(and(inArray(products.slug, requestedSlugs), eq(products.isActive, true)));
    const productRows = await (databaseProvider() === "postgres"
      ? productQuery.for("update", { of: products })
      : productQuery);

    const productsBySlug = new Map(productRows.map((product) => [product.slug, product]));
    if (productsBySlug.size !== requestedSlugs.length) {
      throw new OrderProductUnavailableError("One or more products are unavailable.");
    }

    const lines = input.items.map((item) => {
      const product = productsBySlug.get(item.slug);
      if (!product) throw new OrderProductUnavailableError("One or more products are unavailable.");
      if (product.isVariable || (product.priceMaxMinor !== null && product.priceMaxMinor !== product.priceMinMinor)) {
        throw new OrderProductUnavailableError(`A confirmed variant price is required for ${product.name}.`);
      }
      return {
        product,
        quantity: item.quantity,
        lineTotalMinor: product.priceMinMinor * item.quantity,
      };
    });

    const subtotalMinor = lines.reduce((sum, line) => sum + line.lineTotalMinor, 0);
    if (!Number.isSafeInteger(subtotalMinor) || subtotalMinor > 2_147_483_647) {
      throw new OrderProductUnavailableError("The order total is outside the supported range.");
    }

    const currency = lines[0].product.currency;
    if (lines.some((line) => line.product.currency !== currency)) {
      throw new OrderProductUnavailableError("Products with different currencies cannot be combined.");
    }

    const [order] = await transaction
      .insert(orders)
      .values({
        orderNumber: createOrderNumber(),
        customerName: input.customer.name,
        customerEmail: input.customer.email,
        customerPhone: input.customer.phone,
        currency,
        subtotalMinor,
      })
      .returning({ id: orders.id, orderNumber: orders.orderNumber, status: orders.status });

    await transaction.insert(orderAddresses).values({
      orderId: order.id,
      recipientName: input.customer.name,
      phone: input.customer.phone,
      line1: input.shippingAddress.line1,
      line2: input.shippingAddress.line2 || null,
      city: input.shippingAddress.city,
      governorate: input.shippingAddress.governorate,
      postalCode: input.shippingAddress.postalCode || null,
    });

    await transaction.insert(orderItems).values(
      lines.map(({ product, quantity, lineTotalMinor }) => ({
        orderId: order.id,
        productId: product.id,
        productSlug: product.slug,
        productName: product.name,
        brandName: product.brandName,
        imagePath: product.imagePath,
        unitPriceMinor: product.priceMinMinor,
        quantity,
        lineTotalMinor,
        currency: product.currency,
      })),
    );

    await transaction.delete(cartItems).where(eq(cartItems.cartId, cartSessionId));

    return { ...order, currency, subtotalMinor };
  });
}
