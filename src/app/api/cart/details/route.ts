import { cartProduct } from "@/lib/cart-quote";
import { validCartId } from "@/lib/cart-state";
import { selectCartSuggestions } from "@/lib/cart-suggestions";
import { getProducts } from "@/lib/products";

/** Live names, photos and prices for the pieces in a cart, with a few that go well with them. */
export async function GET(request: Request) {
  const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
  const ids = [...new Set((new URL(request.url).searchParams.get("ids") ?? "").split(",").filter(validCartId))].slice(0, 50);
  try {
    const products = await getProducts();
    const chosen = products.filter(product => ids.includes(product.id) && product.published !== false);
    return Response.json({ products: chosen.map(cartProduct), suggestions: selectCartSuggestions(chosen, products).map(cartProduct) }, { headers });
  } catch {
    return Response.json({ error: "Product details could not be loaded. Please try again." }, { status: 503, headers });
  }
}
