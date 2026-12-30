import type { Product, ProductCategory } from "@/types/product";
import { getMinimumPieceQuantity } from "./product-highlights";
import { getProductImageUrls } from "./product-image";
import { selectRelatedProducts } from "./related-products";

// What people tend to add to each kind of piece: something small for keys or the fridge,
// or something for the same wall or door.
const companions: Partial<Record<ProductCategory, ProductCategory[]>> = {
  Keychains: ["Fridge Magnets", "Personalized Gifts"],
  "Fridge Magnets": ["Keychains", "Personalized Gifts"],
  Frames: ["Home Decor", "Fridge Magnets", "Keychains"],
  "Home Decor": ["Frames", "Personalized Gifts"],
  "Personalized Gifts": ["Keychains", "Fridge Magnets"],
  "Curated Hampers": ["Keychains", "Fridge Magnets"],
};

/** Pieces to show under the cart: some like what is in it, some that go with it. Never a piece already there. */
export function selectCartSuggestions(chosen: Product[], products: Product[], limit = 6): Product[] {
  const inCart = new Set(chosen.map(product => product.id));
  const offered = products.filter(product => !inCart.has(product.id) && product.published !== false && product.inStock !== false && product.price > 0
    && getProductImageUrls(product).length > 0 && getMinimumPieceQuantity(product) === 1);
  // Cheapest first, featured pieces ahead: an extra should be an easy yes.
  const easy = [...offered].sort((a, b) => Number(b.featured) - Number(a.featured) || a.price - b.price);
  const lists = chosen.flatMap(product => [
    selectRelatedProducts(product, offered, limit),
    ...(companions[product.category] ?? []).map(category => easy.filter(item => item.category === category)),
  ]);
  const picked = new Map<string, Product>();
  // One from each list in turn, so a cart of mixed pieces gets mixed ideas.
  for (let turn = 0; picked.size < limit && lists.some(list => turn < list.length); turn++) {
    for (const list of lists) if (list[turn] && picked.size < limit) picked.set(list[turn].id, list[turn]);
  }
  if (chosen.length) for (const item of easy) { if (picked.size >= limit) break; picked.set(item.id, item); }
  return [...picked.values()];
}
