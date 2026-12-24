import { addCartItem } from "@/features/cart/server/cart-repository";
import { getCartSessionId } from "@/features/cart/server/cart-session";
import { databaseErrorResponse } from "@/server/api-errors";

function isSlug(value: unknown): value is string {
  return typeof value === "string" && value.length <= 180 && /^[a-z0-9][a-z0-9_-]*$/i.test(value);
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "A JSON request body is required." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || !isSlug((body as { slug?: unknown }).slug)) {
    return Response.json({ error: "A valid product slug is required." }, { status: 400 });
  }

  const quantityValue = (body as { quantity?: unknown }).quantity ?? 1;
  if (!Number.isInteger(quantityValue) || (quantityValue as number) < 1 || (quantityValue as number) > 99) {
    return Response.json({ error: "Quantity must be between 1 and 99." }, { status: 400 });
  }

  try {
    const sessionId = await getCartSessionId();
    const cart = await addCartItem(sessionId, (body as { slug: string }).slug, quantityValue as number);
    if (!cart) return Response.json({ error: "Product not found." }, { status: 404 });
    return Response.json(cart, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    return databaseErrorResponse(error, "The shopping cart");
  }
}
