import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const source = readFileSync(new URL('../src/components/products/product-detail-view.tsx', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 },
}).outputText;
const element = React.createElement;
const product = {
  id: 'frame', name: 'Aipan frame', category: 'Frames', price: 1400,
  image: '/images/frame.webp', images: [],
  description: 'A hand-painted frame. A longer story.', details: ['MDF base'], inStock: true,
};
let checkoutOn = true;
function load(react = React, observer, discount = null) {
  const loadedModule = { exports: {} };
  const imports = {
    react,
    'next/image': ({ fill, priority, ...props }) => element('img', props),
    'next/link': ({ prefetch, ...props }) => element('a', props),
    '@/lib/product-image': { getProductImageUrls: p => p.image ? [p.image] : [], getProductImage: (p, src) => ({ src, cardSrc: src, alt: p.name }) },
    '@/lib/pricing': { formatPrice: value => `INR ${value}`, getDiscount: () => null },
    '@/lib/keychain-delivery': { includedDelivery: p => p.category === 'Keychains' ? 100 : 0, shownPrice: p => p.price + (p.category === 'Keychains' ? 100 : 0), shownDiscount: () => discount },
    '@/lib/commerce-events': { commerceEvent() {} },
    '@/lib/whatsapp': { orderUnit: (_name, category) => category === 'Curated Hampers' ? { one: 'hamper', many: 'hampers' } : { one: 'item', many: 'items' } },
    '@/components/icons': { WhatsAppIcon: () => null, CameraIcon: () => null },
    './whatsapp-order-sheet': { WhatsAppOrderSheet: () => null },
    './quantity-control': { QuantityControl: ({ value, minimum }) => element('input', { 'aria-label': 'Quantity', value, min: minimum, readOnly: true }) },
    './use-product-dialog': { useProductDialog: () => ({ current: null }) },
    './product-story': { ProductStory: () => null },
    '@/data/shop-ordering': { shopOrdering: { dispatch: 'If your requested quantity is in stock, dispatch takes 2–3 days.', shipping: 'Delivery goes by packed size.', payment: 'Pay by UPI at checkout.' }, shopDelivery: { freeAbove: 1999 }, checkoutEnabled: checkoutOn },
    '@/lib/checkout': { needsWording: p => /customised/i.test(p.name),
      orderTotals: subtotal => ({ subtotal, discount: 0, delivery: subtotal > 1999 ? 0 : 100, total: subtotal + (subtotal > 1999 ? 0 : 100) }) },
    '@/lib/delivery': { parcelTotal: () => 400 },
    '@/lib/shop-offer': { freeDeliveryAbove: () => 1999 },
    '@/components/offer/offer-deal': { OfferDeal: () => null },
    '@/lib/product-highlights': { getMinimumPieceQuantity: p => p.minimum ?? 1, getProductHighlights: () => [{ label: 'Material', value: 'MDF' }] },
    './inspectable-product-photo': { InspectableProductPhoto: () => null },
    '@/components/layout/photo-frame': { PhotoFrame: props => element('span', props) },
    '@/components/cart/cart-controls': { AddToCartButton: ({ unavailable, quantity, iconOnly }) => element('button', { disabled: unavailable, 'data-quantity': quantity }, iconOnly ? 'Cart icon' : 'Add to cart'), BuyNowButton: ({ quantity }) => element('button', { 'data-quantity': quantity }, 'Buy now') },
  };
  const localRequire = name => name.endsWith('.module.css')
    ? { __esModule: true, default: new Proxy({}, { get: (_, key) => String(key) }) }
    : imports[name] ?? require(name);
  new Function('require', 'module', 'exports', 'IntersectionObserver', compiled)(localRequire, loadedModule, loadedModule.exports, observer);
  return loadedModule.exports.ProductDetailView;
}
const View = load();
const render = overrides => renderToStaticMarkup(element(View, { product: { ...product, ...overrides } }));

test('quick purchase is available in initial HTML, with subtotal and the delivery charge', () => {
  const html = render();
  assert.match(html, /<aside class="mobileBar" aria-label="Quick purchase">/);
  assert.match(html, /INR 1400/);
  assert.match(html, /<strong>INR 1500<\/strong><span>1 item · delivery included/);
  assert.match(html, /<button data-quantity="1">Cart icon<\/button><button data-quantity="1">Buy now<\/button><\/aside>/);
  assert.match(html, /INR 1400 \+ INR 100 delivery = <strong>INR 1500 in all\.<\/strong> One delivery charge per order, free above INR 1999/);
  // One clear way to buy: WhatsApp is a question link, not a second order button.
  assert.match(html, /Question first\? Ask Sneha/);
  assert.doesNotMatch(html, /Order via WhatsApp|Ask on WhatsApp|Confirm availability/);
  assert.match(render({ name: 'Customised Aipan Nameplate' }), /Made for you, with your names or wording/);
  assert.doesNotMatch(html, /<aside[^>]*hidden/);
});
test('buying comes straight after the price, with the facts right below and fulfilment expandable', () => {
  const html = render();
  const actions = html.indexOf('class="buyingActions"');
  assert.ok(actions < html.indexOf('class="fulfilmentDetails"'));
  assert.ok(html.indexOf('class="price"') < actions);
  assert.ok(actions < html.indexOf('class="highlights"'));
  assert.ok(html.indexOf('class="gallery"') < html.indexOf('class="identity"'));
  assert.match(html, /<details class="fulfilmentDetails"><summary>/);
  assert.match(html, /dispatch takes 2–3 days/);
  assert.match(html, /Change-of-mind returns aren’t accepted/);
  assert.match(html, /href="\/shipping-policy"/);
  assert.match(html, /href="\/returns-policy"/);
});
test('quick purchase respects minimum quantities and out-of-stock enquiries', () => {
  const html = render({ minimum: 10 });
  assert.match(html, /INR 14000/);
  assert.match(html, /10 items · free delivery/);
  assert.match(html, /10 × INR 1400, free delivery = <strong>INR 14000 in all/);
  assert.match(html, /data-quantity="10"/);
  const out = render({ inStock: false });
  assert.match(out, /<button disabled="" data-quantity="1">Add to cart/);
  assert.match(out, /Ask Sneha<\/button><\/aside>/);
  assert.doesNotMatch(out, /dispatch takes 2–3 days/);
});
test('an unphotographed piece offers a photo enquiry before a purchase', () => {
  const html = render({ image: '' });
  assert.match(html, /A closer look, first/);
  assert.match(html, /Request a photo/);
  assert.match(html, /current photo and dimensions/);
  assert.doesNotMatch(html, /Add to cart|Photo coming soon|aria-label="Quantity"/);
  assert.match(html, /<span>Listed price<\/span>/);
  assert.doesNotMatch(html, /Buy now/);
});
test('the mobile subtotal identifies a ready-made hamper rather than an individual piece', () => {
  assert.match(render({ category: 'Curated Hampers' }), /1 hamper · delivery included/);
});
test('one observer hides only the duplicate bar and disconnects on unmount', () => {
  const effects = [], updates = [];
  let instance;
  class Observer {
    constructor(callback, options) { this.callback = callback; this.options = options; instance = this; }
    observe(target) { this.target = target; }
    disconnect() { this.disconnected = true; }
  }
  const react = { ...React,
    useId: () => 'test-id', useRef: () => ({ current: {} }),
    useState: initial => [initial, value => updates.push(value)],
    useEffect: effect => effects.push(effect),
  };
  load(react, Observer)({ product });
  const cleanup = effects[0]();
  assert.ok(instance.target);
  assert.deepEqual(instance.options.threshold, [0, .5]);
  instance.callback([{ isIntersecting: true, intersectionRatio: .25 }]);
  instance.callback([{ isIntersecting: true, intersectionRatio: .75 }]);
  instance.callback([{ isIntersecting: false, intersectionRatio: 0 }]);
  assert.deepEqual(updates, [false, true, false]);
  cleanup();
  assert.equal(instance.disconnected, true);
});

test('with checkout switched off, product pages keep WhatsApp ordering and show the same total', () => {
  checkoutOn = false;
  try {
    const Off = load();
    const html = renderToStaticMarkup(element(Off, { product }));
    assert.match(html, /INR 1400 \+ INR 100 delivery = <strong>INR 1500 in all/);
    assert.match(html, /Order via WhatsApp/);
    assert.match(html, /Sneha confirms availability, your total and timing on WhatsApp\./);
    assert.match(html, /1 item · delivery included/);
    assert.match(html, /href="\/pay"/);
    assert.doesNotMatch(html, /Buy now|Delivery is extra|delivery extra|at checkout with/);
  } finally { checkoutOn = true; }
});

test('a keychain shows its price with delivery included, charged once for any quantity', () => {
  checkoutOn = false;
  try {
    const Off = load();
    const page = overrides => renderToStaticMarkup(element(Off, { product: { ...product, category: 'Keychains', price: 80, ...overrides } }));
    const one = page();
    assert.match(one, /INR 180<\/p>/);
    assert.match(one, /Includes INR 100 delivery/);
    assert.match(one, /<strong>INR 180<\/strong><span>1 item · delivery included/);
    assert.doesNotMatch(one, /Delivery is extra|delivery extra/);
    assert.match(page({ minimum: 3 }), /3 × INR 80 \+ INR 100 delivery = <strong>INR 340 in all/);
  } finally { checkoutOn = true; }
});

test('the product page shows the discount beside the price and leaves the follower offer to checkout', () => {
  const html = renderToStaticMarkup(element(load(React, undefined, { percent: 22, originalPrice: 1800 }), { product }));
  assert.match(html, /INR 1400<\/p><del class="originalPrice">.*?INR 1800<\/del><span class="saving">22% off<\/span>/);
  assert.doesNotMatch(html, /follow|parivaar/i);
});
