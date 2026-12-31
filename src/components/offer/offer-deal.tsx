"use client";
import { formatPrice } from "@/lib/pricing";
import { offerDates, shopOffer } from "@/lib/shop-offer";
import { OfferTimer, useOfferDeadline, useOfferOver } from "./offer-timer";
import styles from "./offer.module.css";

/** By a piece's price: what today saves, and what it costs again once the offer ends. */
export function OfferDeal({ saving, usual }: { saving: number; usual: number }) {
  if (useOfferOver()) return null;
  return <div className={styles.deal}>
    <p><strong>{saving >= 10 ? `New Year sale: ${formatPrice(saving)} less` : `New Year sale: ${shopOffer.percent}% off`}</strong>Back to {formatPrice(usual)} on {offerDates.pricesReturn}</p>
    <OfferTimer />
  </div>;
}

/** By the total: the rupees the offer has taken off this order. */
export function OfferSaving({ saving }: { saving: number }) {
  const deadline = useOfferDeadline();
  if (useOfferOver() || !(saving > 0)) return null;
  return <p className={styles.saved}><strong>You’re saving {formatPrice(saving)}</strong> in the New Year sale. {deadline}</p>;
}
