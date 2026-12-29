// The weight a courier charges for one packed piece, in grams, by product slug.
// Couriers bill the higher of the real weight and the box size (L × B × H in cm ÷ 5 = grams),
// so a light 12-inch board in a flat box counts as 800 to 900 g.
//
// Estimated on 29 December 2026 from each listing's size, material and photos; not weighed.
// Larger pieces leave some room below the next step: a keychain or two goes in the same box, so it
// should not raise the charge.
// The products table holds the figure that counts (parcel_grams, edited in the admin). These
// are the starting values the migration copies there, and stand in until the column exists.
export const parcelWeights: Record<string, number> = {
  // Hampers: small gift boxes and bags, packed in a carton.
  "curated-hamper": 400, "the-happiness-box": 400, "pichwai-jar-gift-combo": 700, "rakhii-hamper": 400,
  "grace-gift-bag": 800, "elegant-glow-gift-box": 850, "blush-bloom-gift-box": 850,
  // Frames: 4 to 8 inches fit under 500 g, A4 and bare 12-inch boards under 1 kg, framed pieces above.
  "customized-black-photo-frame": 300, "handmade-aipan-spiritual-decor": 300, "ram-naam-frame": 400, "customised-a4-photo-frame": 850,
  "om-aipan-wall-decor": 850, "om-aipan-wall-decor-90366ff1": 850, "handmade-ganesh-aipan-wall-decor": 850, "ganesh-aipan-wall-hanging": 850,
  "handmade-aipan-wall-decor-with-pichora-background": 1750, "maa-durga-aipan-frame": 1750, "golu-devta-aipan-frame": 2500,
  "handmade-om-aipan-wall-frame": 3400, "traditional-pahadi-jwellery-display-frame": 4500,
  // Fridge magnets.
  "personalized-arcylic-fridge-magnet-without-stand": 80, "personalized-arcylic-fridge-magnet-with-stand": 100,
  "pahadi-happy-couple-fridge-magnet": 60, "i-uttarakhand-fridge-magnet": 60, "gloss-fridge-magnet": 60,
  // Home decor: 8-inch boards under 500 g, 12-inch and folded bandarwars under 1 kg, the 16-inch chowki above 3 kg.
  "shree-ram-aipan-tea-light-holder-ram-mandir-inspired-decor": 400, "traditional-aipan-art-wall-hanging": 400,
  "maa-durga-aipan-art-decor": 400, "golu-devta-aipan-art-decor": 400, "neem-karoli-baba-ji-aipan-art-decor": 400, "mata-rani-aipan-art-decor": 400,
  "handcrafted-aipan-mirror": 800, "aipan": 850, "neem-karoli-baba-ji-aipan-art-wall-hanging": 850,
  "shree-lakshmi-ganesh-bandarwar": 800, "lotus-bandarwar": 800, "subh-labh-bandarwar": 800, "shrinathji-bandarwar": 800,
  "aipan-chowki": 3400,
  // Keychains.
  "handmade-pahadi-keychain-pahadi-chhora": 30, "pahadi-girl-mdf-keychain": 30, "pahadi-girl-keychain": 30, "meri-pahadan-keychain-pahadi-keychain": 30,
  "pahadi-ladka-keychain": 30, "lord-hanuman-keychain": 30, "guardian-bell-keychain": 60, "pahadi-couple-keychain": 30, "i-uttarakhand-couple-keychain": 30,
  // Personalized gifts, small.
  "mantra-chant-counter": 40, "roli-chawal": 40, "tea-light-candle": 40, "dulhe-ki-cute-bhanji-wedding-badge": 25, "dulhe-ke-jijaji-weeding-badge": 25,
  "dulhe-ki-bhn-weeding-badge": 25, "handmade-rakhi": 25, "wedding-brooch-collection": 25, "handmade-flower-scented-candle": 80, "big-t-light-candle": 80,
  "set-of-2-om-mandir-bells": 150, "premium-ittar": 60, "barati-badge-female-design": 80, "bride-squad-badge-brooch": 80, "barati-badge": 100,
  "ram-lalla-dashboard-idol": 250, "srinath-ji-potli-bags": 150, "silver-ram-darbar-frame-tulsii-combo-pack": 350, "3-layer-lotus-brass-diya": 400,
  "aipan-art-steel-pooja-thali": 400, "traditional-pahadi-topi": 200, "handmade-aipan-canvas-bag": 250, "hanuman-chalisa-chanting-box-with-10-devotional-bhajans": 400,
  // Personalized gifts, larger or in sets.
  "customised-aipan-nameplate": 800, "heart-harmony-couple-mug-hamper": 850, "customised-chocolate-cover-for-gifting-set-of-25": 850,
  "karwa-chauth-pooja-set": 1750, "sauf-cones-set-of-25": 1750, "dry-fruit-potli-set-of-25": 1750,
};
