"use client";
import { formatPrice } from "@/lib/pricing";
import { openParivaar, parivaarOffer, parivaarPrice, parivaarSaving, useParivaar } from "@/lib/parivaar";
import { checkoutEnabled } from "@/data/shop-ordering";
import { ParivaarStamp, ProfileAvatar } from "./parivaar-marks";
import styles from "./parivaar.module.css";

/** `delivery` is the charge already inside a keychain's shown price; the discount never applies to it. */

/** Inside a product card's link: a quiet line, never a button inside a link. */
export function ParivaarCardPrice({ price, delivery = 0 }: { price: number; delivery?: number }) {
  const { unlocked } = useParivaar();
  if (!(price > 0)) return null;
  return <span className={styles.cardLine} data-unlocked={unlocked || undefined}>
    <ProfileAvatar size={18} state={unlocked ? "followed" : undefined} />
    {unlocked ? <span><strong>{formatPrice(parivaarPrice(price) + delivery)}</strong> your price</span> : <span><strong>{formatPrice(parivaarPrice(price) + delivery)}</strong> for followers</span>}
  </span>;
}

/** Product page: a ticket strip under the price. */
export function ParivaarDetailPrice({ price, quantity, delivery = 0 }: { price: number; quantity: number; delivery?: number }) {
  const { unlocked } = useParivaar();
  if (!(price > 0)) return null;
  const total = price * quantity;
  const forQuantity = quantity > 1 ? ` for ${quantity}` : "";
  const withDelivery = delivery ? ", delivery included" : "";
  if (unlocked) return <div className={styles.strip} data-unlocked>
    <ParivaarStamp size={46} className={styles.stripStamp} />
    <p><span><strong>{formatPrice(parivaarPrice(total) + delivery)}</strong> your Parivaar price{forQuantity}{withDelivery}</span><small>You save {formatPrice(parivaarSaving(total))} · {checkoutEnabled ? "taken off at checkout" : "applied on WhatsApp"}</small></p>
  </div>;
  return <button type="button" className={styles.strip} aria-haspopup="dialog" onClick={openParivaar}>
    <ProfileAvatar size={42} />
    <p><span><strong>{formatPrice(parivaarPrice(total) + delivery)}</strong> if you follow Sneha{forQuantity}{withDelivery}</span><small>{parivaarOffer.instagram.handle} on Instagram · {parivaarOffer.percent}% off every order</small></p>
    <span className={styles.stripAction}>Claim</span>
  </button>;
}

/** Cart: the rupees waiting, as a tear-off ticket that grows with the cart. */
export function ParivaarCartNudge({ subtotal }: { subtotal: number }) {
  const { unlocked, handle } = useParivaar();
  if (!(subtotal > 0)) return null;
  const saving = parivaarSaving(subtotal);
  return <div className={styles.cartTicket} data-unlocked={unlocked || undefined}>
    <div className={styles.cartStub}><strong key={saving} className={styles.bump}>{formatPrice(saving)}</strong><small>off</small></div>
    {unlocked ? <div className={styles.cartBody}>
      <p className={styles.cartTitle}>Parivaar price applied</p>
      <p>{checkoutEnabled ? <>Sneha checks @{handle} when she confirms your order.</> : <>Sneha will match @{handle} on WhatsApp.</>}</p>
      <ParivaarStamp size={58} className={styles.cartStamp} />
    </div> : <div className={styles.cartBody}>
      <p className={styles.cartTitle}>This much is waiting for you</p>
      <p>Follow {parivaarOffer.instagram.handle} on Instagram and it comes off this order.</p>
      <button type="button" className={styles.cartClaim} aria-haspopup="dialog" onClick={openParivaar}>Follow &amp; claim {formatPrice(saving)}</button>
    </div>}
  </div>;
}
