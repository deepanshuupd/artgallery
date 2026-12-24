import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const modules = new Map();
function load(file) {
  const path = resolve(root, file);
  if (modules.has(path)) return modules.get(path).exports;
  const { outputText } = ts.transpileModule(readFileSync(path, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  const loaded = { exports: {} };
  modules.set(path, loaded);
  const localRequire = name => {
    if (name.startsWith('@/') || name.startsWith('.')) {
      const base = name.startsWith('@/') ? resolve(root, 'src', name.slice(2)) : resolve(dirname(path), name);
      const target = [base + '.ts', base + '.tsx'].find(existsSync);
      if (!target) throw new Error(`Unknown local import: ${name}`);
      return load(target);
    }
    return require(name);
  };
  new Function('require', 'module', 'exports', outputText)(localRequire, loaded, loaded.exports);
  return loaded.exports;
}

const { productSearchSnippets } = load('src/data/search-snippets.ts');
const product = { id: 'x', name: 'Test', category: 'Frames', price: 1400, description: '', details: [], images: [], image: '' };

test('search titles and descriptions fit what Google shows', () => {
  for (const [slug, snippet] of Object.entries(productSearchSnippets)) {
    assert.ok(snippet.title.length <= 47, `${slug} title is ${snippet.title.length} characters`);
    const description = snippet.description(product);
    assert.ok(description.length <= 160, `${slug} description is ${description.length} characters`);
    assert.match(description, /₹1,400/, `${slug} description uses the live price`);
    assert.ok(snippet.description({ ...product, category: 'Keychains', price: 100 }).length <= 160, `${slug} keychain description fits`);
  }
});

test('the not-found page passes its own metadata through', () => {
  assert.match(readFileSync(resolve(root, 'app/not-found.tsx'), 'utf8'), /export \{ default, metadata \}/);
  const page = readFileSync(resolve(root, 'src/app/not-found.tsx'), 'utf8');
  assert.match(page, /robots: \{ index: false, follow: true \}/);
  assert.match(page, /canonical: null/);
});

test('the retired couple keychain URL points to a live product', () => {
  assert.match(readFileSync(resolve(root, 'src/lib/catalog.ts'), 'utf8'), /"pahadi-keychains\/i-uttarakhand-pahadi-couple-keychain": "i-uttarakhand-couple-keychain"/);
});
