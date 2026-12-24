import { readCart } from "@/features/cart/server/cart-repository";
import { getCartSessionId } from "@/features/cart/server/cart-session";
import { databaseErrorResponse } from "@/server/api-errors";

export async function GET() {
  try {
    const sessionId = await getCartSessionId();
    const cart = await readCart(sessionId);
    return Response.json(cart, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    return databaseErrorResponse(error, "The shopping cart");
  }
}
