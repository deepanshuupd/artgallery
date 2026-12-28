import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const source = readFileSync(new URL('../src/lib/catalogue-text.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
const { cleanProductName, cleanListingText } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);

test('separators go, but facts a buyer needs stay', () => {
  assert.equal(cleanProductName('Dry fruit Potli ||Set of 25 ||'), 'Dry fruit Potli, set of 25');
  assert.equal(cleanProductName('Barati badge || Female design'), 'Barati badge, female design');
  assert.equal(cleanProductName('Meri Pahadan Keychain || Pahadi Keychain ||'), 'Meri Pahadan Keychain');
  assert.equal(cleanProductName('Handmade Aipan Chowki || Traditional Aipan Chowki ||'), 'Handmade Aipan Chowki');
});

test('a decorative ending emoji goes; the heart in the design stays', () => {
  assert.equal(cleanProductName('Handcrafted Aipan Mirror 🪞'), 'Handcrafted Aipan Mirror');
  assert.equal(cleanProductName('I ❤️ Uttarakhand Fridge Magnet'), 'I ❤️ Uttarakhand Fridge Magnet');
});

test('known typos and escaped punctuation are corrected, clean text is untouched', () => {
  assert.equal(cleanProductName('Dulhe ki Bhn || Weeding Badge ||'), 'Dulhe ki Behen, wedding badge');
  assert.equal(cleanListingText('Order 1 week in advance\\.'), 'Order 1 week in advance.');
  assert.equal(cleanListingText('Arcylic, 8*8inch'), 'Acrylic, 8*8inch');
  for (const name of ['Maa Durga Aipan Frame', 'Bride Squad Badge / Brooch', 'Om Aipan Wall Decor – Design 2', '']) assert.equal(cleanProductName(name), name);
});
