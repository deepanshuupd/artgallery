"use client";
import Link from "next/link";
import type { RefObject } from "react";
import { shopOffer } from "@/lib/shop-offer";
import { OfferTimer, useOfferDeadline } from "./offer-timer";
import styles from "./new-year-hero.module.css";

/** The homepage's first screen while the New Year offer is on: the sale, its deadline and one way in. */
export function NewYearHero({ ref }: { ref: RefObject<HTMLElement | null> }) {
  return <section ref={ref} className={styles.hero} aria-labelledby="welcome-title" data-new-year>
    <div className={styles.stage}>
      {/* eslint-disable @next/next/no-img-element -- small drawn SVGs */}
      <img className={styles.wish} src="/illustrations/happy-new-year-v1.svg" alt="Happy New Year" width={1524} height={210} />
      <img data-year className={styles.year} src="/illustrations/new-year-2027-v1.svg" alt="2027, with an Aipan chowki for the zero" width={927} height={347} fetchPriority="high" />
      {/* eslint-enable @next/next/no-img-element */}
      <p className={styles.offer}>{shopOffer.percent}% off everything.</p>
      <p className={styles.until}>{useOfferDeadline()}</p>
      <OfferTimer large />
      <div className={styles.links}>
      <Link prefetch={false} href="/collection" className={styles.shop}>Shop the New Year sale</Link>
      <Link prefetch={false} href="/curated-hampers" className={styles.hampers}>See gift hampers <span aria-hidden="true">›</span></Link>
      </div>
    </div>
    <h1 id="welcome-title" className={styles.shopLine}>Aipan art &amp; Pahadi gifts <em>from Kumaon</em></h1>
  </section>;
}
