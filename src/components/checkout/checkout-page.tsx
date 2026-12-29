"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import type { CartProduct } from "@/lib/cart-quote";
import { indianStates, needsWording, orderLabel, orderTotals, type CheckoutCustomer } from "@/lib/checkout";
import { parcelTotal } from "@/lib/delivery";
import { useParivaar } from "@/lib/parivaar";
import { savePendingOrder } from "@/lib/pending-order";
import { stateForPincode } from "@/lib/pincode-state";
import { formatOrderAmount, orderUnit } from "@/lib/whatsapp";
import { customerNotes } from "@/data/customer-notes";
import { shopDelivery, shopOrdering } from "@/data/shop-ordering";
import { useCart } from "@/components/cart/cart-provider";
import { CartIcon } from "@/components/cart/cart-controls";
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

const reassurance = customerNotes.find(note => note.id === "sargam");

type Props = { catalog: CartProduct[]; catalogFailed?: boolean };

export function CheckoutPage(props: Props) {
  const cart = useCart();
  const [placed, setPlaced] = useState(false);
  if (placed) return <main className={`heritage-shell ${styles.page}`}><p className={styles.empty} role="status">Order placed. Opening your payment page…</p></main>;
  if (!cart.ready) return <main className={`heritage-shell ${styles.page}`}><p className={styles.empty} role="status">Loading your cart…</p></main>;
  if (!cart.items.length) return <main className={`heritage-shell ${styles.page}`}>
    <PendingOrderNote />
    <div className={styles.empty}><CartIcon /><h1>Your cart is empty.</h1><p>Add the pieces you love, then check out here.</p><Link className={styles.primary} href="/collection">Browse the shop →</Link></div>
  </main>;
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
  // Fixed on arrival, so a field doesn't disappear while its text is being retyped.
  const [written] = useState(() => new Set(cart.items.filter(line => line.request).map(line => line.productId)));
  const wording = lines.filter(({ line, product }) => product && (needsWording(product) || written.has(line.productId)));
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
      const order = { items: cart.items, customer, website, instagram: parivaar.unlocked ? parivaar.handle : "" }, body = JSON.stringify(order);
      if (attempt.current.body !== body) attempt.current = { body, key: crypto.randomUUID() };
      const response = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...order, requestKey: attempt.current.key }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Your order could not be placed.");
      savePendingOrder({ id: result.id, label: orderLabel(result.number), total: result.total });
      saveDraft(null);
      onPlaced();
      cart.clear();
      router.push(`/order/${result.id}`);
    } catch (cause) {
      setError(cause instanceof Error && !(cause instanceof TypeError || cause instanceof SyntaxError) ? cause.message : "Please check your connection and try again.");
      setBusy(false);
    }
  }

  return <main className={`heritage-shell ${styles.page}`}>
    <div className={styles.intro}><p className="craft-eyebrow">Step 1 of 2 · Address</p><h1>Where should Sneha send it?</h1><p>Then pay by UPI on the next page. <Link prefetch={false} href="/cart">Back to cart</Link></p></div>
    <div className={styles.layout}>
      <aside className={styles.summary} aria-labelledby="checkout-summary-title">
        <h2 id="checkout-summary-title">Your order</h2>
        <ul className={styles.lines}>{lines.map(({ line, product }) => <li key={line.productId}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a small, already-sized catalogue photo */}
          {product?.image && <img src={product.image} alt="" width={56} height={56} loading="lazy" />}
          <span>{product ? product.name : "Unavailable product"}<small>{product ? `${line.quantity} ${line.quantity === 1 ? orderUnit(product.name, product.category).one : orderUnit(product.name, product.category).many} × ${formatOrderAmount(product.price)}` : "Remove it from your cart"}</small></span>
          <strong>{product ? formatOrderAmount(Math.round(product.price * 100) * line.quantity / 100) : "—"}</strong>
        </li>)}</ul>
        <dl>
          <div><dt>Products</dt><dd>{formatOrderAmount(subtotal)}</dd></div>
          {discount > 0 && <div className={styles.saving}><dt>Parivaar 10% off</dt><dd>−{formatOrderAmount(discount)}</dd></div>}
          <div><dt>Delivery</dt><dd>{delivery ? formatOrderAmount(delivery) : "Free"}</dd></div>
          <div className={styles.total}><dt>Total to pay</dt><dd>{formatOrderAmount(total)}</dd></div>
        </dl>
        {delivery > 0 && <p className={styles.note}>Delivery goes by the packed size of your order. It is free above {formatOrderAmount(shopDelivery.freeAbove)}.</p>}
        {discount > 0 && <p className={styles.note}>Sneha checks @{parivaar.handle} among her followers when she confirms your order.</p>}
      </aside>

      <form className={styles.form} onSubmit={placeOrder}>
        {wording.length > 0 && <fieldset className={styles.wording}>
          <legend>Made for you</legend>
          {wording.map(({ line, product }) => <label key={line.productId}>{product!.name}<span>Names, wording, date or colours</span>
            <textarea rows={2} maxLength={250} placeholder="Exactly as you’d like it to read" value={line.request} onChange={event => cart.request(line.productId, event.currentTarget.value)} /></label>)}
          <p className={styles.note}>Have a photo to share? Send it to Sneha on WhatsApp after you order. {hasRequests && shopOrdering.personalisation}</p>
        </fieldset>}
        <h2>Delivery address</h2>
        <div className={styles.fields}>
          <label>Full name<input required autoComplete="name" minLength={2} maxLength={80} value={customer.name} onChange={event => change("name", event.currentTarget.value)} /></label>
          <label>Mobile number<input required type="tel" inputMode="tel" autoComplete="tel-national" maxLength={16} placeholder="10 digits" value={customer.phone} onChange={event => change("phone", event.currentTarget.value)} /></label>
          <label className={styles.wide}>House, street, area and landmark<textarea required rows={2} autoComplete="street-address" minLength={8} maxLength={300} value={customer.address} onChange={event => change("address", event.currentTarget.value)} /></label>
          <div className={`${styles.pair} ${styles.wide}`}>
            <label>PIN code<input required inputMode="numeric" autoComplete="postal-code" pattern="[1-9][0-9]{5}" title="6-digit PIN code" maxLength={6} placeholder="6 digits" value={customer.pincode} onChange={event => change("pincode", event.currentTarget.value.replace(/\D/g, ""))} /></label>
            <label>City or town<input required autoComplete="address-level2" minLength={2} maxLength={60} value={customer.city} onChange={event => change("city", event.currentTarget.value)} /></label>
          </div>
          <label className={styles.wide}>State<select required autoComplete="address-level1" value={customer.state} onChange={event => change("state", event.currentTarget.value)}><option value="">Choose a state</option>{indianStates.map(state => <option key={state}>{state}</option>)}</select></label>
          <label className={styles.wide}>Email<span>Optional, for updates on this order</span><input type="email" autoComplete="email" maxLength={120} value={customer.email} onChange={event => change("email", event.currentTarget.value)} /></label>
          <details className={`${styles.extras} ${styles.wide}`}>
            <summary>Add a gift note or a date <span>Optional</span></summary>
            <div className={styles.fields}>
              <label className={styles.wide}>Note for Sneha<textarea rows={2} maxLength={600} placeholder="A gift note or packaging preference…" value={customer.notes} onChange={event => change("notes", event.currentTarget.value)} /></label>
              <label>Needed by<input type="date" value={customer.occasionDate} onInput={event => change("occasionDate", event.currentTarget.value)} onChange={event => change("occasionDate", event.currentTarget.value)} /></label>
            </div>
          </details>
          <label className={styles.trap} aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={website} onChange={event => setWebsite(event.currentTarget.value)} /></label>
        </div>
        {catalogFailed && <p role="alert" className={styles.error}>Product details could not be loaded. <button type="button" onClick={() => router.refresh()}>Try again</button></p>}
        {blocked && !catalogFailed && <p role="alert" className={styles.error}>{!blocked.product ? "A product in your cart is no longer listed." : blocked.product.inStock === false ? `${blocked.product.name} is out of stock.` : `${blocked.product.name}: minimum order is ${blocked.product.minimum}.`} <Link prefetch={false} href="/cart">Update your cart</Link></p>}
        {error && <p role="alert" className={styles.error}>{error}</p>}
        <button type="submit" className={styles.primary} disabled={busy || Boolean(blocked) || catalogFailed}>{busy ? "Placing your order…" : `Continue to pay ${formatOrderAmount(total)}`}</button>
        <ul className={styles.promises}>
          <li>{shopOrdering.dispatch}</li>
          <li>Arrived damaged? Send Sneha photos within 7 days. <Link prefetch={false} href="/returns-policy">Returns & damage</Link></li>
          <li>Your number is for delivery and order updates.</li>
        </ul>
        {reassurance && <figure className={styles.quote}><blockquote>“{reassurance.messages[0]}”</blockquote><figcaption>{reassurance.author}, on WhatsApp · <Link prefetch={false} href="/customer-stories">More messages</Link></figcaption></figure>}
      </form>
    </div>
  </main>;
}
