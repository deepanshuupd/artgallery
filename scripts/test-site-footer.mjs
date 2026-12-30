import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);

function load(file) {
  const { outputText } = ts.transpileModule(readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 },
  });
  const loaded = { exports: {} };
  const localRequire = name => {
    if (name === 'next/link') return function MockLink({ children, prefetch, ...props }) { return React.createElement('a', props, children); };
    if (name.endsWith('.module.css')) return new Proxy({}, { get: (_, key) => String(key) });
    if (name.startsWith('@/')) return load(['.ts', '.tsx'].map(ext => resolve(root, 'src', name.slice(2) + ext)).find(existsSync));
    return require(name);
  };
  new Function('require', 'module', 'exports', outputText)(localRequire, loaded, loaded.exports);
  return loaded.exports;
}

const { SiteFooter } = load(resolve(root, 'src/components/layout/site-footer.tsx'));
const { collections } = load(resolve(root, 'src/lib/collections.ts'));
const html = renderToStaticMarkup(React.createElement(SiteFooter));
const links = [...html.matchAll(/href="(\/[^"]*)"/g)].map(match => match[1]);

test('the footer reaches every category, guide and policy page, once each', () => {
  const pages = ['/', '/collection', ...collections.map(collection => `/${collection.slug}`), '/curated-hampers', '/uttarakhand-gifts', '/diwali-gifts',
    '/how-to-order', '/shipping-policy', '/returns-policy', '/privacy-policy', '/bulk-orders', '/contact', '/about', '/customer-stories', '/aipan-art'];
  assert.deepEqual([...links].sort(), pages.sort());
});

test('footer links lead to pages that exist', () => {
  const slugs = new Set(collections.map(collection => `/${collection.slug}`));
  for (const link of links) assert.ok(slugs.has(link) || existsSync(resolve(root, 'src/app', `.${link}`, 'page.tsx')), link);
});

test('WhatsApp and Instagram open safely and say that they open a new tab', () => {
  const external = [...html.matchAll(/<a [^>]*href="https:[^>]*>.*?<\/a>/g)].map(match => match[0]);
  assert.equal(external.length, 2);
  for (const link of external) { assert.match(link, /rel="[^"]*noreferrer|rel="noopener/); assert.match(link, /opens in a new tab/); }
});
