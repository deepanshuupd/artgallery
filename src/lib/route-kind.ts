import { collections } from "./collections";

export type RouteKind = "checkout" | "cart" | "grid" | "product" | "page";

/** Checkout and the page where the order is paid: no menu, no footer, only the order. */
export const isCheckoutPath = (path: string) => path === "/checkout" || path.startsWith("/order/");

/** Which skeleton matches the page a link leads to. */
export function routeKind(path: string): RouteKind {
  if (isCheckoutPath(path)) return "checkout";
  if (path === "/cart") return "cart";
  const [first, second, ...rest] = path.split("/").filter(Boolean);
  if (!first || rest.length) return "page";
  const shop = first === "collection" || first === "curated-hampers" || collections.some(collection => collection.slug === first);
  return !shop ? "page" : second ? "product" : "grid";
}
