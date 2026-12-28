/**
 * The Lakshmi chowki, measured from the photograph of the real board and redrawn as
 * paths. The board is 200 units wide with its dot at 0,0. Everything is seeded and
 * rounded, so the server and the browser always write exactly the same markup.
 */

type Point = readonly [number, number];
/** `span` is the pathLength at which the longest stroke in `d` measures 1. */
export type Stroke = { d: string; span: number };

/** Radius of the outermost circle: 0.62 of half the board. */
export const R = 62;
export const PETALS = 30;
/** One border motif, five to a side: 5 x 28 is the 140 units between the corners. */
const PERIOD = 28;
const INNER = 70;
const BAND = 93;
const LEAN = 13.5 / 19;
const TAU = Math.PI * 2;

function hand(seed: number) {
  const next = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  /** A slip of the finger, up to `size` either way. */
  return (size: number) => (next() * 2 - 1) * size;
}
type Hand = ReturnType<typeof hand>;

const round = (n: number) => Math.round(n * 100) / 100;

/**
 * Writes relative commands, but rounds against the absolute position so nothing drifts.
 * Two decimals for the close-up of the feet; elsewhere one is finer than the wobble.
 */
function pen(grain = 10) {
  let d = "", x = 0, y = 0;
  const snap = (n: number) => Math.round(n * grain) / grain;
  const num = (n: number) => {
    const s = String(round(n)).replace(/^(-?)0\./, "$1.");
    const joins = /[a-z]$/i.test(d) || s[0] === "-" || (s[0] === "." && /\.\d+$/.test(d));
    d += joins ? s : ` ${s}`;
  };
  return {
    to(command: string, ...points: Point[]) {
      d += command;
      const [ox, oy] = [x, y];
      for (const [px, py] of points) {
        x = snap(px); y = snap(py);
        num(command === "M" ? x : x - ox); num(command === "M" ? y : y - oy);
      }
    },
    close() { d += "z"; },
    get d() { return d; },
  };
}

function strokes(lines: Point[][]): Stroke {
  const p = pen();
  let total = 0, longest = 0;
  for (const line of lines) {
    let length = 0;
    line.forEach((a, i) => { if (i) length += Math.hypot(a[0] - line[i - 1][0], a[1] - line[i - 1][1]); });
    total += length; longest = Math.max(longest, length);
    p.to("M", line[0]);
    for (let i = 1; i < line.length - 1; i++) {
      const [a, b] = [line[i], line[i + 1]];
      const end: Point = i === line.length - 2 ? b : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      p.to("q", a, end);
    }
    if (line.length === 2) p.to("l", line[1]);
  }
  return { d: p.d, span: Math.max(1, round(total / longest - 0.005)) };
}

/** A smooth closed shape through the given points. */
function blob(points: Point[]) {
  const p = pen(100), n = points.length;
  const at = (i: number) => points[(i + n) % n];
  p.to("M", at(0));
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    p.to("c", [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], [c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6], c);
  }
  p.close();
  return p.d;
}

/** A pressed fingertip, never quite round. */
function dab([x, y]: Point, r: number, h: Hand, ry = r) {
  const turn = h(0.6);
  return blob([0, 1, 2, 3, 4, 5].map(i => {
    const a = turn + (i / 6) * TAU, k = 1 + h(0.045);
    return [x + Math.cos(a) * r * k, y + Math.sin(a) * ry * k];
  }));
}

/** A straight pull of paste, with points close enough together to waver. */
function pull(a: Point, b: Point, h: Hand, slip = 0.3, step = 9): Point[] {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(length / step));
  const [nx, ny] = [-(b[1] - a[1]) / length, (b[0] - a[0]) / length];
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i && i < n ? (i + h(0.25)) / n : i / n, off = h(slip);
    return [a[0] + (b[0] - a[0]) * t + nx * off, a[1] + (b[1] - a[1]) * t + ny * off];
  });
}

/** Where the paste ran thick: beads and short runs, drawn with a wider stroke on top of the line. */
function beads(lines: Point[][], h: Hand, every: number) {
  const p = pen();
  for (const line of lines) {
    let gap = every * (0.5 + h(0.4));
    for (let i = 1; i < line.length; i++) {
      const [a, b] = [line[i - 1], line[i]], length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const [ux, uy] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
      for (; gap < length; gap += every * (1 + h(0.8))) {
        const off = h(0.16), run = Math.max(0.01, h(2.4));
        const at: Point = [a[0] + ux * gap - uy * off, a[1] + uy * gap + ux * off];
        p.to(p.d ? "m" : "M", at);
        p.to("l", [at[0] + ux * run, at[1] + uy * run]);
      }
      gap -= length;
    }
  }
  return p.d;
}

function ringLine(radius: number, h: Hand): Point[] {
  const n = Math.round(radius * 0.46), start = -Math.PI / 2 + h(0.12);
  // The end runs a little past the beginning, as it does when a finger closes a circle.
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = start + (i / n) * (TAU + 0.03), r = radius + h(0.27);
    return [Math.cos(a) * r, Math.sin(a) * r];
  });
}

function rings(radii: number[], seed: number) {
  const h = hand(seed), lines = radii.map(r => ringLine(r * R, h));
  return { lines: lines.map(line => strokes([line])), beads: beads(lines, h, 13) };
}

/** Outlines traced from the photograph, in pixels from the central dot. */
const FOOT_SCALE = 0.0853;
const SOLES: Point[][] = [
  [[-50, -98], [-26, -78], [-26, -36], [-40, 6], [-37, 38], [-20, 72], [-14, 98], [-28, 121], [-58, 129], [-92, 126], [-112, 108], [-110, 72], [-102, 34], [-113, 4], [-136, -12], [-149, -38], [-145, -64], [-126, -84], [-90, -95]],
  [[22, -108], [16, -80], [26, -42], [40, 4], [42, 34], [35, 66], [40, 91], [60, 113], [94, 116], [120, 106], [130, 80], [126, 44], [121, 6], [130, -26], [149, -46], [153, -70], [135, -94], [100, -110], [58, -115]],
];
/** x, y, rx, ry, big toe first. */
const TOES = [
  [[-61, -135, 17, 24], [-88, -116, 11, 11], [-111, -104, 12, 11], [-136, -91, 12, 11], [-157, -78, 13, 10]],
  [[27, -148, 18, 26], [60, -133, 13, 13], [90, -123, 12, 13], [119, -115, 11, 11], [150, -101, 11, 10]],
];

function feet() {
  const h = hand(23);
  return SOLES.map((sole, i) => ({
    sole: blob(sole.map(([x, y]) => [x * FOOT_SCALE, y * FOOT_SCALE] as const)),
    toes: TOES[i].map(([x, y, rx, ry]) => dab([x * FOOT_SCALE, y * FOOT_SCALE], rx * FOOT_SCALE, h, ry * FOOT_SCALE)),
  }));
}

function star() {
  const h = hand(41), near = 0.272 * R, gap = 0.033 * R, rim = 0.572 * R;
  const spin = ([x, y]: Point, a: number): Point => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  const lines: Point[][] = [], tips: string[] = [];
  for (let side = 0; side < 6; side++) {
    // Even sides make the triangle that points up, odd sides the one that points down.
    const a = ((side * 2 + (side > 2 ? 1 : 0)) / 6) * TAU;
    for (let k = 0; k < 3; k++) {
      const y = near + k * gap, x = k ? Math.sqrt(rim * rim - y * y) : near * Math.sqrt(3) + 0.5;
      lines.push(pull([-x, y + h(0.15)], [x, y + h(0.15)], h, 0.22, 7).map(p => spin(p, a)));
    }
  }
  for (let i = 0; i < 6; i++) {
    const top = -near * 2 + 1.5, base = -(near + gap * 2) - 0.35, half = (base - top) * 0.6;
    const p = pen(), at = (x: number, y: number) => spin([x + h(0.2), y + h(0.2)], (i / 6) * TAU);
    p.to("M", at(0, top)); p.to("l", at(half, base)); p.to("l", at(-half, base)); p.close();
    tips.push(p.d);
  }
  return { sides: Array.from({ length: 6 }, (_, i) => strokes(lines.slice(i * 3, i * 3 + 3))), beads: beads(lines, h, 13), tips };
}

/** One petal: up from the ring, round the end and back down in a single pull. */
function petal(middle: number, half: number, foot: number, top: number, h: Hand, long = true): Stroke {
  const [l, r] = [half + h(0.004), half + h(0.004)], lift = h(0.4), tilt = h(0.35);
  const at = (a: number, radius: number): Point => [Math.cos(middle + a) * radius, Math.sin(middle + a) * radius];
  const mid = (foot + top) / 2;
  return strokes([[
    at(-l, foot), ...(long ? [at(-l + h(0.004), mid)] : []), at(-l * 0.99, top - 2.2), at(-l * 0.84, top - 0.2 + lift - tilt),
    at(0, top + 0.35 + lift), at(r * 0.84, top - 0.2 + lift + tilt), at(r * 0.99, top - 2.2), ...(long ? [at(r + h(0.004), mid)] : []), at(r, foot + h(0.2)),
  ]]);
}

function petals() {
  const h = hand(67), step = TAU / PETALS;
  // Neighbouring petals meet in a small pool of paste.
  const pools = pen();
  for (let i = 0; i < PETALS; i++) {
    const a = (i + 0.5) * step - Math.PI / 2, near = 0.835 * R + h(0.6), far = 0.86 * R;
    pools.to("M", [Math.cos(a) * near, Math.sin(a) * near]); pools.to("l", [Math.cos(a) * far, Math.sin(a) * far]);
  }
  const each = Array.from({ length: PETALS }, (_, i) => {
    const middle = -Math.PI / 2 + i * step + h(0.006);
    return { white: petal(middle, step * 0.485, 0.645 * R, 0.885 * R, h), yellow: petal(middle, step * 0.29, 0.662 * R, 0.83 * R, h, false) };
  });
  return { each, pools: pools.d };
}

/** A fat drop of paste pulled in towards the middle of the flower. */
function drop([cx, cy]: Point, angle: number, from: number, to: number, half: number, h: Hand) {
  const a = angle + h(0.07), end = to + h(0.45), w = half * (1 + h(0.12)), [c, s] = [Math.cos(a), Math.sin(a)];
  const at = (along: number, across: number): Point => [cx + c * along - s * across, cy + s * along + c * across];
  const waist = from + (end - from) * (0.66 + h(0.05)), round = ((end - waist) * 4) / 3, p = pen();
  p.to("M", at(from, 0));
  p.to("c", at(from + (waist - from) * 0.4, w * 0.4), at(from + (waist - from) * 0.6, w), at(waist, w));
  p.to("c", at(waist + round, w * 1.02), at(waist + round, -w * 1.02), at(waist, -w));
  p.to("c", at(from + (waist - from) * 0.6, -w), at(from + (waist - from) * 0.4, -w * 0.4), at(from, 0));
  p.close();
  return p.d;
}

/** One side of the border, drawn as the top edge; the others are turned copies. */
function side(seed: number, shift: number) {
  const h = hand(seed), low = -BAND, high = -74;
  const rails = [70, 72, 74, 93, 95, 97].map(y => pull([-98.4 + h(0.5), -y], [98.4 + h(0.5), -y], h, 0.32, 10));
  const zigzag: Point[][] = [], hatch: Point[][] = [], dots: string[] = [], flowers: string[][] = [];
  const add = (into: Point[][], [ax, ay]: Point, [bx, by]: Point) => {
    // Motifs that run into the corner stop at its line, as they do on the board.
    const cut = (x: number): number => Math.min(INNER, Math.max(-INNER, x));
    const [x1, x2] = [cut(ax), cut(bx)];
    if (Math.abs(x1 - x2) < 1) return;
    const y = (x: number) => ay + ((x - ax) / (bx - ax)) * (by - ay);
    into.push(pull([x1, y(x1)], [x2, y(x2)], h, 0.22, 6.5));
  };
  for (let k = -1; k <= 5; k++) {
    const u = -INNER + shift + k * PERIOD;
    add(zigzag, [u, high], [u + 13.5, low]);
    add(zigzag, [u + PERIOD, high], [u + PERIOD - 13.5, low]);
    add(zigzag, [u + 9.5, high], [u + 18.7, high - 13]);
    for (let b = 12.8 + h(0.3); b < 26; b += 3.2 + h(0.25)) {
      const t = (b - 9.5) / (2 * LEAN) - 0.3;
      add(hatch, [u + b, high], [u + b - t * LEAN, high - t]);
    }
    // Each dot is a round-ended stroke too short to look like one.
    const row = pen();
    for (let i = 0; i < 4; i++) {
      const rise = 3.2 + i * 3.75, x = u + 4.9 + rise * LEAN + h(0.25);
      if (Math.abs(x) > INNER - 2) continue;
      row.to("M", [x, high - rise + h(0.2)]); row.to("l", [x + h(0.35), high - rise + h(0.35)]);
    }
    if (row.d) dots.push(row.d);
    const flower = [[17, 9.8, 1.7], [52, 9.2, 1.9], [90, 12.2, 2.3], [128, 9.2, 1.9], [163, 9.8, 1.7]]
      .filter(([a, to]) => Math.abs(u + Math.cos((a / 360) * TAU) * to) < INNER - 1 && Math.abs(u) < INNER - 1)
      .map(([a, to, w]) => drop([u, low + 0.6], (a / 360) * TAU, 2.5, to, w, h));
    if (flower.length) flowers.push([dab([u, low + 0.9], 1.5, h), ...flower]);
  }
  const corner = Array.from({ length: 8 }, (_, i) =>
    drop([-83.5, -83.5], (i / 8) * TAU, 2.4, i % 2 ? 6.8 : 8.4, i % 2 ? 1.55 : 2.05, h));
  return {
    rails: rails.map(line => strokes([line])),
    beads: beads([...rails, ...zigzag], h, 17),
    zigzag: strokes(zigzag), hatch: strokes(hatch), dots, flowers,
    corner: [dab([-83.5, -83.5], 1.45, h), ...corner],
  };
}

export function chowki() {
  return {
    dot: dab([0.3, 0], 0.03 * R, hand(7)),
    feet: feet(),
    star: star(),
    innerRing: rings([0.58, 0.61, 0.64], 53),
    petals: petals(),
    outerRing: rings([0.94, 0.97, 1], 89),
    /** Two hand-drawn sides, each used twice. Together they carry the four corners. */
    sides: [side(101, 5.5), side(131, 15)],
  };
}
