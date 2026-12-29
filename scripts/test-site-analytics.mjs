import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const source = readFileSync(new URL('../src/components/analytics/site-analytics.tsx', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } });
const loaded = { exports: {} };
const jsx = (type, props) => ({ type, props });
new Function('require', 'module', 'exports', outputText)(name => name === 'react/jsx-runtime' ? { jsx, jsxs: jsx, Fragment: 'fragment' } : { Analytics: 'a', SpeedInsights: 's' }, loaded, loaded.exports);

test('admin visits are dropped and shop visits are kept, for both tools', () => {
  const tools = loaded.exports.SiteAnalytics().props.children;
  assert.deepEqual(tools.map(tool => tool.type), ['a', 's']);
  for (const { props: { beforeSend } } of tools) {
    for (const path of ['/admin', '/admin/products', '/admin?x=1']) assert.equal(beforeSend({ url: `https://www.kumaonrang.com${path}` }), null);
    assert.equal(beforeSend({ url: 'https://www.kumaonrang.com/order/3f2b8c1e-0000-4000-8000-000000000000' }).url, 'https://www.kumaonrang.com/order/private');
    for (const path of ['/', '/cart', '/administrator', '/aipan-frames/x']) assert.ok(beforeSend({ url: `https://www.kumaonrang.com${path}` }));
  }
});
