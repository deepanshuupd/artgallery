"use client";

import Link from "next/link";
import { useRef } from "react";
import { ResponsiveImage } from "@/components/responsive-image";
import { NewYearHero } from "@/components/offer/new-year-hero";
import { useOfferOver } from "@/components/offer/offer-timer";
import { useHomeAtmosphere } from "./use-home-atmosphere";
import atmosphere from "./home-atmosphere.module.css";
import styles from "./hero-section.module.css";

/** `newYear` gives the first screen to the New Year sale while the offer in shop-offer.ts is on. */
export function HeroSection({ newYear = false }: { newYear?: boolean }) {
  const heroRef = useRef<HTMLElement>(null);
  useHomeAtmosphere(heroRef);
  const over = useOfferOver();
  if (newYear && !over) return <NewYearHero ref={heroRef} />;

  return (
    <section ref={heroRef} className={`${styles.hero} ${atmosphere.hero}`} aria-labelledby="welcome-title">
      {/* Only the forest, the largest picture on phones, is preloaded; wider screens never fetch it.
          The sizes are the widths actually drawn, which the scene's height limits. */}
      <div className={styles.scene} aria-hidden="true">
        <ResponsiveImage className={styles.forest} src="/video/pine-poster-mobile-v1.webp" alt="" width={640} height={360} sizes="100vw" media="(max-width: 767px)" priority />
        <ResponsiveImage className={styles.village} src="/images/culture/kumaon-village-v1.webp" alt="" width={1440} height={810} sizes="(max-width: 767px) 100vw, 1104px" loading="eager" />
        <ResponsiveImage className={styles.welcome} src="/images/culture/kumaoni-welcome-v1.webp" alt="" width={1024} height={1536} sizes="(max-width: 767px) 175px, 400px" loading="eager" />
      </div>
      <div className={`heritage-hero__copy ${styles.copy}`} data-home-reveal="hero-copy">
        <p className={`craft-eyebrow ${styles.location}`}><span aria-hidden="true">✦</span> Pithoragarh, Uttarakhand</p>
        <h1 id="welcome-title">Aipan art &amp; Pahadi gifts<br /><em>from Kumaon</em></h1>
        <p className={`heritage-hero__intro ${styles.intro}`}><span className={styles.compactIntro}>Frames, keychains, hampers and personalised gifts from Sneha’s small shop in Pithoragarh.</span><span className={styles.fullIntro}>In the colours of Aipan. In a familiar Pahadi face, the little things that make a place feel like home.</span></p>
        <p className={`heritage-hero__description ${styles.description}`}>Discover Aipan-inspired art, Pahadi keepsakes and personal gifts from Sneha’s small shop in Pithoragarh — for your home, and the people who feel like it.</p>
        <div className={`craft-actions ${styles.actions}`}>
          <Link prefetch={false} href="/collection" className={styles.primary}>Browse the shop</Link>
          <Link prefetch={false} href="/curated-hampers" className={styles.secondary}>Explore gift hampers</Link>
        </div>
      </div>
    </section>
  );
}
