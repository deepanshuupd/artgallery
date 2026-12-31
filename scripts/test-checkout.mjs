import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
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
  const { outputText } = ts.transpileModule(readFileSync(path, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 },
  });
  const loaded = { exports: {} };
  modules.set(path, loaded);
  const localRequire = name => {
    if (name.startsWith('@/') || name.startsWith('.')) {
      const base = name.startsWith('@/') ? resolve(root, 'src', name.slice(2)) : resolve(dirname(path), name);
      if (base.endsWith('.json')) return require(base);
      const target = [base + '.ts', base + '.tsx'].find(existsSync);
      if (!target) throw new Error(`Unknown local import: ${name}`);
      return load(target);
    }
    return require(name);
  };
  new Function('require', 'module', 'exports', outputText)(localRequire, loaded, loaded.exports);
  return loaded.exports;
}

const checkout = load('src/lib/checkout.ts');
const delivery = load('src/lib/delivery.ts');
const { shopDelivery, keychainDelivery } = load('src/data/shop-ordering.ts');
const product = (overrides = {}) => ({ id: 'frame', slug: 'golu-frame', name: 'Golu Devta Aipan Frame', category: 'Frames', price: 1400, image: '', images: [], details: [], published: true, inStock: true, ...overrides });
const customer = (overrides = {}) => ({ name: 'Asha Joshi', phone: '+91 98765 43210', address: 'House 4, Station Road', city: 'Pithoragarh', state: 'Uttarakhand', pincode: '262501', ...overrides });

test('delivery goes by packed weight, once per order, and is free above ₹1,999', () => {
  for (const [grams, charge] of [[25, 100], [500, 100], [501, 150], [1000, 150], [1001, 200], [2000, 200], [2001, 250], [3000, 250], [3001, 300], [5000, 300], [5001, 450], [40000, 450]])
    assert.equal(checkout.orderTotals(800, grams).delivery, charge, `${grams} g`);
  const usual = Date.parse('2027-02-01T00:00:00+05:30');
  assert.equal(delivery.deliveryFor(1999, 950, usual), 150);
  assert.equal(delivery.deliveryFor(1999.01, 950, usual), 0);
  assert.equal(delivery.deliveryFor(2000, 40000), 0);
  assert.equal(keychainDelivery, 100);
  // Pieces are added up; a follower's 10% never comes off delivery or moves the free limit.
  assert.equal(delivery.parcelTotal([{ parcelGrams: 30, quantity: 3 }, { parcelGrams: 950 }]), 1040);
  assert.deepEqual(checkout.orderTotals(2000, 950, true), { subtotal: 2000, discount: 200, delivery: 0, total: 1800 });
  // The saved weight wins, then the estimate for the piece, then the default.
  assert.equal(delivery.parcelGramsFor(700, 'maa-durga-aipan-frame'), 700);
  assert.equal(delivery.parcelGramsFor(undefined, 'maa-durga-aipan-frame'), 1750);
  // Two keychains go in the same box as a larger piece, at no extra delivery.
  const { parcelWeights } = load('src/data/parcel-weights.ts');
  for (const [slug, grams] of Object.entries(parcelWeights)) if (grams > 500) assert.equal(delivery.deliveryFor(0, grams + 60), delivery.deliveryFor(0, grams), slug);
  for (const wrong of [null, 0, -5, 'x', 1.5]) assert.equal(delivery.parcelGramsFor(wrong, 'new-piece'), delivery.defaultParcelGrams);
});

test('the database charges the same delivery as the website', () => {
  const dir = resolve(root, 'supabase/migrations');
  const sql = readdirSync(dir).filter(file => /order/.test(file)).sort().map(file => readFileSync(resolve(dir, file), 'utf8')).join('\n');
  // The newest place_order is the one in use.
  const rule = [...sql.matchAll(/delivery := case[\s\S]*?end;/g)].at(-1)[0];
  assert.equal(Number(rule.match(/when subtotal > (\d+) then 0/)[1]), shopDelivery.freeAbove);
  assert.deepEqual([...rule.matchAll(/when grams <= (\d+) then (\d+)/g)].map(step => ({ upTo: Number(step[1]), charge: Number(step[2]) })), shopDelivery.steps.map(step => ({ ...step })));
  assert.equal(Number(rule.match(/else (\d+) end/)[1]), shopDelivery.heavier);
  // The migration starts every product from the website's estimates.
  const seeded = Object.fromEntries([...sql.matchAll(/^  \('([a-z0-9-]+)', (\d+)\)/gm)].map(row => [row[1], Number(row[2])]));
  assert.deepEqual(seeded, { ...load('src/data/parcel-weights.ts').parcelWeights });
  assert.equal(Number(sql.match(/parcel_grams integer not null default (\d+)/)[1]), delivery.defaultParcelGrams);
  const percent = sql.match(/discount := subtotal - round\(subtotal \* (\d+) \/ 100\)/);
  assert.equal(100 - Number(percent[1]), load('src/lib/parivaar-offer.ts').parivaarOffer.percent);
});

test('the New Year offer takes 5% off every piece, then ends by itself', () => {
  const offer = load('src/lib/shop-offer.ts');
  const during = Date.parse('2027-01-03T23:59:59+05:30'), after = Date.parse('2027-01-04T00:00:00+05:30');
  const sold = offer.withOffer(product({ price: 1400 }), during);
  assert.deepEqual([sold.price, sold.originalPrice, sold.usualPrice], [1330, 1400, 1400]);
  // A higher crossed-out price stays, and half rupees round up as the database rounds them.
  assert.deepEqual([offer.withOffer(product({ price: 150, originalPrice: 250 }), during)].map(p => [p.price, p.originalPrice])[0], [143, 250]);
  assert.equal(offer.withOffer(product({ price: 0 }), during).price, 0);
  assert.equal(offer.offerSaving([{ ...sold, quantity: 2 }, { price: 100, quantity: 3 }]), 140);
  const usual = product({ price: 1400 });
  assert.equal(offer.withOffer(usual, after), usual);
  // Nobody loses free delivery to the discount: every whole price that had it still does.
  for (let price = 2000; price < 6000; price++) assert.equal(delivery.deliveryFor(offer.offerPrice(price), 950, during), 0, `₹${price}`);
  assert.equal(delivery.deliveryFor(1899, 950, during), 150);
  assert.equal(delivery.deliveryFor(1900, 950, after), 150);
  assert.deepEqual(offer.offerTimeLeft(Date.parse('2027-01-01T02:00:00+05:30')), { days: '02', hours: '22', minutes: '00', seconds: '00' });
  assert.deepEqual(offer.offerTimeLeft(during), { days: '00', hours: '00', minutes: '00', seconds: '01' });
  assert.equal(offer.offerTimeLeft(after), null);
  // The words follow the calendar in India, whatever the end date is.
  assert.deepEqual({ ...offer.offerDates }, { lastDay: '3 January', lastDayShort: '3 Jan', lastWeekday: 'Sunday', pricesReturn: '4 January' });
  assert.equal(offer.offerDeadline(Date.parse('2027-01-01T12:00:00+05:30')), 'Ends Sunday, 3 January.');
  assert.equal(offer.offerDeadline(Date.parse('2027-01-02T00:05:00+05:30')), 'Ends tomorrow, 3 January.');
  assert.equal(offer.offerDeadline(Date.parse('2027-01-03T00:05:00+05:30')), 'Last day. Ends tonight at midnight.');
});

test('the database takes the same offer off, until the same moment', () => {
  const { shopOffer, offerEnd } = load('src/lib/shop-offer.ts');
  const sql = readFileSync(resolve(root, 'supabase/migrations/20270101120000_new_year_offer_orders.sql'), 'utf8');
  assert.equal(Date.parse(sql.match(/timestamptz '([^']+)'/)[1].replace(' ', 'T')), offerEnd);
  assert.equal(100 - Number(sql.match(/when offer then round\(product\.price \* (\d+) \/ 100\)/)[1]), shopOffer.percent);
  assert.equal(Number(sql.match(/when offer and subtotal > (\d+) then 0/)[1]), shopOffer.freeDeliveryAbove);
  // The price charged is also the one saved with the order.
  assert.match(sql, /subtotal \+ unit_price \* quantity/);
  assert.match(sql, /'price', unit_price/);
});

test('phone numbers and UPI references are accepted as people type them', () => {
  assert.equal(checkout.normalisePhone('+91 98765 43210'), '9876543210');
  assert.equal(checkout.normalisePhone('09876543210'), '9876543210');
  assert.equal(checkout.normalisePhone('5876543210'), '');
  assert.equal(checkout.normalisePhone('98765'), '');
  assert.equal(checkout.normaliseUpiReference(' 4123 4567 8901 '), '412345678901');
  for (const wrong of ['T2311141234567890', '12345', '4123456789012', '000000000000', 412345678901]) assert.equal(checkout.normaliseUpiReference(wrong), '');
  assert.equal(checkout.normaliseUpiReference('12-34'), '');
});

test('checkout needs a full Indian delivery address', () => {
  const parsed = checkout.parseCheckoutRequest({ items: [{ productId: 'frame', quantity: 1 }], requestKey: '3f2b8c1e-0000-4000-8000-000000000000', customer: customer() });
  assert.equal(parsed.customer.phone, '9876543210');
  assert.equal(parsed.items[0].request, '');
  assert.throws(() => checkout.parseCheckoutRequest({ items: [{ productId: 'frame', quantity: 1 }], requestKey: '3f2b8c1e-0000-4000-8000-000000000000', customer: customer({ pincode: '062501' }) }), /PIN code/);
  assert.throws(() => checkout.parseCheckoutRequest({ items: [{ productId: 'frame', quantity: 1 }], requestKey: '3f2b8c1e-0000-4000-8000-000000000000', customer: customer({ state: 'Atlantis' }) }), /state/);
  assert.throws(() => checkout.parseCheckoutRequest({ items: [{ productId: 'frame', quantity: 1 }], requestKey: '3f2b8c1e-0000-4000-8000-000000000000', customer: customer({ phone: '12345' }) }), /mobile/);
  assert.throws(() => checkout.parseCheckoutRequest({ items: [], requestKey: '3f2b8c1e-0000-4000-8000-000000000000', customer: customer() }), /Add products/);
});

test('orders are priced from the catalogue, never from the browser', () => {
  const one = checkout.priceCheckout([{ productId: 'frame', quantity: 1, request: '', price: 1 }], [product()]);
  assert.deepEqual([one.subtotal, one.delivery, one.total], [1400, 100, 1500]);
  assert.equal(one.items[0].price, 1400);
  const two = checkout.priceCheckout([{ productId: 'frame', quantity: 2, request: 'Name: Asha' }], [product()]);
  assert.deepEqual([two.subtotal, two.delivery, two.total], [2800, 0, 2800]);
  assert.equal(two.items[0].request, 'Name: Asha');
  assert.throws(() => checkout.priceCheckout([{ productId: 'frame', quantity: 1, request: '' }], [product({ inStock: false })]), /out of stock/);
  assert.throws(() => checkout.priceCheckout([{ productId: 'gone', quantity: 1, request: '' }], [product()]), /no longer available/);
  assert.throws(() => checkout.priceCheckout([{ productId: 'frame', quantity: 1, request: '' }], [product({ details: ['Minimum order: 10 pcs'] })]), /minimum order is 10/);
  assert.equal(checkout.orderLabel(1001), 'KR-1001');
});

test('payment screenshots stay private and limited to the order’s own folder', () => {
  const sql = readFileSync(resolve(root, 'supabase/migrations/20261114150000_add_payment_screenshots.sql'), 'utf8');
  assert.match(sql, /'payment-proofs', 'payment-proofs', false, 5242880/);
  assert.match(sql, /o\.status = 'awaiting_payment'/);
  assert.match(sql, /\) < 3;/);
  assert.doesNotMatch(sql, /for select\s+to anon/);
  const orders = readFileSync(resolve(root, 'src/lib/orders.ts'), 'utf8');
  assert.match(orders, /path\.startsWith\(`\$\{id\}\/`\)/);
});

test('WhatsApp alerts tell Sneha what she needs without the customer’s phone or address', async () => {
  const alerts = load('src/lib/order-alerts.ts');
  const message = alerts.newOrderAlert({ number: 1001, total: 1500, customerName: 'Asha Joshi', city: 'Pithoragarh', items: [{ name: 'Golu Devta Aipan Frame ', quantity: 1 }] });
  assert.match(message, /New order KR-1001\* · ₹1,500/);
  assert.match(message, /Asha, Pithoragarh/);
  assert.match(message, /• 1 × Golu Devta Aipan Frame\n/);
  assert.match(message, /\/admin\/orders\?show=unpaid$/);
  assert.doesNotMatch(message, /Joshi|98765|Station Road/);
  const paid = alerts.paymentAlert({ number: 1001, total: 1500, customerName: 'Asha Joshi' }, { screenshot: true, reference: '412345678901' });
  assert.match(paid, /Payment sent for KR-1001\* · ₹1,500/);
  assert.match(paid, /Asha sent a screenshot and UPI ref 412345678901/);
  const saved = { phone: process.env.CALLMEBOT_PHONE, key: process.env.CALLMEBOT_APIKEY };
  delete process.env.CALLMEBOT_PHONE; delete process.env.CALLMEBOT_APIKEY;
  assert.equal(alerts.alertsConfigured(), false);
  assert.equal(await alerts.sendShopAlert('hello'), false);
  if (saved.phone) process.env.CALLMEBOT_PHONE = saved.phone;
  if (saved.key) process.env.CALLMEBOT_APIKEY = saved.key;
});

test('the follower price comes off the products, never off delivery', () => {
  assert.deepEqual(checkout.orderTotals(1400, 1900, true), { subtotal: 1400, discount: 140, delivery: 200, total: 1460 });
  assert.deepEqual(checkout.orderTotals(80, 30, true), { subtotal: 80, discount: 8, delivery: 100, total: 172 });
  // Free delivery is decided before the discount, so following never adds a delivery charge.
  assert.deepEqual(checkout.orderTotals(2100, 3400, true), { subtotal: 2100, discount: 210, delivery: 0, total: 1890 });
  assert.equal(checkout.priceCheckout([{ productId: 'frame', quantity: 1, request: '' }], [product()], true).total, 1360);
  const parsed = checkout.parseCheckoutRequest({ items: [{ productId: 'frame', quantity: 1 }], requestKey: '3f2b8c1e-0000-4000-8000-000000000000', customer: customer(), instagram: '@asha.joshi' });
  assert.equal(parsed.instagram, 'asha.joshi');
  assert.throws(() => checkout.parseCheckoutRequest({ items: [{ productId: 'frame', quantity: 1 }], requestKey: '3f2b8c1e-0000-4000-8000-000000000000', customer: customer(), instagram: 'a b' }), /Instagram/);
});

test('a PIN code fills in the state only where it is certain', () => {
  const { stateForPincode } = load('src/lib/pincode-state.ts');
  for (const [pin, state] of [['262501', 'Uttarakhand'], ['263601', 'Uttarakhand'], ['248001', 'Uttarakhand'], ['110001', 'Delhi'], ['400001', 'Maharashtra'], ['403001', 'Goa'], ['226001', 'Uttar Pradesh'], ['560001', 'Karnataka'], ['700001', 'West Bengal'], ['800001', 'Bihar'], ['834001', 'Jharkhand']])
    assert.equal(stateForPincode(pin), state, pin);
  for (const pin of ['262001', '160017', '244713', '26250', '', 'abcdef']) assert.equal(stateForPincode(pin), '', pin);
  for (let n = 11; n < 100; n++) { const state = stateForPincode(`${n}0001`); assert.ok(state === '' || checkout.indianStates.includes(state)); }
});

test('pieces made with the shopper’s own words ask for them', () => {
  assert.equal(checkout.needsWording({ name: 'Customised Aipan Nameplate' }), true);
  assert.equal(checkout.needsWording({ name: 'Customized Black Photo Frame' }), true);
  assert.equal(checkout.needsWording({ name: 'Golu Devta Aipan Frame' }), false);
});

test('an unpaid order is remembered for a week, without personal details', () => {
  const { readPendingOrder } = load('src/lib/pending-order.ts');
  const now = Date.now(), saved = { id: '3f2b8c1e-0000-4000-8000-000000000000', label: 'KR-1001', total: 1500, at: now - 1000, sent: false };
  assert.deepEqual(readPendingOrder(JSON.stringify({ ...saved, phone: '9876543210' }), now), saved);
  assert.equal(readPendingOrder(JSON.stringify({ ...saved, at: now - 8 * 864e5 }), now), null);
  assert.equal(readPendingOrder(JSON.stringify({ ...saved, sent: true, at: now - 30 * 864e5 }), now).sent, true);
  assert.equal(readPendingOrder(JSON.stringify({ ...saved, id: '../admin' }), now), null);
  assert.equal(readPendingOrder('not json', now), null);
});

test('Sneha’s ready messages carry the total and the payment link', () => {
  const { orderMessage, newsFor, nextStep } = load('src/lib/order-messages.ts');
  const order = { id: 'abc', number: 1001, total: 1500, customerName: 'Asha Joshi', status: 'awaiting_payment' };
  assert.match(orderMessage(order).text, /^Hi Asha, .*KR-1001 is saved\. The total is ₹1,500, delivery included\..*\/order\/abc/);
  const confirmed = orderMessage({ ...order, status: 'confirmed', items: [{ name: 'Golu Devta Aipan Frame', quantity: 1 }], upiReference: '636312345678' });
  for (const part of ['received your payment of ₹1,500', '*KR-1001* is confirmed', '1 × Golu Devta Aipan Frame', '636312345678', '/order/abc']) assert.ok(confirmed.text.includes(part), part);
  // Nothing is left blank when the screenshot had no number and the parcel no tracking.
  assert.doesNotMatch(orderMessage({ ...order, status: 'confirmed' }).text, /undefined|UPI reference/);
  assert.match(orderMessage({ ...order, status: 'dispatched', courier: 'DTDC', trackingNumber: 'D123' }).text, /with DTDC\.[\s\S]*Tracking number: D123/);
  assert.doesNotMatch(orderMessage({ ...order, status: 'dispatched' }).text, /undefined|Tracking/);
  assert.match(orderMessage({ ...order, paymentProblem: true }).text, /don’t pay again/);
  assert.equal(newsFor({ status: 'awaiting_payment', paymentProblem: true }), 'not_found');
  assert.equal(newsFor({ status: 'payment_submitted' }), '');
  assert.equal(nextStep.payment_submitted.status, 'confirmed');
  assert.equal(nextStep.delivered, undefined);
});

test('a payment screenshot is read, and wrong pictures are refused', () => {
  const { readReceiptText, rupeesInWords } = load('src/lib/receipt-text.ts');
  const orderedAt = Date.parse('2026-12-29T21:30:00+05:30');
  const read = (text, total = 599) => readReceiptText(text, { total, orderedAt });
  const verdict = (text, total) => read(text, total).verdict;
  // One of each app, with the small mistakes a phone makes when reading a picture.
  assert.deepEqual(read('To Sneha Upadhyaya 21,700 Completed 29 Dec 2026, 10:15 pm UPI transaction ID 6363 1234 5678 Google transaction ID CICAgKDx9_abc', 1700),
    { verdict: 'ok', app: 'Google Pay', reference: '636312345678', amountSeen: true, payeeSeen: true, paidAt: '29 Dec 2026, 10:15 pm', oddTime: false });
  const phonepe = read('Transaction Successful 09:45 pm on 29 Dec 2026 Paid to 5neha Upadhyava ₹599 Transaction ID T2612292215123456789012 Debited from XXXX1234 UTR: 636387654321 Contact PhonePe Support');
  assert.deepEqual([phonepe.verdict, phonepe.app, phonepe.reference], ['ok', 'PhonePe', '636387654321']);
  assert.equal(verdict('Paytm Paid Successfully Rupees One Thousand Seven Hundred Only To: Sneha Upadhyaya UPI Ref No: 636311112222', 1700), 'ok');
  assert.equal(read('CRED payment successful ₹599 paid to SNEHA UPADHYAYA 29 Dec 2026, 9:40 pm').app, 'CRED');
  // The reference number is a bonus: a screenshot without one is still good.
  assert.deepEqual([verdict('To Sneha Upadhyaya ₹599 Completed 29 Dec 2026, 10:15 pm Google transaction ID CICAg'), read('To Sneha Upadhyaya ₹599 Completed 29 Dec 2026, 10:15 pm Google transaction ID CICAg').reference], ['ok', '']);
  assert.equal(verdict('Payment failed ₹599 To Sneha Upadhyaya UPI Ref No 636312345678'), 'not-paid');
  assert.equal(verdict('To Sneha Upadhyaya ₹599 Pending 29 Dec 2026 UPI transaction ID 636312345678'), 'not-paid');
  assert.equal(verdict('Paying Sneha Upadhyaya ₹599 ENTER UPI PIN State Bank'), 'not-paid');
  assert.equal(verdict('Paid to Ramesh Stores ₹599 Completed UPI transaction ID 636300000123'), 'wrong-payee');
  for (const amount of ['₹59', '₹5,990', '₹1599.50', '₹598']) assert.equal(verdict(`Paid to Sneha Upadhyaya ${amount} Completed UPI transaction ID 636300000123`), 'wrong-amount', amount);
  assert.equal(verdict('Paid to Sneha Upadhyaya ₹599 Completed 28 Dec 2026, 9:00 pm UPI transaction ID 636300000123'), 'too-old');
  // Earlier the same day is possible (an order placed twice), so Sneha is told instead.
  const early = read('Paid to Sneha Upadhyaya ₹599 Completed 29 Dec 2026, 9:00 am UPI transaction ID 636300000123');
  assert.deepEqual([early.verdict, early.oddTime], ['ok', true]);
  for (const text of ['', 'Hi, how are you? Call me on 919811122233 tomorrow', 'Happy birthday Asha 599', 'Hi Sneha I have paid 599 Paid to Sneha Upadhyaya please send my frame',
    'Order receipt KR-1001 Payment being checked UPI reference 636312345678 Total ₹599 Sneha Upadhyaya payment successful', 'Pay by UPI Copy the UPI ID 8266064457@ibl Pay exactly ₹599']) assert.equal(verdict(text), 'not-receipt', text);
  // Two possible numbers are never guessed between, and a phone number is never taken for one.
  assert.equal(read('Paid to Sneha ₹599 Completed UPI 636312345678 636312345679').reference, '');
  assert.equal(read('Paid to Sneha ₹599 Completed UPI 919811122233').reference, '');
  // ₹599 is not found inside a longer number.
  assert.equal(read('Paid to Sneha Completed UPI Ref No 636315995678').amountSeen, false);
  assert.equal(rupeesInWords(1700), 'one thousand seven hundred');
});

test('the large amount on a screenshot decides, and ₹80 never passes for 380', () => {
  const { readReceiptText } = load('src/lib/receipt-text.ts');
  const read = (text, total, large) => readReceiptText(text, { total, orderedAt: Date.parse('2026-12-30T13:19:00+05:30') }, large);
  // Google Pay's share picture, as a phone read it on 30 December 2026: the amount was missing.
  const share = 'Paid to SNEHA UPADHYAYA PhonePe • 8266064457@ibl 30 December 2026, 1:20pm POWERED BY UPI UNIFIED PAYMENTS INTERFACE';
  const good = read(share, 180, ['180\n']);
  assert.deepEqual([good.verdict, good.amountSeen, good.paidAt], ['ok', true, '30 Dec 2026, 1:20 pm']);
  // That PhonePe is Sneha's side of the payment.
  assert.equal(good.app, '');
  for (const [paid, total] of [['80', 180], ['80', 380], ['130', 180], ['18', 180], ['1,800', 180], ['180', 1180]]) assert.equal(read(`${share} 3${paid} ₹${total}`, total, [paid]).verdict, 'wrong-amount', `${paid} for ${total}`);
  assert.equal(read(share, 1250, ['1,250']).verdict, 'ok');
  // Words and scraps cut out by mistake are not amounts.
  assert.equal(read(`${share} ₹180`, 180, ['Paid', 'oS', '']).verdict, 'ok');
  // No sum at all: a payment to Sneha that she must look at, so the number is asked for.
  assert.equal(read(share, 180, []).verdict, 'amount-unclear');
  assert.equal(read(share.replace('30 December', '28 December'), 180, []).verdict, 'too-old');
});

test('the tall line is cut out without its rupee sign', () => {
  const { tallLines } = load('src/lib/receipt-pixels.ts');
  const picture = (dark, blocks) => { const width = 400, height = 300, grey = new Float32Array(width * height).fill(dark ? 20 : 250); for (const [x, y, w, h] of blocks) for (let v = y; v < y + h; v++) for (let u = x; u < x + w; u++) grey[v * width + u] = dark ? 240 : 30; return { grey, width, height }; };
  // Small text, then a sign and three figures, then a round photo by itself.
  const blocks = [[20, 10, 200, 12], [120, 60, 20, 40], [150, 60, 20, 40], [180, 60, 20, 40], [210, 60, 20, 40], [170, 160, 60, 60]];
  for (const dark of [false, true]) {
    const lines = tallLines(picture(dark, blocks));
    assert.equal(lines.length, 1);
    // 80 px of figures at 40 px tall, with 24 px around them: the sign's 20 px are gone.
    assert.deepEqual([lines[0].width, lines[0].height], [128, 88]);
    assert.ok(lines[0].grey[0] === 255 && lines[0].grey[44 * 128 + 30] < 30);
  }
  assert.equal(tallLines(picture(false, [])).length, 0);
});

test('phones choose a UPI app; computers and tablets get the QR', () => {
  const { getUpiApps, upiPlatform } = load('src/lib/payment.ts');
  const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X)', android = 'Mozilla/5.0 (Linux; Android 16; K) Chrome/140.0 Mobile Safari/537.36';
  assert.deepEqual([iphone, android].map(upiPlatform), ['ios', 'android']);
  for (const big of ['Mozilla/5.0 (Linux; Android 16; SM-X200) Chrome/140.0 Safari/537.36', 'Mozilla/5.0 (iPad; CPU OS 26_1 like Mac OS X)', 'Mozilla/5.0 (Macintosh)', null]) assert.equal(getUpiApps(big).length, 0, String(big));
  for (const phone of [iphone, android]) {
    const apps = getUpiApps(phone);
    assert.deepEqual(apps.map(app => app.name), ['Google Pay', 'PhonePe', 'Paytm', 'CRED', 'WhatsApp', 'Other UPI app']);
    // UPI apps must refuse payment links to a personal ID, so a link only opens the app and carries no payment.
    for (const app of apps.slice(0, 5)) assert.ok(app.href && !/upi:|pa=|am=|@/.test(app.href), app.href);
    assert.equal(apps[5].href, undefined);
    // Instagram's and Facebook's own browsers can show an error page instead of opening an app.
    assert.ok(getUpiApps(`${phone} Instagram 400.0`).every(app => !app.href));
  }
  assert.equal(getUpiApps(android)[1].href, 'intent://open#Intent;scheme=phonepe;package=com.phonepe.app;end');
});

test('what the browser says about a screenshot is cut down to plain, known facts', () => {
  const { parsePaymentReading: parse } = load('src/lib/payment-reading.ts');
  assert.equal(parse('x'), null);
  const value = parse({ app: '<script>alert(1)</script>'.repeat(9), amountSeen: 'yes', payeeSeen: true, paidAt: '29 Dec 2026, 10:15 pm', status: 'confirmed' });
  assert.ok(value.app.length <= 20 && !/[<>]/.test(value.app));
  assert.deepEqual([value.amountSeen, value.payeeSeen, value.paidAt, value.status], [false, true, '29 Dec 2026, 10:15 pm', undefined]);
});

test('every page in src/app is published through the app folder', () => {
  const walk = dir => readdirSync(resolve(root, dir), { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? walk(`${dir}/${entry.name}`) : [`${dir}/${entry.name}`]);
  for (const file of walk('src/app').filter(file => /\/(page|route)\.tsx?$/.test(file))) assert.ok(existsSync(resolve(root, file.replace(/^src\//, ''))), `${file} has no file in app/`);
});

test('order emails give Sneha everything, and the customer nothing they could misuse', async () => {
  const email = load('src/lib/order-email.ts');
  const order = { id: '3f2b8c1e-0000-4000-8000-000000000000', number: 1001, status: 'payment_submitted', customerName: '<b>Asha</b>', phone: '9876543210', email: 'a@example.com', address: 'House 4, Station Road', city: 'Pithoragarh', state: 'Uttarakhand', pincode: '262501',
    items: [{ name: 'Golu Devta Aipan Frame', price: 1600, quantity: 1, request: 'Write <Asha>' }], subtotal: 1600, discount: 160, delivery: 100, total: 1540, occasionDate: '', notes: '', instagram: 'asha.joshi', upiReference: '636312345678', paymentProof: '' };
  const shop = email.shopOrderEmail(order);
  assert.match(shop.subject, /KR-1001, ₹1,540/);
  for (const part of ['+91 9876543210', 'Station Road', '636312345678', 'Write <Asha>', '@asha.joshi']) assert.ok(shop.text.includes(part), part);
  assert.doesNotMatch(shop.html, /<b>Asha|<Asha>/);
  const customer = email.customerOrderEmail(order);
  assert.doesNotMatch(customer.text + customer.html, /Asha|Station Road|9876543210/);
  assert.match(customer.text, /will check that ₹1,540 has reached the shop/);
  assert.equal(email.customerOrderEmail({ ...order, status: 'awaiting_payment' }), null);
  assert.match(email.customerOrderEmail({ ...order, status: 'awaiting_payment', paymentProblem: true }).text, /don’t pay again/);
  assert.equal(await email.sendOrderEmail('a@example.com', shop), false);
});

test('orders are taken only with the server’s secret, which never reaches the browser', () => {
  const sql = readFileSync(resolve(root, 'supabase/migrations/20261229200000_secure_orders_and_match_totals.sql'), 'utf8');
  for (const name of ['place_order', 'submit_order_payment', 'find_order', 'get_order_for_messages']) {
    const body = sql.slice(sql.indexOf(`create function public.${name}(`)).split('$$;')[0];
    assert.match(body, /begin\s+perform private\.check_order_secret\(p_secret\);/, name);
  }
  assert.match(sql, /drop function public\.place_order\(jsonb, jsonb\);/);
  assert.match(sql, /drop function public\.submit_order_payment\(uuid, text, text\);/);
  assert.match(sql, /create unique index orders_upi_reference_key/);
  const walk = dir => readdirSync(dir, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? walk(resolve(dir, entry.name)) : [resolve(dir, entry.name)]);
  for (const file of walk(resolve(root, 'src')).filter(file => /\.tsx?$/.test(file))) {
    const text = readFileSync(file, 'utf8');
    assert.doesNotMatch(text, /NEXT_PUBLIC_ORDER/, file);
    if (/^"use client"/.test(text)) assert.doesNotMatch(text, /from "(@\/lib|\.)\/(order-secret|order-email|orders)"/, file);
  }
});

test('an unfinished checkout is kept with a name and a mobile number, and nothing half-typed', () => {
  const key = '0f9e1c2a-1111-4222-8333-444455556666', items = [{ productId: 'frame', quantity: 1 }];
  const lead = checkout.parseCheckoutLead({ key, items, instagram: '@bad handle', customer: { name: ' Asha  Joshi ', phone: '+91 98765 43210', email: 'asha@', address: 'Hou', pincode: '26', state: 'Utt', city: '' } });
  assert.deepEqual(lead.customer, { name: 'Asha Joshi', phone: '9876543210', email: '', address: 'Hou', city: '', state: '', pincode: '' });
  assert.equal(lead.instagram, '');
  assert.throws(() => checkout.parseCheckoutLead({ key, items, customer: { name: 'Asha' } }), /mobile/);
  assert.throws(() => checkout.parseCheckoutLead({ key: 'x', items, customer: customer() }), /invalid/);
});

test('the “Didn’t finish” list has one row per person and leaves out anyone who ordered', () => {
  const { openLeads } = load('src/lib/checkout-leads.ts');
  const at = minutes => new Date(Date.UTC(2026, 11, 31, 10, minutes)).toISOString();
  const lead = (id, phone, minutes) => ({ id, phone, startedAt: at(minutes), updatedAt: at(minutes + 1) });
  const open = openLeads([lead('old', '9876543210', 0), lead('new', '9876543210', 10), lead('bought', '9876500000', 5), lead('again', '9876511111', 30)],
    [{ phone: '9876500000', createdAt: at(8) }, { phone: '9876511111', createdAt: at(1) }]);
  assert.deepEqual(open.map(item => item.id), ['again', 'new']);
  const { leadMessage } = load('src/lib/order-messages.ts');
  const text = leadMessage({ name: 'Asha Joshi', items: [{ name: 'Golu Frame ', quantity: 2 }], total: 1600 });
  assert.match(text, /^Hi Asha, this is Sneha/); assert.match(text, /2 × Golu Frame\nTotal: ₹1,600, delivery included/); assert.match(text, /\/cart/);
});

test('only the server can write unfinished checkouts, and only the admin can read them', () => {
  const sql = readFileSync(resolve(root, 'supabase/migrations/20261231090000_checkout_leads.sql'), 'utf8');
  assert.match(sql, /enable row level security/);
  assert.match(sql, /revoke all on public\.checkout_leads from public, anon, authenticated/);
  assert.equal(sql.match(/perform private\.check_order_secret\(p_secret\)/g).length, 2);
  assert.equal(sql.match(/\(select private\.is_admin\(\)\)/g).length, 4);
  assert.match(sql, /interval '90 days'/);
  // The shopper is told, beside the number they type.
  assert.match(readFileSync(resolve(root, 'src/components/checkout/checkout-page.tsx'), 'utf8'), /We save your details as you go, so Sneha can message you/);
});

test('the privacy page says what checkout saves, for how long, and is linked where the number is typed', () => {
  const page = readFileSync(resolve(root, 'src/app/privacy-policy/page.tsx'), 'utf8');
  assert.match(page, /even before you place the order/);
  assert.match(page, /about 90 days/);
  for (const service of ['Vercel', 'Supabase', 'Gmail']) assert.ok(page.includes(service), service);
  assert.match(readFileSync(resolve(root, 'src/components/checkout/checkout-page.tsx'), 'utf8'), /id="checkout-saved"[^\n]*href="\/privacy-policy"/);
});
