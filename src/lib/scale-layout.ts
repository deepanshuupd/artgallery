import type { ProductShape } from "@/data/product-shapes";

/** Real objects most people have to hand, in millimetres. */
export const references = {
  a4: { name: "A4 sheet", across: 210, up: 297, size: "21 × 29.7 cm" },
  coin: { name: "₹10 coin", across: 27, up: 27, size: "2.7 cm" },
} as const;

export type Box = { x: number; y: number; w: number; h: number };
export type ScaleLayout = {
  width: number; height: number;
  /** Drawing units per millimetre: the same for both objects, which is the whole point. */
  scale: number;
  reference: keyof typeof references;
  outline: "round" | "rect" | "envelope";
  piece: Box; other: Box; ground: number;
  /** Side of one square of the paper behind the drawing, in millimetres. */
  grid: number;
  /** Both sides are given, so both get a dimension line. */
  bothSides: boolean;
  stacked: boolean;
};

const WIDTH = 350, PAD = 16, GUTTER = 66, TALLEST = 184;

/**
 * Lays the piece and its reference object on one ground line at one scale. `mm` is one listed
 * side, or two in the order the listing gives them.
 */
export function layoutScale(mm: number[], shape?: ProductShape): ScaleLayout {
  let [across, up] = mm.length > 1 ? mm : [mm[0], mm[0]];
  if (shape === "landscape" && across < up) [across, up] = [up, across];
  const reference = Math.max(across, up) < 120 ? "coin" : "a4";
  const other = references[reference];
  const bothSides = mm.length > 1;
  const outline = shape === "round" ? "round" : bothSides || shape === "square" ? "rect" : "envelope";
  const grid = reference === "coin" ? 10 : 50;

  if (across > up * 2.2) {
    // Long pieces (a door toran) go above the reference rather than squeezing beside it.
    const scale = Math.min((WIDTH - GUTTER - 14) / across, TALLEST / (up + other.up));
    const piece = { x: 1, y: 48, w: across * scale, h: up * scale };
    const y = piece.y + piece.h + 24;
    return { width: WIDTH, height: y + other.up * scale + 8, scale, reference, outline, piece, grid, bothSides, stacked: true,
      other: { x: 1, y, w: other.across * scale, h: other.up * scale }, ground: y + other.up * scale };
  }
  const left = bothSides ? GUTTER : 1;
  const scale = Math.min((WIDTH - left - PAD * 3) / (across + other.across), TALLEST / Math.max(up, other.up));
  const ground = PAD + Math.max(up, other.up) * scale;
  // Narrow pairs are centred in the space they have.
  const spare = (WIDTH - left - PAD * 3 - (across + other.across) * scale) / 3;
  const x = left + PAD + spare;
  return { width: WIDTH, height: ground + 62, scale, reference, outline, grid, bothSides, stacked: false, ground,
    piece: { x, y: ground - up * scale, w: across * scale, h: up * scale },
    other: { x: x + across * scale + PAD + spare, y: ground - other.up * scale, w: other.across * scale, h: other.up * scale } };
}
