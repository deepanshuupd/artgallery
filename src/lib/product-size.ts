import type { Product } from "@/types/product";

/**
 * Reads sizes out of a listing, and notices when the listing disagrees with itself.
 * Listings are typed by hand, so "Size : 8*8inch" in the details can sit above "the standard
 * size is 16 × 16 inches" in the description. The page must then ask, not choose.
 *
 * Two sizes are only a disagreement when they describe the same thing. A 14-inch frame around
 * 12-inch artwork, a 9.5-inch base with a 6-inch mirror, a thickness, a 30 mm magnet on the
 * back, or a list of sizes on offer are all different facts, not conflicting ones.
 */
export type Unit = "inch" | "cm" | "mm" | "ft";
export type SizePart = "whole" | "frame" | "artwork" | "mirror" | "thickness" | "component";
export type Measure = { values: number[]; unit: Unit; mm: number[]; part: SizePart; option: boolean; start: number; end: number };

const MM: Record<Unit, number> = { inch: 25.4, cm: 10, mm: 1, ft: 304.8 };
const N = String.raw`\d+(?:\.\d+)?`;
const U = String.raw`(?:inch(?:es)?|cms?|mms?|ft|feet|["”″])`;
const BY = String.raw`\s*(?:×|x|\*|by)\s*`;
const MEASURE = new RegExp(String.raw`(?<![\d.])(${N})(?:\s*${U})?(?:${BY}(${N})(?:\s*${U})?)?(?:${BY}(${N}))?[\s-]*(${U})(?![a-z])`, "gi");

function unitOf(text: string): Unit {
  const unit = text.toLowerCase();
  return unit.startsWith("cm") ? "cm" : unit.startsWith("mm") ? "mm" : unit.startsWith("f") ? "ft" : "inch";
}

const THICK = String.raw`thi(?:c|ck|k)(?:k?ness|k)?`;
/** Which part of the piece a measurement belongs to, from the words around it. */
function partOf(text: string, start: number, end: number): SizePart {
  const before = text.slice(0, start), after = text.slice(end);
  if (new RegExp(String.raw`${THICK}\s*(?:is|of|:|=|-|–)?\s*$`, "i").test(before)) return "thickness";
  if (new RegExp(String.raw`^[\s-]*thick\b|^\s*thickness\b(?!\s*[-:=–]?\s*\d)`, "i").test(after)) return "thickness";
  // The noun a size describes ends its phrase: "12 × 12-inch glass frame", "3-inch photo magnet".
  const phrase = after.replace(/^[\s-]+/, "").split(/[,.;:()\n•]|\s(?:with|on|for|and|in|of|from|around|featuring|made)\s/i)[0].trim();
  const noun = phrase.split(/\s+/).pop()?.toLowerCase() ?? "";
  if (/^mirrors?$/.test(noun)) return "mirror";
  if (/^frames?$/.test(noun)) return "frame";
  if (/^(?:art|artwork|painting|print|photo|photograph|picture|image|design)$/.test(noun)) return "artwork";
  return /\bwith\s+(?:an?\s+)?$/i.test(before) ? "component" : "whole";
}

/** Sizes on offer or belonging to another piece say nothing about this one. */
const OFFERED = /\b(?:available in|also available|customi[sz]|custom sizes?|other sizes?|sizes such as|up to|options?|choose|compare|the other|another|smaller|larger|bigger)\b/i;

export function readMeasures(text: string): Measure[] {
  const found: Measure[] = [];
  for (const sentence of text.matchAll(/(?:[^.;!?\n]|\.(?=\d))+/g)) {
    const measures = [...sentence[0].matchAll(MEASURE)].map(match => {
      const start = match.index, end = start + match[0].length, unit = unitOf(match[4]);
      const values = [match[1], match[2], match[3]].filter(Boolean).map(Number);
      const clause = sentence[0].slice(0, end) + (sentence[0].slice(end).match(/^[^,]*?(?=,|\sand\s|$)/)?.[0] ?? "");
      return { values, unit, mm: values.map(value => Math.round(value * MM[unit] * 100) / 100), part: partOf(sentence[0], start, end),
        option: OFFERED.test(clause) || new RegExp(String.raw`\d\s*(?:-|–|to)\s*$`, "i").test(sentence[0].slice(0, start)),
        start: sentence.index + start, end: sentence.index + end } satisfies Measure;
    });
    // "3 mm and 5 mm thick" gives two thicknesses, not a 3 mm piece.
    for (let index = measures.length - 2; index >= 0; index--) {
      const next = measures[index + 1];
      if (next.part === "thickness" && /^\s*(?:,|&|and|or|\/)\s*$/i.test(sentence[0].slice(measures[index].end - sentence.index, next.start - sentence.index))) measures[index].part = "thickness";
    }
    // "8 inch or 12 inch" is a choice, whichever words surround it.
    measures.forEach((measure, index) => {
      const next = measures[index + 1];
      if (next && next.part === measure.part && /\b(?:or|to)\b|\//i.test(sentence[0].slice(measure.end - sentence.index, next.start - sentence.index)))
        measure.option = next.option = true;
    });
    found.push(...measures);
  }
  return found;
}

/** Same size, allowing for a restated unit (8 inch, 20 cm) and either order of sides. */
export function sameSize(a: Pick<Measure, "mm" | "unit">, b: Pick<Measure, "mm" | "unit">): boolean {
  const slack = a.unit === b.unit ? .01 : .06;
  const near = (x: number, y: number) => Math.abs(x - y) <= slack * Math.max(x, y);
  const [small, large] = a.mm.length <= b.mm.length ? [a.mm, b.mm] : [b.mm, a.mm];
  const left = [...large];
  return small.every(side => {
    const index = left.findIndex(other => near(side, other));
    if (index < 0) return false;
    left.splice(index, 1);
    return true;
  });
}

const round = (value: number) => String(Math.round(value * 10) / 10);
const sides = (values: number[]) => values.map(round).join(" × ");
export const inCm = (mm: number[]) => `${sides(mm.map(side => side / 10))} cm`;
export const inInches = (mm: number[]) => `${sides(mm.map(side => side / 25.4))} inch`;
/** "8 × 8 inch", in the unit the listing used. */
export const asListed = (measure: Pick<Measure, "values" | "unit">) => `${sides(measure.values)} ${measure.unit}`;
/** The listed size with its other unit beside it. */
export const inBothUnits = (measure: Pick<Measure, "values" | "unit" | "mm">) =>
  `${asListed(measure)} (${measure.unit === "inch" || measure.unit === "ft" ? inCm(measure.mm) : inInches(measure.mm)})`;

const LABELLED = /^\s*[•*-]?\s*([a-z ]{3,24}?)\s*[:=–-]\s*(.*\d.*)$/i;
const SIZE_LABEL = /^(?:(frame|artwork|art|print|photo|mirror)\s+)?(?:(?:product|available|overall|total)\s+)?(?:sizes?|dimensions?|measurements?)$/i;
const SIDE_LABEL = /^(?:length|width|height|breadth|diameter)$/i;
const THICK_LABEL = new RegExp(`^${THICK}$`, "i");
const labelPart = (word?: string): SizePart => !word ? "whole" : /^frame$/i.test(word) ? "frame" : /^mirror$/i.test(word) ? "mirror" : "artwork";

export type ListingSize =
  /** Every mention agrees. `mirror` is only set when a mirror is measured separately. */
  | { state: "clear"; size: Measure; mirror?: Measure }
  /** The same part is given different sizes. */
  | { state: "conflict"; sizes: Measure[] }
  /** Sizes of different parts, or a choice of sizes: worth showing, not worth drawing. */
  | { state: "several" }
  | { state: "none" };

/** One clear size of one or two sides: all a flat drawing can show honestly. */
export type DrawableSize = Extract<ListingSize, { state: "clear" }>;
export const isDrawable = (size: ListingSize): size is DrawableSize => size.state === "clear" && size.size.mm.length <= 2;

export function getListingSize(product: Pick<Product, "details"> & Partial<Pick<Product, "description" | "story" | "name">>): ListingSize {
  const mentions: Measure[] = [];
  const sidesGiven: Measure[] = [];
  let choice = false;
  for (const line of product.details.flatMap(detail => detail.replace(/\*\*/g, "").split(/\s•\s/))) {
    const [, label = "", value = ""] = line.match(LABELLED) ?? [];
    const sizeLabel = label.trim().match(SIZE_LABEL);
    if (sizeLabel) {
      const measures = readMeasures(value).map(measure => measure.part === "whole" ? { ...measure, part: labelPart(sizeLabel[1]) } : measure);
      // Several sizes of one part on the size line itself are a choice the shop offers.
      const offered = measures.some((a, i) => measures.slice(i + 1).some(b => a.part === b.part && !sameSize(a, b)));
      if (offered || measures.some(measure => measure.option)) choice = true;
      else mentions.push(...measures);
    } else if (SIDE_LABEL.test(label.trim())) sidesGiven.push(...readMeasures(value).slice(0, 1));
    else if (!THICK_LABEL.test(label.trim())) mentions.push(...readMeasures(line));
  }
  if (sidesGiven.length) {
    const unit = sidesGiven[0].unit, mm = sidesGiven.slice(0, 2).flatMap(side => side.mm.slice(0, 1));
    mentions.push({ ...sidesGiven[0], values: mm.map(side => side / MM[unit]), mm, part: "whole", option: false });
  }
  for (const text of [product.name, product.description, product.story]) if (text) mentions.push(...readMeasures(text));

  const real = mentions.filter(mention => !mention.option);
  const of = (part: SizePart) => real.filter(mention => mention.part === part);
  if (choice) return { state: "several" };
  for (const part of ["whole", "frame", "artwork", "mirror"] as const) {
    const distinct = of(part).reduce<Measure[]>((kept, next) => kept.some(size => sameSize(size, next)) ? kept : [...kept, next], []);
    if (distinct.length > 1) return { state: "conflict", sizes: distinct };
  }
  const fullest = (list: Measure[]) => list.reduce<Measure | undefined>((best, next) => !best || next.mm.length > best.mm.length ? next : best, undefined);
  const outer = [fullest(of("whole")), fullest(of("frame")), fullest(of("artwork"))].filter(size => size !== undefined);
  if (!outer.length) return { state: "none" };
  if (outer.some(size => !sameSize(size, outer[0]))) return { state: "several" };
  // Artwork alone does not say how big the finished piece is.
  if (outer.every(size => size.part === "artwork")) return { state: "several" };
  const size = fullest(outer)!;
  const mirror = fullest(of("mirror"));
  return mirror && Math.max(...mirror.mm) < Math.min(...size.mm) ? { state: "clear", size, mirror } : { state: "clear", size };
}
