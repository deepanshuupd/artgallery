"use client";
import { shopOffer } from "@/lib/shop-offer";
import { useSitePath } from "@/lib/site-path";
import { OfferTimer, useOfferOver } from "./offer-timer";
import styles from "./offer.module.css";

/** One slim line above the menu. The homepage has the greeting itself, with its own timer. */
export function OfferStrip() {
  const over = useOfferOver(), path = useSitePath();
  if (path === "/" || over) return null;
  return <aside className={styles.strip} aria-label="New Year offer">
    <p><span className={styles.wish}>New Year sale: </span><strong>{shopOffer.percent}% off everything</strong></p>
    <OfferTimer />
  </aside>;
}
