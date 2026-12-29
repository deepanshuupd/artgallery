import type { Product } from "@/types/product";
import { keychainDelivery } from "@/data/shop-ordering";
import { formatPrice, getDiscount } from "@/lib/pricing";

/**
 * Keychains are shown with their delivery included; every other piece is not.
 * `price` stays the piece's own price everywhere in the data, so the charge is
 * added once per order and the follower discount never touches delivery.
 */
type Priced = Pick<Product, "category" | "price">;

export const isKeychain = (product: Pick<Product, "category">) => product.category === "Keychains";

/** Delivery already inside the shown price: the keychain charge, or 0. */
export const includedDelivery = (product: Priced) => isKeychain(product) && product.price > 0 ? keychainDelivery : 0;

/** The price a shopper sees for one piece. */
export const shownPrice = (product: Priced) => product.price + includedDelivery(product);

/** Delivery is added to both sides, so "x% off" stays true of the prices shown. */
export function shownDiscount(product: Priced & Pick<Product, "originalPrice">) {
  return getDiscount(shownPrice(product), product.originalPrice == null ? undefined : product.originalPrice + includedDelivery(product));
}

/** "₹160 including delivery" for a keychain, "₹1,400" for anything else. */
export const shownPriceText = (product: Priced) => `${formatPrice(shownPrice(product))}${includedDelivery(product) ? " including delivery" : ""}`;

const separateDeliveryDetail = /^\s*(?:note\s*:\s*)?(?:delivery|shipping) charges?\b/i;
// Whole sentences only, so "Bulk orders are accepted and delivery charges are separate" stays readable.
const separateDeliverySentence = /(^|[.!?\n])[^\S\n]*(?:(?:delivery|shipping) charges (?:are (?:separate|not included|applicable|additional|quoted)|will|extra|apply)|confirm delivery charges with)[^.\n]*\.?/gi;

/** Older listings say delivery is quoted by location; the shop now shows each order's charge itself. */
export function withoutSeparateDelivery(product: Product): Product {
  return { ...product,
    description: (product.description ?? "").replace(separateDeliverySentence, "$1").trim(),
    details: product.details.filter(detail => !separateDeliveryDetail.test(detail)),
  };
}
