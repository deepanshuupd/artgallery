import { parcelWeights } from "@/data/parcel-weights";
import { shopDelivery } from "@/data/shop-ordering";
import { freeDeliveryAbove } from "@/lib/shop-offer";

/** Used only for a piece nobody has given a packed weight; the database column has the same default. */
export const defaultParcelGrams = 500;

/** One packed piece, in grams: the figure saved with the product, else the estimate for its slug. */
export function parcelGramsFor(saved: unknown, slug = "") {
  const grams = Number(saved);
  return Number.isInteger(grams) && grams > 0 ? grams : parcelWeights[slug] ?? defaultParcelGrams;
}

type Packed = { parcelGrams?: number; quantity?: number };
/** The whole order goes in one parcel, so its pieces are added up. */
export const parcelTotal = (lines: Packed[]) =>
  lines.reduce((sum, line) => sum + (line.parcelGrams ?? defaultParcelGrams) * (line.quantity ?? 1), 0);

/** Delivery for one order, in rupees: by packed weight, free above the threshold. `place_order` in the database has the same rule. */
export function deliveryFor(subtotal: number, grams: number, now = Date.now()) {
  if (subtotal > freeDeliveryAbove(now)) return 0;
  return shopDelivery.steps.find(step => grams <= step.upTo)?.charge ?? shopDelivery.heavier;
}
