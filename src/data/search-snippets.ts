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
  // Added 26 December 2026: the names shoppers use for these pieces (chowki, toran, Goljyu,
  // Laxmi, "I love Uttarakhand" in words), with sizes from each listing.
  "golu-devta-aipan-frame": {
    title: "Golu Devta Frame, 14 inch – Kumaoni Aipan Art",
    description: product => `A 14-inch Golu Devta (Goljyu) photo frame with hand-painted Aipan, a Pichora-inspired back and glass front. ${formatPrice(product.price)}. For a pooja room or housewarming.`,
  },
  "golu-devta-aipan-art-decor": {
    title: "Golu Devta Aipan Decor with Stand – 8 inch",
    description: product => `Golu Devta on his white horse in red and white Aipan, 8-inch MDF with a wooden stand. ${formatPrice(product.price)}. For a home mandir, desk or return gift.`,
  },
  "ganesh-aipan-wall-hanging": {
    title: "Ganesh Aipan Wall Hanging – 12 inch, with Hook",
    description: product => `A hand-painted 12-inch Ganesha wall hanging in Aipan style on MDF, with a hook at the back. ${formatPrice(product.price)}. For a home entrance, pooja room or office.`,
  },
  "handmade-ganesh-aipan-wall-decor": {
    title: "Round Ganesha Aipan Wall Decor – 12 inch",
    description: product => `Handmade round Ganesha wall decor with Aipan-inspired art in acrylic on 12-inch MDF. ${formatPrice(product.price)}. For a pooja room, living room or office wall.`,
  },
  "maa-durga-aipan-art-decor": {
    title: "Maa Durga Aipan Decor with Stand – 8 inch",
    description: product => `Maa Durga in red and white Aipan on 8-inch MDF, wooden stand included. ${formatPrice(product.price)}. For a home temple, Navratri decor and return gifts.`,
  },
  "mata-rani-aipan-art-decor": {
    title: "Mata Rani Aipan Decor with Stand – 8 inch",
    description: product => `Mata Rani in red and white Aipan on 8-inch MDF with a wooden stand. ${formatPrice(product.price)}. For a home mandir, Navratri, a jagran or return gifts.`,
  },
  "handmade-om-aipan-wall-frame": {
    title: "Om Mandala Aipan Wall Frame, 16 × 16 inch",
    description: product => `A hand-painted Om mandala with Aipan art in a 16 × 16 inch black glass frame. ${formatPrice(product.price)}. For a pooja room, meditation corner or office.`,
  },
  "om-aipan-wall-decor": {
    title: "Om Aipan Wall Decor, 12 inch – Design 1",
    description: product => `A 12-inch Om wall decor piece with Aipan artwork on a 2 mm MDF base. ${formatPrice(product.price)}. For a pooja room, study, office or housewarming gift.`,
  },
  "om-aipan-wall-decor-90366ff1": {
    title: "Om Aipan Wall Decor, 12 inch – Design 2",
    description: product => `A 12-inch Om wall art piece with traditional Aipan designs in acrylic on MDF. ${formatPrice(product.price)}. For a home entrance, pooja room or living room.`,
  },
  "handmade-aipan-wall-decor-with-pichora-background": {
    title: "Aipan Art Frame with Pichora – 12 × 12 inch",
    description: product => `Handmade Kumaoni Aipan art on a Pichora-inspired background, in a ready-to-hang 12 × 12 inch glass frame. ${formatPrice(product.price)}. For a wall or a wedding gift.`,
  },
  "handmade-aipan-spiritual-decor": {
    title: "Small Aipan Decor – Om, Swastik or Ganesha",
    description: product => `A handmade 6-inch Aipan decor piece on MDF in your choice of Om, Swastik or Lord Ganesha. ${formatPrice(product.price)} each. For small walls, offices and return gifts.`,
  },
  "traditional-aipan-art-wall-hanging": {
    title: "Aipan Wall Hanging – Handmade Return Gift",
    description: product => `A handmade 8-inch Aipan art wall hanging from Uttarakhand. ${formatPrice(product.price)}. Custom sizes and bulk orders for wedding return gifts and corporate gifting.`,
  },
  "neem-karoli-baba-ji-aipan-art-wall-hanging": {
    title: "Neem Karoli Baba Wall Hanging – Aipan Art",
    description: product => `A 12-inch Neem Karoli Baba wall hanging with red and white Aipan-style art and mirror work. ${formatPrice(product.price)}. For a mandir wall or a devotee’s gift.`,
  },
  "neem-karoli-baba-ji-aipan-art-decor": {
    title: "Neem Karoli Baba Photo with Stand – Aipan",
    description: product => `Neem Karoli Baba (Neeb Karori) in red and white Aipan, 8-inch MDF with a wooden stand. ${formatPrice(product.price)}. For a desk, shelf or home temple.`,
  },
  "ram-naam-frame": {
    title: "Ram Naam Frame – Hand-Painted, 6 × 8 inch",
    description: product => `A hand-painted Ram Naam frame, 6 × 8 inches, in wood with a light fibre front. ${formatPrice(product.price)}. For a home mandir, desk, Ram Navami or griha pravesh.`,
  },
  "traditional-pahadi-jwellery-display-frame": {
    title: "Pahadi Jewellery Frame – Nath & Galobandh",
    description: product => `A display frame for traditional Pahadi jewellery (nath, galobandh, pauchi, mangtika) on an Aipan-inspired background. ${formatPrice(product.price)}. For homes and homestays.`,
  },
  "aipan": {
    title: "Lakshmi Aipan Chowki for Diwali & Pooja",
    description: product => `A handcrafted wooden Laxmi chowki with Lakshmi charan and Aipan artwork. ${formatPrice(product.price)}. For Lakshmi Pujan and the home temple; other sizes on request.`,
  },
  "aipan-chowki": {
    title: "Wooden Aipan Pooja Chowki – 16 × 16 inch",
    description: product => `A wooden pooja chowki for idols and daily puja, 16 × 16 inches, with custom sizes and optional lace. ${formatPrice(product.price)}. Order at least a week ahead.`,
  },
  "lotus-bandarwar": {
    title: "Lotus Bandhanwar – 40-inch Door Toran",
    description: product => `A handmade lotus toran for the main door: blue lotus motifs and tassels on a 40-inch jute base. ${formatPrice(product.price)}. For Diwali, festivals and housewarmings.`,
  },
  "shree-lakshmi-ganesh-bandarwar": {
    title: "Lakshmi Ganesh Bandhanwar – Diwali Toran",
    description: product => `A 40-inch Laxmi Ganesh door toran on jute, in blue, gold and white with peacock-inspired patterns. ${formatPrice(product.price)}. For the main door, pooja room and Diwali.`,
  },
  "shrinathji-bandarwar": {
    title: "Shrinathji Bandhanwar – 40-inch Door Toran",
    description: product => `A 40-inch Shrinathji toran on jute with green leaf patterns, gold detailing and pearl tassels. ${formatPrice(product.price)}. For the main door or pooja room.`,
  },
  "subh-labh-bandarwar": {
    title: "Shubh Labh Bandhanwar – 40-inch Door Toran",
    description: product => `A 40-inch Shubh Labh toran with pink lotuses, mirror work and pearl tassels on jute. ${formatPrice(product.price)}. For Diwali, a new home or a shop entrance.`,
  },
  "aipan-art-steel-pooja-thali": {
    title: "Aipan Pooja Thali – Hand-Decorated, 8 inch",
    description: product => `An 8-inch heavy steel pooja thali, hand-decorated with red and white Aipan. ${formatPrice(product.price)}. For daily aarti, festivals and Navratri Kanya Pujan gifts.`,
  },
  "karwa-chauth-pooja-set": {
    title: "Karwa Chauth Thali Set – Lota, Channi, Diya",
    description: product => `A Karwa Chauth pooja set with thali, lota, channi and diya. ${formatPrice(product.price)}. For yourself, a wife, sister or bahu. Please order at least a week ahead.`,
  },
  "roli-chawal": {
    title: "Roli Chawal for Rakhi, Tilak & Pooja",
    description: product => `Neatly packed roli chawal (roli akshat) for Rakhi, tilak and pooja thalis. ${formatPrice(product.price)}, minimum order two pairs. Bulk orders for hampers accepted.`,
  },
  "ram-lalla-dashboard-idol": {
    title: "Ram Lalla Idol for Car Dashboard & Home",
    description: product => `A lightweight resin Shri Ram Lalla murti for a car dashboard, office desk or home temple. ${formatPrice(product.price)}. A gift for a new car or housewarming.`,
  },
  "silver-ram-darbar-frame-tulsii-combo-pack": {
    title: "Silver Ram Darbar Frame & Tulsi Gift Combo",
    description: product => `A compact silver-finish Ram Darbar frame with a decorative Tulsi. ${formatPrice(product.price)}. For a home, office desk or car dashboard, and for housewarming gifts.`,
  },
  "3-layer-lotus-brass-diya": {
    title: "Lotus Brass Diya for Pooja – 3 Layer",
    description: product => `A lotus-shaped brass diya with three layers of petals. ${formatPrice(product.price)}. For daily pooja, Diwali decoration, housewarming and return gifts.`,
  },
  "shree-ram-aipan-tea-light-holder-ram-mandir-inspired-decor": {
    title: "Shree Ram Tea Light Holder – Ram Mandir Decor",
    description: product => `A 5-inch Shree Ram tealight holder with Aipan art and a Ram Mandir-inspired cut-out that casts a shadow. ${formatPrice(product.price)}. For Diwali and Ram Navami.`,
  },
  "handmade-pahadi-keychain-pahadi-chhora": {
    title: "Pahadi Chhora Keychain – Hand-Painted MDF",
    description: product => `A handmade Pahadi boy keychain, hand-painted on 2.5-inch MDF. ${shownPriceText(product)}. For keys and bags, or a gift for a brother from Uttarakhand.`,
  },
  "pahadi-ladka-keychain": {
    title: "Pahadi Ladka Keychain – Pahadi Boy Keyring",
    description: product => `A handcrafted MDF Pahadi boy keychain with a smooth finish. ${shownPriceText(product)}. For keys and bags, Rakhi or birthday gifts and Uttarakhand souvenirs.`,
  },
  "pahadi-girl-mdf-keychain": {
    title: "Pahadi Girl MDF Keychain – Bright Gloss",
    description: product => `An MDF Pahadi ladki keychain in bright gloss colours. ${shownPriceText(product)}. For keys and handbags, Uttarakhand souvenirs and bulk return gifts.`,
  },
  "meri-pahadan-keychain-pahadi-keychain": {
    title: "Meri Pahadan Keychain – Gift for a Pahadan",
    description: product => `A 2.5-inch Meri Pahadan keychain on MDF with a gloss varnish. ${shownPriceText(product)}. A birthday gift for a Pahadi wife, sister, girlfriend or best friend.`,
  },
  "pahadi-couple-keychain": {
    title: "Pahadi Couple Keychain – Kumaoni Jodi",
    description: product => `A handcrafted Kumaoni couple keychain on 2.5-inch MDF with a glossy varnish. ${shownPriceText(product)}. For couples, weddings, anniversaries and return gifts.`,
  },
  "i-uttarakhand-couple-keychain": {
    title: "I Love Uttarakhand Keychain – Pahadi Couple",
    description: product => `A hand-painted I Love Uttarakhand keychain with a Pahadi couple, in glossy MDF. ${shownPriceText(product)}. For travel souvenirs, couples and friends.`,
  },
  "lord-hanuman-keychain": {
    title: "Hanuman Ji Keychain for Bike, Car & Bag",
    description: product => `An MDF Lord Hanuman (Bajrangbali) keychain for keys and bags. ${shownPriceText(product)}. For Hanuman Jayanti, birthdays, new vehicles and return gifts.`,
  },
  "gloss-fridge-magnet": {
    title: "Uttarakhand Fridge Magnet – Om Parvat & More",
    description: product => `A 3-inch glossy Uttarakhand fridge magnet in Om Parvat, Adi Kailash and Pahadi Choliya designs. ${formatPrice(product.price)}. A small souvenir from Kumaon.`,
  },
  "i-uttarakhand-fridge-magnet": {
    title: "I Love Uttarakhand Fridge Magnet",
    description: product => `An I Love Uttarakhand fridge magnet with a Pahadi couple, on an MDF base. ${formatPrice(product.price)}. A travel souvenir or small gift, with delivery across India.`,
  },
  "pahadi-happy-couple-fridge-magnet": {
    title: "Pahadi Couple Fridge Magnet – Handmade",
    description: product => `A handmade Pahadi couple fridge magnet on MDF with a glossy finish and a strong magnet. ${formatPrice(product.price)}. A small wedding, anniversary or new-home gift.`,
  },
  "handmade-rakhi": {
    title: "Handmade MDF Rakhi for Brother",
    description: product => `A lightweight handmade MDF rakhi for Raksha Bandhan, easy to post to a brother in another city. ${formatPrice(product.price)}. Several designs; bulk orders accepted.`,
  },
  "rakhii-hamper": {
    title: "Couple Rakhi Hamper for Bhaiya & Bhabhi",
    description: product => `A Rakhi gift hamper with a couple rakhi, ittar, scented candle, roli chawal, cork light and a customised note. ${formatPrice(product.price)}. For Raksha Bandhan.`,
  },
  "heart-harmony-couple-mug-hamper": {
    title: "Couple Mug Set Gift Hamper – Heart Design",
    description: product => `Two pink ceramic couple mugs with a heart-shaped design, a cork light and gift-box packing. ${formatPrice(product.price)}. For anniversaries, weddings and Valentine’s Day.`,
  },
  "big-t-light-candle": {
    title: "Rose Scented Flower Tea Light Candle",
    description: product => `A handcrafted big flower tea light candle with a rose fragrance. ${formatPrice(product.price)}. For Diwali, home decor, hampers and return gifts.`,
  },
  "tea-light-candle": {
    title: "Lavender Tea Light Candle – Soy Wax Flower",
    description: product => `A handmade soya-wax tea light candle with a white flower on a purple base and a lavender scent. ${formatPrice(product.price)}. For home decor, hampers and gifts.`,
  },
  "handmade-flower-scented-candle": {
    title: "Blue Flower Scented Candle – Handmade",
    description: product => `A handmade flower-shaped scented candle in blue. ${formatPrice(product.price)}. For home decor, festive gifting, hampers and return gifts; customisation available.`,
  },
};
