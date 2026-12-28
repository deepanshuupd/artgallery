/**
 * Outline of each piece, read from its own photographs on 28 December 2026. Listings often give one
 * measurement ("Size: 12 inch"), which is a diameter for a round piece and a side for a square one.
 * Pieces that are neither (keychains cut to a figure, bells) are left out: the scale drawing then
 * shows the space the piece fits in rather than guessing its outline.
 */
export type ProductShape =
  | "round"
  | "square"
  /** Two sides are listed, and the photographs show the longer one across. */
  | "landscape"
  /** A door toran: the listed width is the strip, and its tassels or bells hang below that. */
  | "strip";

export const productShapes: Record<string, ProductShape> = {
  "traditional-aipan-art-wall-hanging": "round",
  "aipan-art-steel-pooja-thali": "round",
  "mata-rani-aipan-art-decor": "round",
  "golu-devta-aipan-art-decor": "round",
  "neem-karoli-baba-ji-aipan-art-decor": "round",
  "maa-durga-aipan-art-decor": "round",
  "neem-karoli-baba-ji-aipan-art-wall-hanging": "round",
  "handcrafted-aipan-mirror": "round",
  "handmade-aipan-spiritual-decor": "round",
  "om-aipan-wall-decor": "round",
  "om-aipan-wall-decor-90366ff1": "round",
  "handmade-ganesh-aipan-wall-decor": "round",
  "ganesh-aipan-wall-hanging": "round",
  "gloss-fridge-magnet": "round",
  "bride-squad-badge-brooch": "round",
  "barati-badge": "round",
  "barati-badge-female-design": "round",
  "maa-durga-aipan-frame": "square",
  "golu-devta-aipan-frame": "square",
  "customised-aipan-nameplate": "landscape",
  "shree-lakshmi-ganesh-bandarwar": "strip",
  "subh-labh-bandarwar": "strip",
  "shrinathji-bandarwar": "strip",
  "lotus-bandarwar": "strip",
};
