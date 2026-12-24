import type { Product } from "@/types/product";
import { formatPrice } from "@/lib/pricing";
import { shownPriceText } from "@/lib/keychain-delivery";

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
  // Added 22 December 2026 from Search Console, 28 Sep–20 Dec 2026.
  // "uttarakhandi topi": position 1.1, 37 impressions, no clicks. The Aipan band is in every photo.
  "traditional-pahadi-topi": {
    title: "Uttarakhandi Pahadi Topi with Aipan Design",
    description: product => `Cotton Pahadi topi for men with a red-and-white Aipan band, universal fit. ${formatPrice(product.price)}. For festivals, cultural functions, photographs and gifting.`,
  },
  // "sauf cones": position 8, 29 impressions, no clicks.
  "sauf-cones-set-of-25": {
    title: "Saunf Cones for Wedding Favours – Set of 25",
    description: product => `25 handmade sauf (saunf) cones with mishri for wedding favours and return gifts. ${formatPrice(product.price)} a set; personalised name stickers available.`,
  },
  "dry-fruit-potli-set-of-25": {
    title: "Dry Fruit Potli for Wedding Favours, Set of 25",
    description: product => `25 dry fruit potlis in net pouches with golden wrapping, for weddings and return gifts. ${formatPrice(product.price)} a set; personalised names available.`,
  },
  // "dulhe ki bhn", "dulhe ki bhanji": positions 5.8 and 9.4, no clicks.
  "dulhe-ki-bhn-weeding-badge": {
    title: "Dulhe Ki Behan Badge for the Groom’s Sister",
    description: product => `Dulhe Ki Bhn (दूल्हे की बहन) wedding badge for the groom’s sister, for haldi, mehendi, sangeet and the wedding day. ${formatPrice(product.price)}.`,
  },
  "dulhe-ki-cute-bhanji-wedding-badge": {
    title: "Dulhe Ki Bhanji Badge for the Groom’s Niece",
    description: product => `Dulhe Ki Cute Bhanji (दूल्हे की क्यूट भांजी) wedding badge for the groom’s niece, for haldi, mehendi and the wedding. ${formatPrice(product.price)}.`,
  },
  "dulhe-ke-jijaji-weeding-badge": {
    title: "Dulhe Ke Jijaji Badge – Groom’s Brother-in-Law",
    description: product => `A fun Dulhe Ke Jijaji wedding badge for the groom’s brother-in-law, for haldi, mehendi, sangeet and the wedding day. ${formatPrice(product.price)}.`,
  },
  // Position 3.8, 89 impressions, no clicks.
  "handmade-aipan-canvas-bag": {
    title: "Handmade Aipan Canvas Bag, 10 × 11 inch",
    description: product => `Canvas bag with a red-and-white Kumaoni Aipan design, 10 × 11 inches, with strong handles. ${formatPrice(product.price)}. Several designs for daily use and gifting.`,
  },
  // Position 6.1, 104 impressions, one click.
  "guardian-bell-keychain": {
    title: "Guardian Bell Keychain with Evil Eye Charm",
    description: product => `Metal guardian bell keychain with an evil eye charm, in Antique Gold or Antique Copper. ${shownPriceText(product)}. For bike, car or house keys.`,
  },
  // Position 4, 52 impressions, no clicks.
  "pahadi-girl-keychain": {
    title: "Pahadi Girl Keychain from Uttarakhand",
    description: product => `Glossy MDF keychain of a Pahadi girl in traditional Uttarakhand dress. ${shownPriceText(product)}. For keys and bags, souvenirs and return gifts.`,
  },
};
