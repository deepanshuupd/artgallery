import Link from "next/link";

import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { checkoutEnabled, shopDelivery, shopOrdering } from "@/data/shop-ordering";
import { formatPrice } from "@/lib/pricing";
import { pageMetadata } from "@/lib/seo";
import styles from "./shipping-policy.module.css";
import forest from "@/components/products/forest-storefront.module.css";

export const metadata = pageMetadata({
  title: "Delivery Charges & Dispatch", path: "/shipping-policy",
  description: "KumaonRang delivery across India: ₹100 for small pieces, more for frames by packed size, free above ₹1,999. In-stock pieces are dispatched in 2–3 days.",
});

// Real pieces for each step of shopDelivery, so the weights mean something.
const examples = ["Keychains, badges, fridge magnets, 8-inch wall decor", "Bandarwars, nameplates, 12-inch wall decor without a frame, A4 photo frame",
  "12-inch framed Aipan, Karwa Chauth set", "14-inch framed Aipan", "16-inch chowki, 16-inch framed Aipan"];

export default function ShippingPolicyPage() {
  return <main className={forest.surface}><div className={`store-page heritage-shell ${forest.shopShell}`}>
    <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Delivery & dispatch", href: "/shipping-policy" }]} />
    <header className={`store-heading ${forest.shopHeading}`}><div className={forest.headingCopy}><p className="craft-eyebrow">Before you order</p><h1>Delivery & dispatch</h1><p>One delivery charge for the whole order, anywhere in India. You see it before you pay.</p></div></header>
    <section className="store-editorial" aria-labelledby="shipping-charge-title"><h2 id="shipping-charge-title">Delivery charges</h2>
      <ul className={styles.charges}>
        {shopDelivery.steps.map((step, index) => <li key={step.upTo}><strong>{formatPrice(step.charge)}</strong><span>{examples[index]}</span><small>Up to {step.upTo < 1000 ? `${step.upTo} g` : `${step.upTo / 1000} kg`} packed</small></li>)}
        <li><strong>{formatPrice(shopDelivery.heavier)}</strong><span>Larger orders</span><small>Above {shopDelivery.steps[shopDelivery.steps.length - 1].upTo / 1000} kg packed</small></li>
        <li><strong>Free</strong><span>When your pieces come to more than {formatPrice(shopDelivery.freeAbove)}</span></li>
      </ul>
      <p>We send every parcel from Pithoragarh. Couriers charge by the size of the box as well as its weight, so a light but wide piece costs more to send than a keychain. Several pieces go in one parcel with one charge{checkoutEnabled ? "." : ", shown in your cart."}</p>
      <p>Keychain prices already include their {formatPrice(shopDelivery.steps[0].charge)} delivery. For bulk or wedding orders, Sneha confirms packing and delivery for your quantity before you pay.</p></section>
    <section className="store-editorial" aria-labelledby="dispatch-title"><h2 id="dispatch-title">When your order is dispatched</h2><p>{shopOrdering.dispatch} The quantity you need is checked with Sneha before confirmation.</p><p>{shopOrdering.madeToOrder}</p></section>
    <section className="store-editorial" aria-labelledby="occasion-title"><h2 id="occasion-title">Ordering for a special date?</h2><p>Tell Sneha your occasion date when you enquire. Dispatch is the day your parcel leaves the shop; it is different from the day it arrives. Courier transit time is considered separately when you discuss your delivery estimate.</p><p>Confirm that both preparation and delivery fit your date before placing an order.</p><div className="craft-actions"><Link prefetch={false} href="/how-to-order" className="craft-button">How to order</Link><Link prefetch={false} href="/contact" className="craft-text-link">Ask Sneha about delivery</Link></div></section>
  </div></main>;
}
