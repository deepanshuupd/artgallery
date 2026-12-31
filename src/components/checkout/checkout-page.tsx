"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import type { CartProduct } from "@/lib/cart-quote";
import { indianStates, needsWording, normalisePhone, orderLabel, orderTotals, type CheckoutCustomer } from "@/lib/checkout";
import { parcelTotal } from "@/lib/delivery";
import { freeDeliveryAbove, offerSaving } from "@/lib/shop-offer";
import { useParivaar } from "@/lib/parivaar";
import { savePendingOrder } from "@/lib/pending-order";
import { stateForPincode } from "@/lib/pincode-state";
import { formatOrderAmount, orderUnit } from "@/lib/whatsapp";
import { shopOrdering } from "@/data/shop-ordering";
import { useCart } from "@/components/cart/cart-provider";
import { CartIcon } from "@/components/cart/cart-controls";
import { showRouteSkeleton } from "@/components/layout/route-skeleton";
import { CheckoutFormSkeleton } from "@/components/layout/skeleton";
import { OfferSaving } from "@/components/offer/offer-deal";
import { CheckoutHeader } from "./checkout-header";
import { FollowerDiscount } from "./follower-discount";
import { useCheckoutLead } from "./use-checkout-lead";
import { PendingOrderNote } from "./pending-order-note";
import styles from "./checkout.module.css";

const emptyCustomer: CheckoutCustomer = { name: "", phone: "", email: "", address: "", city: "", state: "", pincode: "", occasionDate: "", notes: "" };

// Going back to the cart shouldn't mean typing the address again. Kept for this tab only,
// and removed once the order is placed.
const draftKey = "kumaonrang-checkout-draft-v1";
function readDraft(): CheckoutCustomer {
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(draftKey) || "null") as Partial<Record<string, unknown>> | null;
    return Object.fromEntries(Object.keys(emptyCustomer).map(key => [key, typeof saved?.[key] === "string" ? saved[key] : ""])) as CheckoutCustomer;
  } catch { return emptyCustomer; }
}
function saveDraft(customer: CheckoutCustomer | null) {
  try { if (customer) window.sessionStorage.setItem(draftKey, JSON.stringify(customer)); else window.sessionStorage.removeItem(draftKey); } catch { /* Private browsing. */ }
}

type Props = { catalog: CartProduct[]; catalogFailed?: boolean };

export function CheckoutPage(props: Props) {
  const cart = useCart();
  const [placed, setPlaced] = useState(false);
  const back = { href: "/cart", label: "Cart" };
  if (placed || !cart.ready) return <><CheckoutHeader current={placed ? 3 : 1} back={placed ? undefined : back} /><main className={`heritage-shell ${styles.page}`}>
    <h1 className="sr-only">Checkout</h1><p className="sr-only" role="status">{placed ? "Order placed. Opening your payment page…" : "Loading your order…"}</p><CheckoutFormSkeleton />
  </main></>;
  if (!cart.items.length) return <><CheckoutHeader current={0} back={{ href: "/collection", label: "Shop" }} /><main className={`heritage-shell ${styles.page}`}>
    <PendingOrderNote />
    <div className={styles.empty}><CartIcon /><h1>Your cart is empty.</h1><p>Add the pieces you love, then check out here.</p><Link className={styles.primary} href="/collection">Browse the shop</Link></div>
  </main></>;
  // Mounted only in the browser, so a saved draft can be read straight away.
  return <CheckoutForm {...props} onPlaced={() => setPlaced(true)} />;
}

function CheckoutForm({ catalog, catalogFailed = false, onPlaced }: Props & { onPlaced: () => void }) {
  const cart = useCart();
  const router = useRouter();
  const parivaar = useParivaar();
  const [customer, setCustomer] = useState(readDraft);
  const [website, setWebsite] = useState("");
  // The same order sent twice (a double tap, a lost connection) keeps its key, so only one is made.
  const attempt = useRef({ body: "", key: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const products = new Map(catalog.map(product => [product.id, product]));
  const lines = cart.items.map(line => ({ line, product: products.get(line.productId) }));
  const blocked = lines.find(({ line, product }) => !product || product.inStock === false || line.quantity < product.minimum);
  const subtotal = lines.reduce((sum, { line, product }) => sum + Math.round((product?.price || 0) * 100) * line.quantity, 0) / 100;
  const { discount, delivery, total } = orderTotals(subtotal, parcelTotal(lines.map(({ line, product }) => ({ parcelGrams: product?.parcelGrams, quantity: line.quantity }))), parivaar.unlocked);
  const saving = offerSaving(lines.flatMap(({ line, product }) => product ? [{ ...product, quantity: line.quantity }] : []));
  // Fixed on arrival, so a field doesn't disappear while its text is being retyped.
  const [written] = useState(() => new Set(cart.items.filter(line => line.request).map(line => line.productId)));
  const wording = lines.filter(({ line, product }) => product && (needsWording(product) || written.has(line.productId)));
  const [open, setOpen] = useState(false);
  const lead = useCheckoutLead(cart.items, customer, parivaar.unlocked ? parivaar.handle : "", website, !blocked && !catalogFailed);
  // The steps at the top move on by themselves as each part is filled in.
  const known = customer.name.trim().length >= 2 && Boolean(normalisePhone(customer.phone));
  const addressed = customer.address.trim().length >= 8 && customer.city.trim().length >= 2 && /^[1-9]\d{5}$/.test(customer.pincode) && Boolean(customer.state);
  const pieces = cart.items.reduce((sum, line) => sum + line.quantity, 0);
  const hasRequests = cart.items.some(line => line.request.trim());

  function change(field: keyof CheckoutCustomer, value: string) {
    const next = { ...customer, [field]: value };
    // A complete PIN code fills the state; the shopper can still change it.
    if (field === "pincode") next.state = stateForPincode(value) || customer.state;
    setCustomer(next);
    saveDraft(next);
    setError("");
  }

  async function placeOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setError("");
    try {
      const leadKey = await lead.settle();
      const order = { items: cart.items, customer, website, instagram: parivaar.unlocked ? parivaar.handle : "" }, body = JSON.stringify(order);
      if (attempt.current.body !== body) attempt.current = { body, key: crypto.randomUUID() };
      const response = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...order, requestKey: attempt.current.key, leadKey }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Your order could not be placed.");
      savePendingOrder({ id: result.id, label: orderLabel(result.number), total: result.total });
      saveDraft(null);
      lead.done();
      onPlaced();
      cart.clear();
      showRouteSkeleton(`/order/${result.id}`);
      router.push(`/order/${result.id}`);
    } catch (cause) {
      setError(cause instanceof Error && !(cause instanceof TypeError || cause instanceof SyntaxError) ? cause.message : "Please check your connection and try again.");
      lead.resume();
      setBusy(false);
    }
  }

  return <><CheckoutHeader current={!known ? 1 : !addressed ? 2 : 3} back={{ href: "/cart", label: "Cart" }} /><main className={`heritage-shell ${styles.page}`}>
    <h1 className="sr-only">Checkout</h1>
    <div className={styles.layout}>
      <aside className={styles.summary} aria-labelledby="checkout-summary-title">
        <h2 id="checkout-summary-title" className={styles.summaryTitle}>Your order <span>{pieces} {pieces === 1 ? "piece" : "pieces"}</span></h2>
        <button type="button" className={styles.summaryToggle} aria-expanded={open} aria-controls="checkout-lines checkout-totals" onClick={() => setOpen(value => !value)}><span>{open ? "Hide" : "Show"} your order <small>({pieces} {pieces === 1 ? "piece" : "pieces"})</small></span><strong>{formatOrderAmount(total)}</strong></button>
        <ul id="checkout-lines" data-open={open} className={`${styles.lines} ${styles.folds}`}>{lines.map(({ line, product }) => <li key={line.productId}>
          <span className={styles.linePhoto}>
            {/* eslint-disable-next-line @next/next/no-img-element -- a small, already-sized catalogue photo */}
            {product?.image && <img src={product.image} alt="" width={64} height={64} />}
            {product && <b aria-hidden="true">{line.quantity}</b>}
          </span>
          <span>{product ? product.name : "Unavailable product"}<small>{product ? `${line.quantity} ${line.quantity === 1 ? orderUnit(product.name, product.category).one : orderUnit(product.name, product.category).many} × ${formatOrderAmount(product.price)}` : "Remove it from your cart"}</small></span>
          <strong>{product ? formatOrderAmount(Math.round(product.price * 100) * line.quantity / 100) : "—"}</strong>
        </li>)}</ul>
        {subtotal > 0 && <FollowerDiscount subtotal={subtotal} />}
        <div id="checkout-totals" data-open={open} className={styles.folds}>
          <dl>
            <div><dt>Subtotal</dt><dd>{formatOrderAmount(subtotal)}</dd></div>
            {discount > 0 && <div className={styles.saving}><dt>Follower discount</dt><dd>−{formatOrderAmount(discount)}</dd></div>}
            <div><dt>Delivery</dt><dd>{delivery ? formatOrderAmount(delivery) : "Free"}</dd></div>
            <div className={styles.total}><dt>Total</dt><dd>{formatOrderAmount(total)}</dd></div>
          </dl>
          {delivery > 0 && <p className={styles.note}>Delivery is by packed size, and free above {formatOrderAmount(freeDeliveryAbove())}.</p>}
        </div>
      </aside>

      <form className={styles.form} onSubmit={placeOrder}>
        <p className={styles.note}>Fill in every field unless it says optional.</p>
        <section aria-labelledby="checkout-details">
          <h2 id="checkout-details">Billing details</h2>
          <div className={styles.fields}>
            <label>Full name<input required autoComplete="name" minLength={2} maxLength={80} value={customer.name} onChange={event => change("name", event.currentTarget.value)} /></label>
            <label>Mobile number<input required type="tel" inputMode="tel" autoComplete="tel-national" maxLength={16} aria-describedby="checkout-saved" value={customer.phone} onChange={event => change("phone", event.currentTarget.value)} /></label>
            <p id="checkout-saved" className={`${styles.saved} ${styles.wide}`}>10 digits, for delivery and order updates. We save your details as you go, so Sneha can message you to help if you don’t finish. <Link prefetch={false} href="/privacy-policy">How we use your details</Link></p>
            <label className={styles.wide}>Email <span>(optional)</span><input type="email" autoComplete="email" maxLength={120} value={customer.email} onChange={event => change("email", event.currentTarget.value)} /></label>
          </div>
        </section>

        <section aria-labelledby="checkout-delivery">
          <h2 id="checkout-delivery">Delivery</h2>
          <div className={styles.fields}>
            <label className={styles.wide}>House, street, area and landmark<textarea required rows={2} autoComplete="street-address" minLength={8} maxLength={300} value={customer.address} onChange={event => change("address", event.currentTarget.value)} /></label>
            <div className={`${styles.pair} ${styles.wide}`}>
              <label>PIN code<input required inputMode="numeric" autoComplete="postal-code" pattern="[1-9][0-9]{5}" title="6-digit PIN code" maxLength={6} value={customer.pincode} onChange={event => change("pincode", event.currentTarget.value.replace(/\D/g, ""))} /></label>
              <label>City or town<input required autoComplete="address-level2" minLength={2} maxLength={60} value={customer.city} onChange={event => change("city", event.currentTarget.value)} /></label>
            </div>
            <label className={styles.wide}>State<select required autoComplete="address-level1" value={customer.state} onChange={event => change("state", event.currentTarget.value)}><option value="">Choose a state</option>{indianStates.map(state => <option key={state}>{state}</option>)}</select></label>
          </div>
          <p className={styles.choice}><span><strong>Courier across India</strong><small>{shopOrdering.dispatch}</small></span><strong>{delivery ? formatOrderAmount(delivery) : "Free"}</strong></p>
          {wording.length > 0 && <fieldset className={styles.wording}>
            <legend>Made for you</legend>
            {wording.map(({ line, product }) => <label key={line.productId}>{product!.name}<span>Names, wording, date or colours, exactly as you’d like them</span>
              <textarea rows={2} maxLength={250} value={line.request} onChange={event => cart.request(line.productId, event.currentTarget.value)} /></label>)}
            <p className={styles.note}>Have a photo to share? Send it to Sneha on WhatsApp after you order. {hasRequests && shopOrdering.personalisation}</p>
          </fieldset>}
          <details className={styles.extras}>
            <summary>Add a gift note or a date <span>(optional)</span></summary>
            <div className={styles.fields}>
              <label className={styles.wide}>Note for Sneha<textarea rows={2} maxLength={600} value={customer.notes} onChange={event => change("notes", event.currentTarget.value)} /></label>
              <label>Needed by<input type="date" value={customer.occasionDate} onInput={event => change("occasionDate", event.currentTarget.value)} onChange={event => change("occasionDate", event.currentTarget.value)} /></label>
            </div>
          </details>
          <label className={styles.trap} aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={website} onChange={event => setWebsite(event.currentTarget.value)} /></label>
        </section>

        <section aria-labelledby="checkout-payment">
          <h2 id="checkout-payment">Payment</h2>
          <p className={styles.choice}><span><strong>UPI</strong><small>GPay, PhonePe, Paytm or any UPI app. You pay on the next screen.</small></span></p>
          {catalogFailed && <p role="alert" className={styles.error}>Product details could not be loaded. <button type="button" onClick={() => router.refresh()}>Try again</button></p>}
          {blocked && !catalogFailed && <p role="alert" className={styles.error}>{!blocked.product ? "A product in your cart is no longer listed." : blocked.product.inStock === false ? `${blocked.product.name} is out of stock.` : `${blocked.product.name}: minimum order is ${blocked.product.minimum}.`} <Link prefetch={false} href="/cart">Update your cart</Link></p>}
          {error && <p role="alert" className={styles.error}>{error}</p>}
          <p className={styles.payTotal}><span>Total{discount > 0 && <small>Follower discount of {formatOrderAmount(discount)} taken off</small>}</span><strong>{formatOrderAmount(total)}</strong></p>
          <OfferSaving saving={saving} />
          <button type="submit" className={`${styles.primary} ${styles.place}`} disabled={busy || Boolean(blocked) || catalogFailed}>{busy ? "Placing your order…" : "Place order"}</button>
          <p className={styles.fine}>Arrived damaged? Send Sneha photos within 7 days. <Link prefetch={false} href="/returns-policy">Returns and damage</Link> · <Link prefetch={false} href="/shipping-policy">Delivery</Link></p>
        </section>
      </form>
    </div>
  </main></>;
}
