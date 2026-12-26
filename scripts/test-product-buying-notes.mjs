import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = readFileSync(resolve(root, 'src/data/product-buying-notes.ts'), 'utf8');
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
const loaded = { exports: {} };
new Function('module', 'exports', outputText)(loaded, loaded.exports);
const notes = Object.entries(loaded.exports.productBuyingNotes);

test('every buying note is complete and written for one piece', () => {
  const seen = new Map();
  for (const [slug, note] of notes) {
    assert.ok(note.title && note.paragraphs.length >= 1, `${slug} is complete`);
    for (const text of [note.title, ...note.paragraphs]) {
      assert.ok(!seen.has(text), `${slug} repeats text from ${seen.get(text)}`);
      seen.set(text, slug);
    }
  }
});

test('buying notes quote no price, which would go stale', () => {
  for (const [slug, note] of notes) assert.doesNotMatch(JSON.stringify(note), /₹|\bRs\b/, slug);
});

test('buying notes avoid stock praise and lists of search terms', () => {
  const filler = /perfect for|ideal for|good for|thoughtfully|curated|elevate|timeless|elegan|seamless|cherish|unforgettable|memorable|divine|whether you|touch of|not just|look no further|—/i;
  for (const [slug, note] of notes) assert.doesNotMatch([note.title, ...note.paragraphs].join(' '), filler, slug);
});

test('customer words in a note match the approved customer notes', () => {
  const approved = readFileSync(resolve(root, 'src/data/customer-notes.ts'), 'utf8');
  for (const [slug, note] of notes) {
    for (const [, quote] of note.paragraphs.join(' ').matchAll(/“([^”]+)”/g)) assert.ok(approved.includes(quote.replace(/\.$/, '')), `${slug} quotes: ${quote}`);
  }
});

test('the product page renders the note on the server', () => {
  assert.match(readFileSync(resolve(root, 'src/app/[category]/[slug]/page.tsx'), 'utf8'), /<ProductBuyingNotes note=\{buyingNote\}/);
  assert.doesNotMatch(readFileSync(resolve(root, 'src/components/products/product-buying-notes.tsx'), 'utf8'), /use client/);
});
