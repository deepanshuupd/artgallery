import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const modules = new Map();
function load(file) {
  const path = resolve(root, file);
  if (modules.has(path)) return modules.get(path).exports;
  const { outputText } = ts.transpileModule(readFileSync(path, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 } });
  const loaded = { exports: {} };
  modules.set(path, loaded);
  new Function('require', 'module', 'exports', outputText)(name => {
    if (name.endsWith('.module.css')) return new Proxy({}, { get: (_, key) => String(key) });
    if (!/^(@\/|\.)/.test(name)) return require(name);
    const base = name.startsWith('@/') ? resolve(root, 'src', name.slice(2)) : resolve(dirname(path), name);
    return load([`${base}.ts`, `${base}.tsx`].find(existsSync));
  }, loaded, loaded.exports);
  return loaded.exports;
}
const { getListingSize, isDrawable } = load('src/lib/product-size.ts');
const { layoutScale, references } = load('src/lib/scale-layout.ts');
const { productShapes } = load('src/data/product-shapes.ts');
const { ScaleDrawing } = load('src/components/products/scale-drawing.tsx');
const size = (details, description = '') => getListingSize({ name: 'Aipan piece', description, story: '', details });
const draw = (details, props = {}) => {
  const listed = size(details);
  assert.ok(isDrawable(listed), details.join(' | '));
  return renderToStaticMarkup(React.createElement(ScaleDrawing, { size: listed, ...props }));
};

test('two different sizes for the same piece are never settled silently', () => {
  // The wording of the Lakshmi chowki listing.
  const chowki = size(['Material : Wood', 'Size: 8*8inch'], 'A handcrafted wooden chowki.\nSize: 16 × 16 inches\nMade in Pithoragarh.');
  assert.equal(chowki.state, 'conflict');
  assert.equal(isDrawable(chowki), false);
});
test('a missing size, a choice of sizes or a third side is not drawn', () => {
  for (const details of [[], ['Material: Wood'], ['A4 size photo frame'], ['Size: Universal fit'], ['Size: 8 inch, 10 inch, 12 inch'], ['Size: 8 inch or 12 inch'], ['Artwork size: 10 inch'], ['Size: 4 × 4 × 6 inch']])
    assert.equal(isDrawable(size(details)), false, details.join(' | '));
});
test('different parts of one piece are not a conflict', () => {
  for (const [details, description] of [
    [['Frame size: 14 inch', 'Artwork size: 10 inch'], ''],
    [['Size: 12 inch', 'Mirror size: 6 inch'], ''],
    [['Size: 12 inch', 'Thickness: 3 mm'], ''],
    [['Size: 3 inch'], 'A 3-inch keychain with a 30 mm magnet.'],
    [['Size: 12 inch'], 'It measures 30.5 cm across.'],
    [['Size: 12 inch'], 'A 12-inch piece.'],
  ]) assert.notEqual(size(details, description).state, 'conflict', details.join(' | '));
});
test('a thickness is never drawn as a side, even a doubtful one', () => {
  // The Traditional Aipan wall hanging says this; 5 inch is probably a slip for 5 mm.
  for (const line of ['Size :8 inch  Thicness - 5 inch', 'Size : 12 inch with 2 mm thickness', '• Product Size: 5 Inches • Thickness: 4 MM']) {
    const listed = size([line]);
    assert.equal(listed.state, 'clear', line);
    assert.equal(listed.size.values.length, 1, line);
    assert.doesNotMatch(draw([line]), /thick/i);
  }
  assert.match(draw(['Size :8 inch  Thicness - 5 inch'], { shape: 'round' }), /this piece, 20\.3 cm \(8 inch\) across,/);
});
test('length and width on separate lines are read as two sides', () => {
  assert.deepEqual(size(['Length - 40inch', 'Width - 2.5inch']).size.values, [40, 2.5]);
});
test('the drawing keeps both objects at one scale and inside its frame', () => {
  for (const [mm, shape] of [[[203, 203], 'square'], [[304.8]], [[304.8], 'round'], [[1016, 101.6]], [[63.5]], [[76.2], 'round'], [[210, 297], 'landscape'], [[355.6, 355.6]]]) {
    const plan = layoutScale(mm, shape);
    const reference = references[plan.reference];
    assert.ok(Math.abs(plan.other.w / reference.across - plan.scale) < 1e-9 && Math.abs(plan.other.h / reference.up - plan.scale) < 1e-9);
    assert.ok(Math.abs(Math.max(plan.piece.w, plan.piece.h) / plan.scale - Math.max(...mm)) < 1e-6);
    for (const box of [plan.piece, plan.other]) assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.w <= plan.width + .01 && box.y + box.h <= plan.height + .01, JSON.stringify([mm, plan]));
    if (!plan.stacked) assert.ok(plan.piece.x + plan.piece.w < plan.other.x);
    assert.equal(plan.reference, Math.max(...mm) < 120 ? 'coin' : 'a4');
  }
});
test('the drawing says its measurements in words, and what it cannot know', () => {
  assert.match(draw(['Size: 12 inch'], { shape: 'round' }), /role="img" aria-label="Drawn to scale: this piece, 30\.5 cm \(12 inch\) across, beside an A4 sheet, 21 × 29\.7 cm\."/);
  assert.match(draw(['Size: 2.5 inch']), /this piece, 6\.4 cm \(2\.5 inch\), beside a ₹10 coin, 2\.7 cm/);
  assert.match(draw(['Size: 2.5 inch']), /The listing gives one measurement, so the dashed line is the space this piece fits in, not its shape\./);
  assert.doesNotMatch(draw(['Size: 3*4 inch']), /The listing gives one measurement/);
  assert.match(draw(['Size: 48mm'], { shape: 'round', ofSet: true }), /one piece of the set, 4\.8 cm.*This is one piece of the set\./);
  assert.match(draw(['Available size : 9.5inch mdf base with 6inch mirror'], { shape: 'round' }), /with a 15\.2 cm mirror.*The inner circle is the 6 inch mirror\./);
  assert.match(draw(['Length : 40inch', 'Width : 4inch'], { shape: productShapes['lotus-bandarwar'] }), /The listed size is for the strip\./);
});
test('the drawing is made on the server and linked only when there is one', () => {
  const read = file => readFileSync(resolve(root, file), 'utf8');
  assert.doesNotMatch(read('src/components/products/scale-drawing.tsx'), /use client/);
  assert.match(read('src/app/[category]/[slug]/page.tsx'), /isDrawable\(size\)\s*\? <ScaleDrawing/);
  const view = read('src/components/products/product-detail-view.tsx');
  assert.doesNotMatch(view, /import .*(?:scale-drawing|product-size)/);
  assert.match(view, /\{sizeDrawing && <a href="#size-to-scale">/);
});
