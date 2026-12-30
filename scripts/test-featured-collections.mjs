import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = file => readFileSync(new URL(`../src/${file}`, import.meta.url), "utf8");
const section = read("components/home/featured-collections.tsx");
const css = read("components/home/featured-collections.module.css");

test("all four ranges are ordinary links, each with a price and a named button", () => {
  for (const name of ["Keychains", "Frames", "Fridge Magnets", "Personalized Gifts"]) assert.ok(section.includes(`name: "${name}"`), name);
  assert.match(section, /href=\{`\/\$\{getCategoryPath\(collection\.name\)\}`\}/);
  assert.match(section, /formatPrice\(fromPrice\)/);
  assert.match(section, /with delivery/, "keychain prices say that delivery is inside");
  for (const action of ["Shop keychains", "Shop frames", "Shop magnets", "Shop gifts"]) assert.ok(section.includes(action), action);
});

test("the pictures are always visible: nothing waits for scrolling or an animation", () => {
  assert.doesNotMatch(section, /scrollY|addEventListener|IntersectionObserver|requestAnimationFrame|useEffect/);
  assert.doesNotMatch(css, /position: sticky|svh|@keyframes|opacity: 0/);
  assert.match(css, /prefers-reduced-motion: reduce/);
});

test("the shop buttons are thumb-sized", () => {
  assert.match(css, /\.action \{[^}]*min-height: 44px/);
});
