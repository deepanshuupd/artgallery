import type { Product } from "@/types/product";
import { formatPrice } from "@/lib/pricing";

// Search titles and descriptions for products Google shows near the top but few people
// click (Search Console, 29 Oct–25 Nov 2026). They change only what search results show:
// the product's name on its page stays as listed. Every fact comes from the product's
// own listing, and the price is read from the live catalogue. Titles stay within 47
// characters so " | KumaonRang" fits.
type SearchSnippet = { title: string; description: (product: Product) => string };

export const productSearchSnippets: Record<string, SearchSnippet> = {
  // "team bride badges": position 1, 39 impressions, no clicks.
  "bride-squad-badge-brooch": {
    title: "Bride Squad Badges – Set of 5 for Team Bride",
    description: product => `A set of 5 Bride Squad badges (48 mm) for the bride’s team: sisters, cousins and bridesmaids at the haldi, mehendi and wedding. ${formatPrice(product.price)} a set.`,
  },
  // Position 1.1 with no clicks.
  "maa-durga-aipan-frame": {
    title: "Maa Durga Aipan Frame – 12-inch Wall Frame",
    description: product => `A 12-inch Maa Durga Aipan frame: Maa Durga at the centre, circular Aipan patterns on MDF and a Pichora-inspired background, in black. ${formatPrice(product.price)}.`,
  },
  // Searched as "aipan name plate" in Google Images (about 150 impressions).
  "customised-aipan-nameplate": {
    title: "Customised Aipan Name Plate with Your Name",
    description: product => `A handmade Kumaoni Aipan nameplate, 10 × 11 inch MDF, with mirror work, bells and your chosen name. ${formatPrice(product.price)}. For an entrance or a housewarming gift.`,
  },
};
