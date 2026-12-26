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
    assert.ok(note.title && note.paragraphs.length >= 2 && note.goodFor.length >= 3, `${slug} is complete`);
    for (const text of [note.title, ...note.paragraphs]) {
      assert.ok(!seen.has(text), `${slug} repeats text from ${seen.get(text)}`);
      seen.set(text, slug);
    }
  }
});

test('buying notes quote no price, which would go stale', () => {
  for (const [slug, note] of notes) assert.doesNotMatch(JSON.stringify(note), /₹|\bRs\b/, slug);
});

test('the product page renders the note on the server', () => {
  assert.match(readFileSync(resolve(root, 'src/app/[category]/[slug]/page.tsx'), 'utf8'), /<ProductBuyingNotes note=\{buyingNote\}/);
  assert.doesNotMatch(readFileSync(resolve(root, 'src/components/products/product-buying-notes.tsx'), 'utf8'), /use client/);
});
