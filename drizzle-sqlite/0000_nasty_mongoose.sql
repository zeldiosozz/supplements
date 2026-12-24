CREATE TABLE `brands` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`logo_path` text,
	`created_at` integer DEFAULT (unixepoch('subsec') * 1000) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `brands_slug_unique` ON `brands` (`slug`);--> statement-breakpoint
CREATE TABLE `cart_items` (
	`cart_id` text NOT NULL,
	`product_id` text NOT NULL,
	`quantity` integer DEFAULT 1 NOT NULL,
	`created_at` integer DEFAULT (unixepoch('subsec') * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch('subsec') * 1000) NOT NULL,
	PRIMARY KEY(`cart_id`, `product_id`),
	FOREIGN KEY (`cart_id`) REFERENCES `carts`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "cart_items_quantity_positive" CHECK("cart_items"."quantity" between 1 and 99)
);
--> statement-breakpoint
CREATE TABLE `carts` (
	`id` text PRIMARY KEY NOT NULL,
	`expires_at` integer NOT NULL,
	`created_at` integer DEFAULT (unixepoch('subsec') * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch('subsec') * 1000) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `order_addresses` (
	`order_id` text PRIMARY KEY NOT NULL,
	`recipient_name` text NOT NULL,
	`phone` text NOT NULL,
	`line1` text NOT NULL,
	`line2` text,
	`city` text NOT NULL,
	`governorate` text NOT NULL,
	`postal_code` text,
	`country_code` text DEFAULT 'EG' NOT NULL,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `order_items` (
	`id` text PRIMARY KEY NOT NULL,
	`order_id` text NOT NULL,
	`product_id` text,
	`product_slug` text NOT NULL,
	`product_name` text NOT NULL,
	`brand_name` text NOT NULL,
	`image_path` text NOT NULL,
	`variant_label` text,
	`unit_price_minor` integer NOT NULL,
	`quantity` integer NOT NULL,
	`line_total_minor` integer NOT NULL,
	`currency` text DEFAULT 'EGP' NOT NULL,
	`created_at` integer DEFAULT (unixepoch('subsec') * 1000) NOT NULL,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE set null,
	CONSTRAINT "order_items_quantity_valid" CHECK("order_items"."quantity" between 1 and 99),
	CONSTRAINT "order_items_unit_price_positive" CHECK("order_items"."unit_price_minor" > 0),
	CONSTRAINT "order_items_line_total_positive" CHECK("order_items"."line_total_minor" > 0)
);
--> statement-breakpoint
CREATE INDEX `order_items_order_id_idx` ON `order_items` (`order_id`);--> statement-breakpoint
CREATE TABLE `orders` (
	`id` text PRIMARY KEY NOT NULL,
	`order_number` text NOT NULL,
	`customer_name` text NOT NULL,
	`customer_email` text NOT NULL,
	`customer_phone` text NOT NULL,
	`status` text DEFAULT 'pending_confirmation' NOT NULL,
	`payment_method` text DEFAULT 'cash_on_delivery' NOT NULL,
	`payment_status` text DEFAULT 'unpaid' NOT NULL,
	`currency` text DEFAULT 'EGP' NOT NULL,
	`subtotal_minor` integer NOT NULL,
	`shipping_minor` integer,
	`total_minor` integer,
	`created_at` integer DEFAULT (unixepoch('subsec') * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch('subsec') * 1000) NOT NULL,
	CONSTRAINT "orders_payment_method_cod_only" CHECK("orders"."payment_method" = 'cash_on_delivery'),
	CONSTRAINT "orders_subtotal_nonnegative" CHECK("orders"."subtotal_minor" >= 0),
	CONSTRAINT "orders_shipping_nonnegative" CHECK("orders"."shipping_minor" is null or "orders"."shipping_minor" >= 0),
	CONSTRAINT "orders_total_nonnegative" CHECK("orders"."total_minor" is null or "orders"."total_minor" >= 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `orders_order_number_unique` ON `orders` (`order_number`);--> statement-breakpoint
CREATE TABLE `product_shelves` (
	`product_id` text NOT NULL,
	`shelf` text NOT NULL,
	`position` integer NOT NULL,
	PRIMARY KEY(`product_id`, `shelf`),
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `product_shelves_shelf_position_idx` ON `product_shelves` (`shelf`,`position`);--> statement-breakpoint
CREATE TABLE `products` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`brand_id` text NOT NULL,
	`image_path` text NOT NULL,
	`currency` text DEFAULT 'EGP' NOT NULL,
	`price_min_minor` integer NOT NULL,
	`price_max_minor` integer,
	`compare_at_min_minor` integer,
	`compare_at_max_minor` integer,
	`discount_label` text,
	`is_variable` integer DEFAULT false NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` integer DEFAULT (unixepoch('subsec') * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch('subsec') * 1000) NOT NULL,
	FOREIGN KEY (`brand_id`) REFERENCES `brands`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "products_price_min_positive" CHECK("products"."price_min_minor" > 0),
	CONSTRAINT "products_price_range_valid" CHECK("products"."price_max_minor" is null or "products"."price_max_minor" >= "products"."price_min_minor")
);
--> statement-breakpoint
CREATE UNIQUE INDEX `products_slug_unique` ON `products` (`slug`);