import { randomUUID } from "node:crypto";
import {
  check,
  integer,
  index,
  sqliteTable,
  primaryKey,
  text,
} from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export const brands = sqliteTable("brands", {
  id: text("id").$defaultFn(() => randomUUID()).primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  logoPath: text("logo_path"),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).default(sql`(unixepoch('subsec') * 1000)`).notNull(),
});

export const products = sqliteTable(
  "products",
  {
    id: text("id").$defaultFn(() => randomUUID()).primaryKey(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    brandId: text("brand_id").notNull().references(() => brands.id, { onDelete: "restrict" }),
    imagePath: text("image_path").notNull(),
    currency: text("currency").notNull().default("EGP"),
    priceMinMinor: integer("price_min_minor").notNull(),
    priceMaxMinor: integer("price_max_minor"),
    compareAtMinMinor: integer("compare_at_min_minor"),
    compareAtMaxMinor: integer("compare_at_max_minor"),
    discountLabel: text("discount_label"),
    isVariable: integer("is_variable", { mode: "boolean" }).notNull().default(false),
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).default(sql`(unixepoch('subsec') * 1000)`).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).default(sql`(unixepoch('subsec') * 1000)`).notNull(),
  },
  (table) => [
    check("products_price_min_positive", sql`${table.priceMinMinor} > 0`),
    check(
      "products_price_range_valid",
      sql`${table.priceMaxMinor} is null or ${table.priceMaxMinor} >= ${table.priceMinMinor}`,
    ),
  ],
);

export const productShelves = sqliteTable(
  "product_shelves",
  {
    productId: text("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
    shelf: text("shelf").notNull(),
    position: integer("position").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.productId, table.shelf] }),
    index("product_shelves_shelf_position_idx").on(table.shelf, table.position),
  ],
);

export const carts = sqliteTable("carts", {
  id: text("id").primaryKey(),
  expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).default(sql`(unixepoch('subsec') * 1000)`).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).default(sql`(unixepoch('subsec') * 1000)`).notNull(),
});

export const cartItems = sqliteTable(
  "cart_items",
  {
    cartId: text("cart_id").notNull().references(() => carts.id, { onDelete: "cascade" }),
    productId: text("product_id").notNull().references(() => products.id, { onDelete: "restrict" }),
    quantity: integer("quantity").notNull().default(1),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).default(sql`(unixepoch('subsec') * 1000)`).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).default(sql`(unixepoch('subsec') * 1000)`).notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.cartId, table.productId] }),
    check("cart_items_quantity_positive", sql`${table.quantity} between 1 and 99`),
  ],
);

export const orders = sqliteTable(
  "orders",
  {
    id: text("id").$defaultFn(() => randomUUID()).primaryKey(),
    orderNumber: text("order_number").notNull().unique(),
    customerName: text("customer_name").notNull(),
    customerEmail: text("customer_email").notNull(),
    customerPhone: text("customer_phone").notNull(),
    status: text("status").notNull().default("pending_confirmation"),
    paymentMethod: text("payment_method").notNull().default("cash_on_delivery"),
    paymentStatus: text("payment_status").notNull().default("unpaid"),
    currency: text("currency").notNull().default("EGP"),
    subtotalMinor: integer("subtotal_minor").notNull(),
    shippingMinor: integer("shipping_minor"),
    totalMinor: integer("total_minor"),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).default(sql`(unixepoch('subsec') * 1000)`).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).default(sql`(unixepoch('subsec') * 1000)`).notNull(),
  },
  (table) => [
    check("orders_payment_method_cod_only", sql`${table.paymentMethod} = 'cash_on_delivery'`),
    check("orders_subtotal_nonnegative", sql`${table.subtotalMinor} >= 0`),
    check("orders_shipping_nonnegative", sql`${table.shippingMinor} is null or ${table.shippingMinor} >= 0`),
    check("orders_total_nonnegative", sql`${table.totalMinor} is null or ${table.totalMinor} >= 0`),
  ],
);

export const orderAddresses = sqliteTable("order_addresses", {
  orderId: text("order_id").primaryKey().references(() => orders.id, { onDelete: "cascade" }),
  recipientName: text("recipient_name").notNull(),
  phone: text("phone").notNull(),
  line1: text("line1").notNull(),
  line2: text("line2"),
  city: text("city").notNull(),
  governorate: text("governorate").notNull(),
  postalCode: text("postal_code"),
  countryCode: text("country_code").notNull().default("EG"),
});

export const orderItems = sqliteTable(
  "order_items",
  {
    id: text("id").$defaultFn(() => randomUUID()).primaryKey(),
    orderId: text("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
    productId: text("product_id").references(() => products.id, { onDelete: "set null" }),
    productSlug: text("product_slug").notNull(),
    productName: text("product_name").notNull(),
    brandName: text("brand_name").notNull(),
    imagePath: text("image_path").notNull(),
    variantLabel: text("variant_label"),
    unitPriceMinor: integer("unit_price_minor").notNull(),
    quantity: integer("quantity").notNull(),
    lineTotalMinor: integer("line_total_minor").notNull(),
    currency: text("currency").notNull().default("EGP"),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).default(sql`(unixepoch('subsec') * 1000)`).notNull(),
  },
  (table) => [
    index("order_items_order_id_idx").on(table.orderId),
    check("order_items_quantity_valid", sql`${table.quantity} between 1 and 99`),
    check("order_items_unit_price_positive", sql`${table.unitPriceMinor} > 0`),
    check("order_items_line_total_positive", sql`${table.lineTotalMinor} > 0`),
  ],
);

