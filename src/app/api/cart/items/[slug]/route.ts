import { removeCartItem } from "@/features/cart/server/cart-repository";
import { getCartSessionId } from "@/features/cart/server/cart-session";
import { databaseErrorResponse } from "@/server/api-errors";

export async function DELETE(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  if (!/^[a-z0-9][a-z0-9_-]{0,179}$/i.test(slug)) {
    return Response.json({ error: "A valid product slug is required." }, { status: 400 });
  }

  try {
    const sessionId = await getCartSessionId();
    const cart = await removeCartItem(sessionId, slug);
    return Response.json(cart, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    return databaseErrorResponse(error, "The shopping cart");
  }
}
