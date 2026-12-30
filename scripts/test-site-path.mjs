import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import test from "node:test";
import ts from "typescript";

function load(pathname) {
  const exports = {};
  const compiled = ts.transpileModule(readFileSync("src/lib/site-path.ts", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  });
  runInNewContext(compiled.outputText, { exports, require: () => ({ usePathname: () => pathname }) });
  return exports;
}

test("Vercel's internal homepage name matches the address the browser sees", () => {
  assert.equal(load("/index").useSitePath(), "/");
  assert.equal(load("/").useSitePath(), "/");
});

test("every other address is left alone", () => {
  for (const path of ["/about", "/collection", "/index/more", "/frames/index"]) assert.equal(load(path).useSitePath(), path);
});

test("shared site chrome never reads the raw pathname", () => {
  for (const file of ["src/components/layout/site-header.tsx", "src/components/festive/diwali-rocket-bottle.tsx"]) {
    assert.doesNotMatch(readFileSync(file, "utf8"), /usePathname/, file);
  }
});
