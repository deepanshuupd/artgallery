import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const source = readFileSync(new URL("../src/lib/chowki-geometry.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } });
function load(globals = {}) {
  const exports = {};
  runInNewContext(outputText, { exports, ...globals });
  return exports;
}
const { chowki, PETALS, R } = load();
const board = chowki();
const start = d => d.match(/^M(-?[\d.]+?)(?=[ -]|\.\d*\.)\s?(-?[\d.]+)/)?.slice(1).map(Number)
  ?? d.match(/-?\d*\.?\d+/g).slice(0, 2).map(Number);

test("the chowki has the counts measured on the real board", () => {
  assert.equal(PETALS, 30);
  assert.equal(board.petals.each.length, 30);
  assert.ok(board.petals.each.every(petal => petal.white.d && petal.yellow.d));
  assert.equal(board.star.tips.length, 6);
  assert.equal(board.star.sides.length, 6);
  for (const side of board.star.sides) assert.equal(side.d.match(/M/g).length, 3, "every star side is three lines");
  assert.equal(board.innerRing.lines.length, 3);
  assert.equal(board.outerRing.lines.length, 3);
  assert.equal(board.feet.length, 2);
  for (const foot of board.feet) assert.equal(foot.toes.length, 5);
});

test("four corners each hold a dot and eight petals", () => {
  // Two drawn sides, each used twice, each carrying one corner.
  assert.equal(board.sides.length * 2, 4);
  for (const { corner } of board.sides) assert.equal(corner.length - 1, 8);
});

test("every side repeats four or five motifs between triple lines", () => {
  for (const side of board.sides) {
    assert.equal(side.rails.length, 6);
    const whole = side.flowers.filter(flower => flower.length === 6).length;
    assert.ok(whole >= 4 && whole <= 5, `${whole} whole half-flowers`);
    assert.ok(side.dots.filter(row => row.match(/M/g).length === 4).length >= 4);
  }
});

test("petals are spaced evenly around the ring, one every 12 degrees", () => {
  const angles = board.petals.each.map(({ white }) => {
    const [x, y] = start(white.d);
    assert.ok(Math.abs(Math.hypot(x, y) / R - 0.645) < 0.01);
    return (Math.atan2(y, x) * 180) / Math.PI;
  });
  angles.forEach((angle, i) => {
    const step = (angles[(i + 1) % angles.length] - angle + 360) % 360;
    assert.ok(Math.abs(step - 12) < 1.6, `gap ${i} is ${step}`);
  });
});

test("the drawing is identical every time, without chance, clocks or locale", () => {
  const fixed = Object.create(Math, { random: { value() { throw new Error("Math.random at render"); } } });
  const again = load({ Math: fixed, Date: undefined, Intl: undefined }).chowki();
  assert.equal(JSON.stringify(again), JSON.stringify(board));
  assert.equal(JSON.stringify(chowki()), JSON.stringify(board));
});

test("paths are finite, compact and rounded to two decimals at most", () => {
  const text = JSON.stringify(board);
  assert.ok(!/NaN|Infinity|undefined|e-\d/.test(text));
  const paths = [...text.matchAll(/"(M[^"]+)"/g)].map(match => match[1]);
  assert.ok(paths.length > 100);
  for (const d of paths) {
    assert.match(d, /^[MmLlQqCcz\d.\s-]+$/);
    assert.ok(!/\.\d{3}/.test(d), d.slice(0, 60));
  }
  assert.ok(text.length < 40_000, `${text.length} characters of geometry`);
});

test("five taps draw the chowki and end on the one in the shop", () => {
  const read = file => readFileSync(new URL(`../src/${file}`, import.meta.url), "utf8");
  const section = read("components/aipan/bindu-chowki.tsx"), css = read("components/aipan/bindu-chowki.module.css");
  assert.equal(section.match(/const DOT = "([^"]+)"/)[1], board.dot, "the waiting dot is the drawing's own dot");
  assert.match(section, /import\("\.\/chowki-drawing"\)/);
  assert.doesNotMatch(section, /from "(@\/lib\/chowki-geometry|\.\/chowki-drawing)"/, "the geometry must not ship with the page");
  for (const words of ["Tap to draw", "Tap again", "One last tap"]) assert.ok(section.includes(`"${words}"`), `prompts "${words}"`);
  assert.match(section, /setTimeout\(reveal, REST_MS\)/, "the last tap leads to the real chowki by itself");
  assert.match(section, /product\.price[\s\S]*<AddToCartButton[\s\S]*View this chowki/, "it is then promoted with its price and a way to buy it");
  assert.match(section, /Skip to the real chowki/, "nobody has to tap five times");
  assert.match(section, /aria-live="polite" aria-atomic="true"/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  const homepage = read("app/page.tsx");
  assert.match(homepage, /product\.slug === "aipan"/, "only the chowki that was drawn may be shown as the real one");
  const order = ["HeroSection", "FeaturedCollections", "BinduChowki", "CustomerNotes", "ShopPicks", "CuratedHampersSection", "HeritageStory"]
    .map(name => homepage.indexOf(`<${name}`));
  assert.ok(order.every((place, index) => place > (order[index - 1] ?? 0)), "the homepage keeps the owner's section order");
});
