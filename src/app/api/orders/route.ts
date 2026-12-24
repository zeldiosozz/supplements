import {
  createPendingOrder,
  OrderProductUnavailableError,
  type OrderInput,
} from "@/features/orders/server/order-repository";
import { databaseErrorResponse } from "@/server/api-errors";
import { getCartSessionId } from "@/features/cart/server/cart-session";

const MAX_BODY_BYTES = 32_000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown, maxLength: number): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.trim().length <= maxLength;
}

function validEmail(value: unknown): value is string {
  return text(value, 254) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function parseOrderInput(value: unknown): OrderInput | null {
  if (!isRecord(value) || !Array.isArray(value.items) || value.items.length < 1 || value.items.length > 20) {
    return null;
  }
  if (!isRecord(value.customer) || !isRecord(value.shippingAddress)) return null;

  const customer = value.customer;
  const address = value.shippingAddress;
  if (!text(customer.name, 160) || !validEmail(customer.email) || !text(customer.phone, 40)) return null;
  if (!text(address.line1, 240) || !text(address.city, 100) || !text(address.governorate, 100)) return null;
  if (address.line2 !== undefined && address.line2 !== null && address.line2 !== "" && !text(address.line2, 240)) return null;
  if (address.postalCode !== undefined && address.postalCode !== null && address.postalCode !== "" && !text(address.postalCode, 24)) return null;

  const seenSlugs = new Set<string>();
  const items: OrderInput["items"] = [];
  for (const item of value.items) {
    if (!isRecord(item) || !text(item.slug, 180) || !/^[a-z0-9][a-z0-9_-]*$/i.test(item.slug.trim())) return null;
    if (!Number.isInteger(item.quantity) || (item.quantity as number) < 1 || (item.quantity as number) > 99) return null;
    const slug = item.slug.trim();
    if (seenSlugs.has(slug)) return null;
    seenSlugs.add(slug);
    items.push({ slug, quantity: item.quantity as number });
  }

  return {
    items,
    customer: {
      name: customer.name.trim(),
      email: customer.email.trim().toLowerCase(),
      phone: customer.phone.trim(),
    },
    shippingAddress: {
      line1: address.line1.trim(),
      ...(typeof address.line2 === "string" && address.line2.trim() ? { line2: address.line2.trim() } : {}),
      city: address.city.trim(),
      governorate: address.governorate.trim(),
      ...(typeof address.postalCode === "string" && address.postalCode.trim() ? { postalCode: address.postalCode.trim() } : {}),
    },
  };
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > MAX_BODY_BYTES) {
    return Response.json({ error: "The order request is too large." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "A JSON request body is required." }, { status: 400 });
  }

  const input = parseOrderInput(body);
  if (!input) {
    return Response.json({ error: "Provide valid customer, shipping, and item details." }, { status: 400 });
  }

  try {
    const cartSessionId = await getCartSessionId();
    const order = await createPendingOrder(input, cartSessionId);
    return Response.json(
      {
        orderNumber: order.orderNumber,
        status: order.status,
        paymentMethod: "cash_on_delivery",
        currency: order.currency,
        subtotalMinor: order.subtotalMinor,
        shippingMinor: null,
        totalMinor: null,
        requiresConfirmation: true,
      },
      { status: 201, headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    if (error instanceof OrderProductUnavailableError) {
      return Response.json({ error: error.message }, { status: 409 });
    }
    return databaseErrorResponse(error, "Order creation");
  }
}
