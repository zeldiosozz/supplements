import { getFeaturedProducts, listProducts, type CatalogShelf } from "@/features/catalog/server/catalog-repository";
import { databaseErrorResponse } from "@/server/api-errors";

const shelves = new Set<CatalogShelf>(["bundles", "best-sellers", "new-arrivals"]);

export async function GET(request: Request) {
  const url = new URL(request.url);
  if (url.searchParams.get("featured") === "1") {
    try {
      const featured = await getFeaturedProducts();
      return Response.json({ featured }, { headers: { "Cache-Control": "no-store" } });
    } catch (error) {
      return databaseErrorResponse(error, "The product catalog");
    }
  }

  const shelfParam = url.searchParams.get("shelf");
  if (shelfParam && !shelves.has(shelfParam as CatalogShelf)) {
    return Response.json({ error: "Unknown product shelf." }, { status: 400 });
  }

  const rawLimit = Number(url.searchParams.get("limit") ?? 30);
  const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(Math.floor(rawLimit), 1), 50) : 30;

  try {
    const products = await listProducts({
      shelf: shelfParam as CatalogShelf | undefined,
      query: url.searchParams.get("q")?.slice(0, 100) ?? undefined,
      limit,
    });

    return Response.json({ products }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return databaseErrorResponse(error, "The product catalog");
  }
}
