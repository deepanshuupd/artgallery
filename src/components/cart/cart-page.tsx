"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import type { CartProduct, CartQuote, CartDetails } from "@/lib/cart-quote";
import { formatOrderAmount, orderUnit } from "@/lib/whatsapp";
import { useCart } from "./cart-provider";
import { CartIcon } from "./cart-controls";
import { QuantityControl } from "@/components/products/quantity-control";
import { WhatsAppIcon } from "@/components/icons";
import styles from "./cart.module.css";
import { OrderMessagePreview } from "@/components/products/order-message-preview";
import { commerceEvent } from "@/lib/commerce-events";
import { UpiPaySteps } from "@/components/payment/upi-pay-steps";
import { orderTotals } from "@/lib/checkout";
import { includedDelivery, orderDelivery } from "@/lib/keychain-delivery";
import { checkoutEnabled, shopDelivery } from "@/data/shop-ordering";
import { PendingOrderNote } from "@/components/checkout/pending-order-note";
import { ParivaarCartNudge } from "@/components/parivaar/parivaar-price";
import { parivaarPrice, parivaarSaving, useParivaar } from "@/lib/parivaar";

function CartPhoto({ product }: { product: CartProduct }) {
  const [failed, setFailed] = useState(false);
  return <div className={styles.photo}>{product.image && !failed ? <Image src={product.image} alt={product.alt} fill sizes="100px" onError={() => setFailed(true)} /> : <CartIcon />}</div>;
}

/** With checkout on, asking on WhatsApp is a quiet option under the cart, not a second way to buy. */
function EnquiryPanel({ children }: { children: ReactNode }) {
  return checkoutEnabled ? <details className={styles.askFirst}><summary>Custom work, bulk or a question? Ask Sneha on WhatsApp</summary>{children}</details> : <>{children}</>;
}

export function CartPage({ catalog, catalogFailed = false, upiQr, suggestions }: { catalog: CartProduct[]; catalogFailed?: boolean; upiQr?: string; suggestions?: ReactNode }) {
  const cart = useCart();
  const router = useRouter();
  const [details, setDetails] = useState<CartDetails>({deliveryPincode:"",occasionDate:"",request:""});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [review, setReview] = useState<{source:string;quote:CartQuote}|null>(null);
  const reviewRef = useRef<HTMLHeadingElement>(null);
  const products = new Map([...catalog,...(review?.quote.lines || [])].map(product => [product.id,product]));
  const parivaar = useParivaar();
  const member = parivaar.unlocked ? {handle:parivaar.handle} : undefined;
  const payload = JSON.stringify({items:cart.items,...details,...(member ? {parivaar:member} : {})});
  const quote = review?.source === payload ? review.quote : null;
  const subtotal = cart.items.reduce((sum,line) => sum+Math.round((products.get(line.productId)?.price || 0)*100)*line.quantity,0)/100;
  const missing = cart.items.some(line => !products.has(line.productId));
  const outOfStock = cart.items.some(line => products.get(line.productId)?.inStock === false);
  const belowMinimum = cart.items.some(line => { const product = products.get(line.productId); return product ? line.quantity < product.minimum : false; });
  const pieces = cart.items.flatMap(line => products.get(line.productId) ?? []);
  // Keychains have a fixed charge, once per order; Sneha quotes the other pieces.
  const keychains = orderDelivery(pieces);
  const { discount, delivery, total } = orderTotals(subtotal, !keychains.others, Boolean(member));
  const known = !catalogFailed && !missing;
  const fixedDelivery = known ? keychains.charge : 0;
  const deliveryKnown = fixedDelivery > 0 && !keychains.others;
  const canCheckout = !catalogFailed && !missing && !outOfStock && !belowMinimum;
  const changeDetail = (field: keyof CartDetails, value: string) => { setDetails(previous => ({...previous,[field]:value})); setError(""); };
  async function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setBusy(true); setReview(null);
    try {
      const response = await fetch("/api/cart/quote",{method:"POST",headers:{"Content-Type":"application/json"},body:payload});
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Your enquiry could not be prepared.");
      setReview({source:payload,quote:result});
      commerceEvent("enquiry_review", "cart");
      requestAnimationFrame(() => { reviewRef.current?.focus({preventScroll:true}); reviewRef.current?.scrollIntoView({block:"start",behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"}); });
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Please check your connection and try again."); }
    finally { setBusy(false); }
  }

  const empty = cart.ready && !cart.items.length;
  if (empty) return <main className={`heritage-shell ${styles.page}`}>
    {checkoutEnabled && <PendingOrderNote />}
    <div className={styles.intro}><h1>Your cart is empty</h1><p>{checkoutEnabled ? "Add pieces from the shop, then check out in one go." : "Add pieces from the shop, then send them to Sneha in one WhatsApp enquiry."}</p>
      <Link className={styles.primary} href="/collection">See all pieces</Link></div>
    {suggestions && <section aria-labelledby="cart-suggestions"><h2 id="cart-suggestions" className={styles.suggestions}>From the shop</h2>{suggestions}</section>}
  </main>;

  return <main className={`heritage-shell ${styles.page}`}>
    {checkoutEnabled && <PendingOrderNote />}
    <div className={styles.intro}><h1>Your cart</h1><p>{checkoutEnabled ? "This is everything you’ll pay, delivery included. Add your address next, then pay by UPI." : "Your cart stays on this device. Review the pieces, then share one enquiry with Sneha."}</p></div>
    {!cart.ready ? <p className={`${styles.empty} ${styles.loading}`} role="status">Loading your cart…</p> : <div className={styles.layout}>
      <section aria-label="Products in your cart" className={styles.items}>
        <div className={styles.sectionTitle}><h2>Pieces <span>{cart.items.length}</span></h2><Link prefetch={false} href="/collection">Keep browsing</Link></div>
        {catalogFailed && <div className={styles.error} role="alert"><p>Product details could not be loaded. Your cart is still saved.</p><button type="button" onClick={() => router.refresh()}>Try loading product details again</button></div>}
        {cart.items.map(line => {
          const product = products.get(line.productId);
          const unit = product ? orderUnit(product.name,product.category) : null;
          return <article key={line.productId} className={styles.item} aria-label={product?.name || "Unavailable product"}>
            {product ? <>
              <Link prefetch={false} href={product.path} className={styles.photoLink} aria-label={`View ${product.name}`}><CartPhoto key={product.image} product={product} /></Link>
              <div className={styles.itemBody}><div className={styles.itemTitle}><Link prefetch={false} href={product.path}><h3>{product.name}</h3></Link><button type="button" className={styles.remove} onClick={() => cart.remove(line.productId)} aria-label={`Remove ${product.name} from cart`}>Remove</button></div>
                <p className={styles.unit}>{formatOrderAmount(product.price)} per {unit?.one}{!checkoutEnabled && includedDelivery(product) > 0 && ` + ${formatOrderAmount(includedDelivery(product))} delivery, once per order`}</p>
                {product.inStock === false && <p className={styles.stock}>Currently out of stock. Sneha will confirm restock availability.</p>}
                {line.quantity < product.minimum && <p className={styles.stock}>Minimum order: {product.minimum}. <button type="button" onClick={() => cart.quantity(line.productId,product.minimum)}>Update to {product.minimum}</button></p>}
                <div className={styles.itemQuantity}><QuantityControl value={line.quantity} minimum={product.minimum} label={`${product.name} quantity (${unit?.many})`} onChange={value => { cart.quantity(line.productId,value); setError(""); }} /><strong>{formatOrderAmount(Math.round(product.price*100)*line.quantity/100)}</strong></div>
                <label className={styles.itemRequest}>Request for this item <span>Optional</span><input maxLength={250} placeholder="Names, colours, fragrance or a design request…" value={line.request} onChange={event => cart.request(line.productId,event.currentTarget.value)} /></label>
              </div>
            </> : <div className={styles.unavailable}><h3>{catalogFailed ? "Product details temporarily unavailable" : "This product is no longer listed"}</h3><p>{catalogFailed ? "Try loading the catalogue again before reviewing your enquiry." : "Remove it to continue with the other pieces in your cart."}</p><button type="button" className={styles.remove} onClick={() => cart.remove(line.productId)}>Remove unavailable product</button></div>}
          </article>;
        })}
      </section>
      {!checkoutEnabled ? <aside className={styles.summary} aria-labelledby="cart-summary-title"><h2 id="cart-summary-title">Order summary</h2><dl><div><dt>Products</dt><dd>{cart.items.length}</dd></div><div><dt>Total quantity</dt><dd>{cart.items.reduce((sum,line) => sum+line.quantity,0)}</dd></div>{member && known ? <><div><dt>Product subtotal</dt><dd>{formatOrderAmount(subtotal)}</dd></div><div className={styles.parivaarRow}><dt>Parivaar 10% off</dt><dd>−{formatOrderAmount(parivaarSaving(subtotal))}</dd></div><div className={fixedDelivery ? undefined : styles.total}><dt>Parivaar subtotal</dt><dd>{formatOrderAmount(parivaarPrice(subtotal))}</dd></div></> : <div className={fixedDelivery ? undefined : styles.total}><dt>Product subtotal</dt><dd>{catalogFailed || missing ? "To be checked" : formatOrderAmount(subtotal)}</dd></div>}{fixedDelivery > 0 && <div><dt>Keychain delivery</dt><dd>{formatOrderAmount(fixedDelivery)}</dd></div>}{!deliveryKnown && <div><dt>{fixedDelivery ? "Other pieces’ delivery" : "Shipping"}</dt><dd>Confirmed by Sneha</dd></div>}{fixedDelivery > 0 && <div className={styles.total}><dt>{deliveryKnown ? "Total with delivery" : "Total so far"}</dt><dd>{formatOrderAmount((member ? parivaarPrice(subtotal) : subtotal) + fixedDelivery)}</dd></div>}</dl>{!catalogFailed && !missing && <ParivaarCartNudge subtotal={subtotal} />}<p>Availability, personalisation costs{deliveryKnown ? "" : ", shipping"} and delivery timing are confirmed in your WhatsApp chat. Then pay by UPI.</p><a href="#cart-details" className={styles.summaryLink}>Add delivery details</a></aside>
      : <aside className={styles.summary} aria-labelledby="cart-summary-title"><h2 id="cart-summary-title">Order summary</h2><dl><div><dt>Products ({cart.items.reduce((sum,line) => sum+line.quantity,0)})</dt><dd>{catalogFailed || missing ? "To be checked" : formatOrderAmount(subtotal)}</dd></div>{known && discount > 0 && <div className={styles.parivaarRow}><dt>Parivaar 10% off</dt><dd>−{formatOrderAmount(discount)}</dd></div>}<div><dt>Delivery</dt><dd>{catalogFailed || missing ? "—" : delivery ? formatOrderAmount(delivery) : "Free"}</dd></div><div className={styles.total}><dt>Total</dt><dd>{catalogFailed || missing ? "To be checked" : formatOrderAmount(total)}</dd></div></dl>
        {canCheckout ? <Link prefetch={false} href="/checkout" className={`${styles.primary} ${styles.checkoutLink}`}>Checkout · {formatOrderAmount(total)}</Link> : <p className={styles.stock}>{outOfStock ? "Remove out-of-stock pieces to check out, or ask Sneha about them on WhatsApp below." : belowMinimum ? "Update quantities to the minimum order to check out." : "Update your cart to check out."}</p>}
        <p>{delivery && !catalogFailed && !missing ? `Delivery is free from ${formatOrderAmount(shopDelivery.freeFrom)}. ` : ""}Pay by UPI at checkout with any UPI app.</p>{known && <ParivaarCartNudge subtotal={subtotal} />}</aside>}
      <EnquiryPanel><form className={styles.checkout} onSubmit={prepare} id="cart-details">
        {!checkoutEnabled && <h2>Delivery details</h2>}
        <div className={styles.fields}><label>Delivery PIN code <span>Optional</span><input type="text" inputMode="numeric" autoComplete="postal-code" pattern="[0-9]{6}" maxLength={6} placeholder="6-digit PIN code" value={details.deliveryPincode} onChange={event => changeDetail("deliveryPincode",event.currentTarget.value.replace(/\D/g,""))} /></label><label>Occasion date <span>Optional</span><input type="date" value={details.occasionDate} onInput={event => changeDetail("occasionDate",event.currentTarget.value)} onChange={event => changeDetail("occasionDate",event.currentTarget.value)} /></label></div>
        <label className={styles.orderNotes}>Anything else for this order? <span>Optional</span><textarea rows={3} maxLength={600} placeholder="A gift note, packaging preference or delivery question…" value={details.request} onChange={event => changeDetail("request",event.currentTarget.value)} /></label>
        {error && <div role="alert" className={styles.error}><p>{error}</p><button type="button" onClick={() => router.refresh()}>Refresh product details</button></div>}
        {missing && !catalogFailed && <p className={styles.error}>Remove the products that are no longer listed before continuing.</p>}
        <p className={styles.help}>{checkoutEnabled ? "For custom work, bulk quantities or questions before you buy. We’ll check the current catalogue before preparing your message; this enquiry does not place an order." : `We’ll check the current catalogue before preparing your message. ${deliveryKnown ? "This" : "Shipping is quoted separately; this"} enquiry does not confirm an order.`}</p>
        <button type="submit" className={checkoutEnabled ? styles.secondaryButton : styles.primary} disabled={busy || missing || catalogFailed}>{busy ? "Checking your pieces…" : checkoutEnabled ? "Review my WhatsApp enquiry" : "Review my order enquiry"}</button>
      </form></EnquiryPanel>
      {quote && <section className={styles.review} aria-labelledby="cart-review-title"><h2 id="cart-review-title" ref={reviewRef} tabIndex={-1}>Check your message</h2><p>Current product subtotal: <strong>{formatOrderAmount(quote.subtotal)}</strong>{member && <>, or <strong>{formatOrderAmount(parivaarPrice(quote.subtotal))}</strong> with your Parivaar price</>}{fixedDelivery > 0 && <>, plus {formatOrderAmount(fixedDelivery)} keychain delivery</>}. Check the message below, then send it in WhatsApp.</p><OrderMessagePreview message={quote.message} defaultOpen /><a className={styles.primary} href={quote.url} target="_blank" rel="noopener noreferrer" onClick={() => commerceEvent("whatsapp_handoff", "cart")}><WhatsAppIcon />Continue to WhatsApp</a><p className={styles.help}>{checkoutEnabled ? "Nothing is sent automatically. Your cart stays saved, so you can check out whenever you’re ready." : "Nothing is sent automatically. Your cart stays saved; Sneha confirms the final total and delivery in the chat."}</p>{!checkoutEnabled && <UpiPaySteps qrSvg={upiQr} />}</section>}
    </div>}
  </main>;
}
