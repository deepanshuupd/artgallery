import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const modules = new Map();
let catalog = [];
let overrides = {};
function load(file) {
  const path = resolve(root, file);
  if (modules.has(path)) return modules.get(path).exports;
  const source = readFileSync(path, 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 },
  });
  const loadedModule = { exports: {} };
  modules.set(path, loadedModule);
  const localRequire = name => {
    if (overrides[name]) return overrides[name];
    if (name === '@/lib/products') return { getProducts: async () => catalog };
    if (name === 'next/navigation') return { useRouter: () => ({refresh(){}}), usePathname: () => '/collection', notFound: () => { throw new Error('NOT_FOUND'); } };
    if (name === 'next/link') return function MockLink({ children, prefetch, ...props }) { return React.createElement('a', props, children); };
    if (name === 'next/image') return function MockImage({ fill, priority, ...props }) { return React.createElement('img', props); };
    if (name.endsWith('.module.css')) return new Proxy({}, { get: (_, key) => String(key) });
    if (name.startsWith('@/') || name.startsWith('.')) {
      const base = name.startsWith('@/') ? resolve(root, 'src', name.slice(2)) : resolve(dirname(path), name);
      if (base.endsWith('.json')) return require(base);
      const target = [base + '.ts', base + '.tsx'].find(existsSync);
      if (!target) throw new Error(`Unknown local import: ${name}`);
      return load(target);
    }
    return require(name);
  };
  new Function('require', 'module', 'exports', outputText)(localRequire, loadedModule, loadedModule.exports);
  return loadedModule.exports;
}

const state=load('src/lib/cart-state.ts');
const model=load('src/lib/cart-quote.ts');
const whatsapp=load('src/lib/whatsapp.ts');
const product=(overrides={})=>({id:'frame',slug:'test-frame',name:'Aipan Frame',category:'Frames',price:1200,image:'/images/frame.webp',images:[],details:[],published:true,...overrides});
const request=(items,overrides={})=>model.parseCartRequest({items,...overrides});

test('a photo enquiry identifies the exact piece without implying an order',()=>{
  const piece=product({name:'Pahadi Happy Couple Fridge Magnet',category:'Fridge Magnets',slug:'pahadi-happy-couple-fridge-magnet',image:'',price:100,details:['Material: MDF']});
  const message=whatsapp.generateProductPhotoRequest(piece,'Can I see the back?\nPlease show the size.');
  assert.match(message,/KumaonRang \| Product photo enquiry/);
  assert.match(message,/Listed price: ₹100/);
  assert.match(message,/Material: MDF/);
  assert.match(message,/https:\/\/www.kumaonrang.com\/uttarakhand-souvenirs\/pahadi-happy-couple-fridge-magnet/);
  assert.match(message,/current photograph of this exact piece, its dimensions and what is included/);
  assert.match(message,/> Can I see the back\?\n> Please show the size\./);
  assert.doesNotMatch(message,/Product subtotal|Item total|Quantity:|place the order|My question:\n\n/);
  assert.doesNotMatch(whatsapp.generateProductPhotoRequest(piece),/My question:/);
  assert.match(whatsapp.generateProductPhotoRequest({...piece,inStock:false}),/confirm when it will be available/);
});

test('missing-photo cards and sheets offer a photo request while photographed pieces keep buying controls',()=>{
  const {CartProvider}=load('src/components/cart/cart-provider.tsx');
  const {ProductCard}=load('src/components/products/product-card.tsx');
  const {WhatsAppOrderSheet}=load('src/components/products/whatsapp-order-sheet.tsx');
  const render=component=>renderToStaticMarkup(React.createElement(CartProvider,null,component));
  const missing=product({image:'',images:[]});
  const card=render(React.createElement(ProductCard,{product:missing}));
  assert.match(card,/Request a photo/);
  assert.match(card,/href="\/aipan-frames\/test-frame#product-order-title"/);
  assert.doesNotMatch(card,/Add to cart|Photo coming soon/);
  const props={product:missing,open:false,onClose(){},quantity:1,onQuantityChange(){}};
  const sheet=render(React.createElement(WhatsAppOrderSheet,props));
  assert.match(sheet,/See this piece first|Product photo enquiry/);
  assert.doesNotMatch(sheet,/Delivery PIN code|Occasion date|Quantity \(items\)|Product subtotal/);
  const ordinaryCard=render(React.createElement(ProductCard,{product:product()}));
  assert.match(ordinaryCard,/Add to cart/);
  const ordinarySheet=render(React.createElement(WhatsAppOrderSheet,{...props,product:product()}));
  assert.match(ordinarySheet,/Delivery PIN code/);
  assert.match(ordinarySheet,/Product subtotal/);
});

test('adding merges quantities, preserves item requests and never mutates the previous cart',()=>{
  const previous=[{productId:'frame',quantity:2,request:'For Riya'}];
  const next=state.addCartLine(previous,'frame',3);
  assert.equal(next[0].quantity,5);assert.equal(next[0].request,'For Riya');assert.equal(previous[0].quantity,2);
  assert.equal(state.addCartLine(next,'ittar',1).length,2);
  assert.throws(()=>state.addCartLine(next,'frame',999));assert.throws(()=>state.addCartLine(next,'frame',0));
});
test('restoration rejects malformed lines, duplicate IDs and client price metadata',()=>{
  assert.deepEqual(state.restoreCart([{productId:'frame',quantity:2,price:1,path:'https://bad.example',request:'x'.repeat(400)},{productId:'frame',quantity:3},{productId:'bad/id',quantity:1},{productId:'negative',quantity:-1}]),[{productId:'frame',quantity:2,request:'x'.repeat(250)}]);
  assert.deepEqual(state.restoreCart(null),[]);
});
test('device storage, removal, sync, stable snapshots and blocked storage work',()=>{
  const memory=new Map();const storage={getItem:key=>memory.get(key),setItem:(key,value)=>memory.set(key,value)};
  const store=state.createCartStore(storage);let changes=0;const stop=store.subscribe(()=>changes++);
  store.add('frame',2);store.request('frame','Name: Riya');store.quantity('frame',3);
  assert.equal(store.getSnapshot(),store.getSnapshot());assert.equal(changes,3);
  const restored=state.createCartStore(storage);assert.equal(restored.getSnapshot()[0].quantity,3);
  store.sync(JSON.stringify([{productId:'ittar',quantity:2,request:''}]));assert.equal(store.getSnapshot()[0].productId,'ittar');
  store.remove('ittar');assert.deepEqual(store.getSnapshot(),[]);stop();
  assert.deepEqual(state.getServerCart(),[]);
  const blocked=state.createCartStore({getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}});blocked.add('frame',1);assert.equal(blocked.getSnapshot().length,1);
});
test('quotes use current catalogue prices and canonical URLs, with exact totals and no generated emojis',()=>{
  const input=request([{productId:'frame',quantity:2,request:'Names: Riya & Aman',price:1},{productId:'ittar',quantity:3,request:'Shanaya'}],{deliveryPincode:'262501',occasionDate:'2099-11-22',request:'Gift wrap, please.'});
  const quote=model.prepareCartQuote(input,[product(),product({id:'ittar',slug:'ittar',name:'Ittar',category:'Personalized Gifts',price:100})]);
  assert.equal(quote.subtotal,2700);
  for(const expected of ['1. Aipan Frame','2. Ittar','Quantity: 2 items\nUnit price: ₹1,200 per item\nItem total: ₹2,400','Product subtotal: ₹2,700','Names: Riya & Aman','Shanaya','262501','22 Nov 2099','https://www.kumaonrang.com/aipan-frames/test-frame'])assert.ok(quote.message.includes(expected),expected);
  assert.doesNotMatch(quote.message,/\p{Extended_Pictographic}/u);assert.equal(new URL(quote.url).searchParams.get('text'),quote.message);
  assert.equal(model.prepareCartQuote(request([{productId:'frame',quantity:3}]),[product({price:19.99})]).subtotal,59.97);
});
test('checkout blocks bad quantities, missing/unpublished products and unmet minimum orders',()=>{
  for(const raw of [[],[{productId:'frame',quantity:0}],[{productId:'frame',quantity:1},{productId:'frame',quantity:1}]])assert.throws(()=>request(raw),model.CartValidationError);
  const input=request([{productId:'frame',quantity:1}]);
  assert.throws(()=>model.prepareCartQuote(input,[]),/no longer available/);
  assert.throws(()=>model.prepareCartQuote(input,[product({published:false})]),/no longer available/);
  assert.throws(()=>model.prepareCartQuote(input,[product({details:['Minimum order quantity: 10pc']})]),/minimum order is 10/);
  assert.match(model.prepareCartQuote(input,[product({inStock:false})]).message,/please confirm restock/);
  assert.throws(()=>request(input.items,{deliveryPincode:'123'}),/6-digit/);
  assert.throws(()=>request(input.items,{occasionDate:'2099-02-30'}),/future occasion/);
});
test('single-product messages include one quantity, exact subtotal and product reference without discount chatter',()=>{
  const message=whatsapp.generateProductOrderMessage(product(),'Name: Riya',3,'262501','2099-11-22');
  for(const expected of ['Order enquiry','Quantity: 3','Product subtotal: ₹3,600','Name: Riya','262501','22 Nov 2099','/aipan-frames/test-frame'])assert.ok(message.includes(expected));
  assert.doesNotMatch(message,/\p{Extended_Pictographic}|was ₹|% off/u);
  assert.match(whatsapp.generateProductOrderMessage(product({inStock:false})),/Availability enquiry/);
});
test('single and cart messages use the same factual item block, with requests distinct from catalogue facts',()=>{
  const frame=product({details:['Frame size: 14 inch','Base: MDF','Includes: Frame and stand'],description:'Marketing copy that should not be pasted',whatsappMessage:'Legacy greeting'});
  const itemRequest='Name: Riya & Aman\nPlease use blue 💙';
  const direct=whatsapp.generateProductOrderMessage(frame,itemRequest,2,'262501','2099-11-22');
  const quote=model.prepareCartQuote(request([{productId:'frame',quantity:2,request:itemRequest}],{deliveryPincode:'262501',occasionDate:'2099-11-22',request:'Gift wrap the whole order'}),[frame]);
  const block=whatsapp.orderItemLines({productName:frame.name,category:frame.category,price:frame.price,quantity:2,customizationInterest:itemRequest,facts:whatsapp.productOrderFacts(frame),productUrl:'https://www.kumaonrang.com/aipan-frames/test-frame'}).join('\n');
  for(const message of [direct,quote.message]) {
    assert.ok(message.includes(block));
    assert.match(message,/Size: 14 inch\nMaterial: MDF\nIncluded: Frame and stand/);
    assert.match(message,/> Name: Riya & Aman\n> Please use blue 💙/);
    assert.match(message,/Delivery: free/);assert.match(message,/I will pay by UPI/);
    assert.doesNotMatch(message,/Marketing copy|Legacy greeting/);
  }
  assert.match(quote.message,/\*Notes for the whole order\*\n> Gift wrap the whole order/);
  assert.deepEqual(whatsapp.productOrderFacts(product()),[]);
  assert.equal(whatsapp.productOrderFacts(product({details:['Size: '+ 'x'.repeat(200)]})).length,0);
});
test('sets, pairs and ready-made hampers have explicit selling units, without invented contents or discounts',()=>{
  const set=whatsapp.generateProductOrderMessage(product({name:'Set of 2 Om bells',price:49.99}),undefined,3);
  assert.match(set,/Quantity: 3 sets\nUnit price: ₹49.99 per set\nItem total: ₹149.97/);
  assert.match(whatsapp.generateProductOrderMessage(product({name:'Pair of earrings'})),/Quantity: 1 pair/);
  assert.match(whatsapp.generateProductOrderMessage(product({name:'Set of bangles'})),/Quantity: 1 set/);
  const hamper=whatsapp.generateProductOrderMessage(product({category:'Curated Hampers',name:'Pichwai Jar Gift Combo',details:['Includes: Pichwai jar, candle and note'],originalPrice:1500}),undefined,2);
  assert.match(hamper,/Curated hamper enquiry/);assert.match(hamper,/Quantity: 2 hampers/);
  assert.match(hamper,/Included: Pichwai jar, candle and note/);assert.doesNotMatch(hamper,/₹1,500|% off/);
});
test('date formatting is human-readable, timezone-independent and safe for invalid or absent values',()=>{
  assert.equal(whatsapp.formatOrderDate('2027-01-01'),'1 Jan 2027');
  assert.equal(whatsapp.formatOrderDate('2027-02-30'),'2027-02-30');
  assert.deepEqual(whatsapp.orderDeliveryLines(),[]);
  const message=whatsapp.generateProductOrderMessage(product());
  assert.doesNotMatch(message,/\*Delivery\*|undefined|null|NaN/);
});
test('order headings identify the shop even when the WhatsApp contact is configured as Sneha',()=>{
  const previous=process.env.NEXT_PUBLIC_WHATSAPP_BUSINESS_NAME;
  process.env.NEXT_PUBLIC_WHATSAPP_BUSINESS_NAME='Sneha';
  try { assert.equal(whatsapp.orderEnquiryHeading('Cart'),'*KumaonRang | Cart enquiry*'); }
  finally { if(previous===undefined)delete process.env.NEXT_PUBLIC_WHATSAPP_BUSINESS_NAME;else process.env.NEXT_PUBLIC_WHATSAPP_BUSINESS_NAME=previous; }
});
test('message preview renders safely, has a copy fallback, and submits no order itself',()=>{
  const {OrderMessagePreview}=load('src/components/products/order-message-preview.tsx');
  const message='*KumaonRang | Order enquiry*\n> <script>alert(1)</script>\nNames: Riya & Aman';
  const html=renderToStaticMarkup(React.createElement(OrderMessagePreview,{message,defaultOpen:true}));
  assert.match(html,/<details[^>]*open=""/);assert.match(html,/<button type="button"/);
  assert.match(html,/Copy message/);assert.match(html,/role="status"/);
  assert.match(html,/&lt;script&gt;/);assert.doesNotMatch(html,/<script|<form|href="https:\/\/wa\.me/);
});
test('cart quantities retain a meaningful accessible label even when visual labels are hidden',()=>{
  const {QuantityControl}=load('src/components/products/quantity-control.tsx');
  const html=renderToStaticMarkup(React.createElement(QuantityControl,{value:2,minimum:1,onChange(){},label:'Pichwai Jar Gift Combo quantity (hampers)'}));
  assert.match(html,/aria-label="Pichwai Jar Gift Combo quantity \(hampers\)"/);
});
test('quote API returns a no-store enquiry and rejects invalid requests; it performs no writes',async()=>{
  catalog=[product()];const {POST}=load('src/app/api/cart/quote/route.ts');
  const call=body=>POST(new Request('http://localhost/api/cart/quote',{method:'POST',body}));
  const valid=await call(JSON.stringify({items:[{productId:'frame',quantity:2,price:1}]}));
  assert.equal(valid.status,200);assert.equal(valid.headers.get('cache-control'),'no-store');assert.equal((await valid.json()).subtotal,2400);
  assert.equal((await call('{bad')).status,400);assert.equal((await call(JSON.stringify({items:[{productId:'unknown',quantity:1}]}))).status,400);
  assert.equal((await call('x'.repeat(40001))).status,413);
});
test('the cart page is private to the browser, and its server HTML has an accessible empty state',async()=>{
  const {CartProvider}=load('src/components/cart/cart-provider.tsx');
  const {default:CartRoute,metadata}=load('src/app/cart/page.tsx');
  assert.equal(metadata.robots.index,false);
  const html=renderToStaticMarkup(React.createElement(CartProvider,null,await CartRoute()));
  assert.match(html,/Loading your cart/);assert.match(html,/<h1>Your cart<\/h1>/);
});

test('every enquiry shows one delivery charge by packed size, and keychains show theirs in the price',()=>{
  const delivery=load('src/lib/keychain-delivery.ts');
  const keychain=(overrides={})=>product({id:'key',slug:'key',name:'Pahadi Girl Keychain',category:'Keychains',price:80,parcelGrams:30,originalPrice:120,...overrides});
  assert.equal(delivery.shownPrice(keychain()),180);assert.equal(delivery.shownPrice(product()),1200);
  assert.deepEqual(delivery.shownDiscount(keychain()),{percent:18,originalPrice:220});
  assert.equal(delivery.shownDiscount(keychain({originalPrice:undefined})),null);
  const direct=whatsapp.generateProductOrderMessage(keychain(),undefined,2);
  assert.match(direct,/Product subtotal: ₹160\*\nDelivery: ₹100\n\*Total with delivery: ₹260\*/);
  assert.doesNotMatch(direct,/Shipping/);
  const member=whatsapp.generateProductOrderMessage(keychain(),undefined,1,undefined,undefined,{handle:'riya'});
  assert.match(member,/Parivaar subtotal: ₹72 \(save ₹8\)\n\nDelivery: ₹100\n\*Total with delivery: ₹172\*/);
  const items=[{productId:'key',quantity:1},{productId:'bell',quantity:2}];
  const only=model.prepareCartQuote(request(items),[keychain(),keychain({id:'bell',slug:'bell',price:100})]).message;
  assert.match(only,/Delivery: ₹100\n\*Total with delivery: ₹380\*/);
  const mixed=model.prepareCartQuote(request([items[0],{productId:'frame',quantity:1}]),[keychain(),product({parcelGrams:1900})]).message;
  assert.match(mixed,/Delivery: ₹200\n\*Total with delivery: ₹1,480\*\nAny customisation costs are extra/);
  assert.match(whatsapp.generateProductOrderMessage(product({parcelGrams:1900}),undefined,2),/Delivery: free\n\*Total with delivery: ₹2,400\*/);
  const cleaned=delivery.withoutSeparateDelivery(keychain({description:'A small gift. Delivery charges are separate and depend on your location.',details:['Material: MDF','Delivery charges are applicable separately.','Note : Shipping Charges: ₹80–₹110, depending on your location.']}));
  assert.equal(cleaned.description,'A small gift.');assert.deepEqual(cleaned.details,['Material: MDF']);
  const frame=delivery.withoutSeparateDelivery(product({description:'A frame.\nDelivery charges are quoted separately.\nBulk orders are accepted and delivery charges are separate.',details:['Delivery charges are separate','Shipping : PAN India delivery available']}));
  assert.equal(frame.description,'A frame.\n\nBulk orders are accepted and delivery charges are separate.');assert.deepEqual(frame.details,['Shipping : PAN India delivery available']);
});

test('a filled cart shows its lines and the right next step with website checkout off and on',()=>{
  const keychain=product({id:'key',slug:'key',name:'Pahadi Girl Keychain',category:'Keychains',price:80,parcelGrams:30});
  const items=[{productId:'key',quantity:2,request:''},{productId:'frame',quantity:1,request:''},{productId:'gone',quantity:1,request:''}];
  const render=(checkoutEnabled,lines)=>{
    const page=resolve(root,'src/components/cart/cart-page.tsx');
    modules.delete(page);
    overrides={
      '@/data/shop-ordering':{...load('src/data/shop-ordering.ts'),checkoutEnabled},
      './cart-provider':{useCart:()=>({ready:true,items:lines,remove(){},quantity(){},request(){}})},
      './cart-controls':{CartIcon:()=>null},
    };
    try { return renderToStaticMarkup(React.createElement(load('src/components/cart/cart-page.tsx').CartPage,{catalog:[keychain,product({parcelGrams:400})].map(model.cartProduct)})); }
    finally { overrides={};modules.delete(page); }
  };
  const off=render(false,items.slice(0,2));
  assert.match(off,/Delivery<\/dt><dd>₹100/);assert.match(off,/Total with delivery<\/dt><dd>₹1,460/);
  assert.match(off,/Review my order enquiry/);assert.doesNotMatch(off,/href="\/checkout"|1,799|Confirmed by Sneha/);
  const on=render(true,items.slice(0,2));
  assert.match(on,/href="\/checkout"/);assert.match(on,/Review my WhatsApp enquiry/);
  const missing=render(false,items);
  assert.match(missing,/This product is no longer listed/);assert.match(missing,/To be checked/);
  assert.match(missing,/<button type="submit"[^>]*disabled=""/);
  assert.doesNotMatch(render(true,items),/href="\/checkout"/);
  const empty=render(false,[]);
  assert.match(empty,/Your cart is empty/);assert.match(empty,/href="\/collection"/);
});

test('cards show the discount beside the price, and no follower price',()=>{
  const {CartProvider}=load('src/components/cart/cart-provider.tsx');
  const {ProductCard}=load('src/components/products/product-card.tsx');
  const html=renderToStaticMarkup(React.createElement(CartProvider,null,React.createElement(ProductCard,{product:product({price:1400,originalPrice:1800})})));
  assert.match(html,/₹1,400<\/span><del[^>]*><span class="sr-only">Was <\/span>₹1,800<\/del><span[^>]*>22% off<\/span>/);
  assert.doesNotMatch(html,/for followers|parivaar/i);
});

test('the cart suggests other photographed, in-stock pieces that go with what is in it',async()=>{
  const {selectCartSuggestions}=load('src/lib/cart-suggestions.ts');
  const make=(id,category,more={})=>product({id,slug:id,name:`${id} ${category}`,category,price:100,...more});
  const keychain=make('key-a','Keychains',{name:'Pahadi Keychain'});
  catalog=[keychain,make('key-b','Keychains',{name:'Bal Mithai Keychain'}),make('magnet','Fridge Magnets',{name:'Pahadi Magnet'}),product(),
    make('sold','Fridge Magnets',{inStock:false}),make('draft','Fridge Magnets',{published:false}),make('plain','Fridge Magnets',{image:''}),make('bulk','Keychains',{details:['Minimum order quantity: 10pc']})];
  const ids=selectCartSuggestions([keychain],catalog).map(item=>item.id);
  assert.ok(ids.includes('magnet')&&ids.includes('key-b'));
  for(const id of ['key-a','sold','draft','plain','bulk'])assert.ok(!ids.includes(id),id);
  assert.equal(new Set(ids).size,ids.length);
  assert.deepEqual(selectCartSuggestions([],catalog),[]);
  const {GET}=load('src/app/api/cart/details/route.ts');
  const response=await GET(new Request('http://localhost/api/cart/details?ids=key-a,unknown,draft,../bad'));
  assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');
  const body=await response.json();
  assert.deepEqual(body.products.map(item=>item.id),['key-a']);
  assert.ok(body.suggestions.length>=2&&body.suggestions.every(item=>item.image&&item.price>0));
});

test('cards send only their first photo; the others wait for a mouse to rest on the card',()=>{
  const {CartProvider}=load('src/components/cart/cart-provider.tsx');
  const {ProductCard}=load('src/components/products/product-card.tsx');
  const html=renderToStaticMarkup(React.createElement(CartProvider,null,React.createElement(ProductCard,{product:product({images:['/images/frame.webp','/images/side.webp','/images/back.webp']})})));
  assert.equal(html.match(/<img/g).length,1);
  assert.doesNotMatch(html,/side\.webp|back\.webp/);
  const source=readFileSync(resolve(root,'src/components/products/hover-photos.tsx'),'utf8');
  const value=name=>Number(source.match(new RegExp(`const ${name} = (\\d+)`))[1]);
  // Automatic movement has to end within five seconds or offer a pause button (WCAG 2.2.2).
  assert.ok(value('firstWait')+value('eachPhoto')*(value('mostPhotos')-1)<5000);
  assert.match(source,/prefers-reduced-motion: reduce/);
});
