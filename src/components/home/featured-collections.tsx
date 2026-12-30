"use client";

import Link from "next/link";
import { useState } from "react";

import { ArrowRightIcon } from "@/components/icons";
import { ResponsiveImage } from "@/components/responsive-image";
import { getCategoryPath } from "@/lib/catalog";
import type { ProductImageReference } from "@/lib/product-image";
import { formatPrice } from "@/lib/pricing";
import type { ProductCategory } from "@/types/product";
import styles from "./featured-collections.module.css";

const collections: { name: ProductCategory; label: string; action: string }[] = [
  { name: "Keychains", label: "Pahadi keychains", action: "Shop keychains" },
  { name: "Frames", label: "Aipan & frames", action: "Shop frames" },
  { name: "Fridge Magnets", label: "Fridge magnets", action: "Shop magnets" },
  { name: "Personalized Gifts", label: "Gifts & keepsakes", action: "Shop gifts" },
];

function CollectionCard({ collection, image, fromPrice }: { collection: typeof collections[number]; image?: ProductImageReference; fromPrice?: number }) {
  const [failed, setFailed] = useState(false);
  return <Link prefetch={false} href={`/${getCategoryPath(collection.name)}`} data-collection={collection.name} className={styles.card}>
    <span className={styles.peg} aria-hidden="true" />
    <span className={styles.photo}>
      {image?.src && !failed ? <ResponsiveImage src={image.cardSrc} alt={image.alt} fill
        sizes="(max-width: 767px) 45vw, (max-width: 1279px) 23vw, 280px"
        className={styles.image} onError={() => setFailed(true)} />
        : <span className={styles.fallback}>{collection.label}</span>}
    </span>
    <div className={styles.copy}>
      <h3>{collection.label}</h3>
      {fromPrice !== undefined && <span className={styles.price}>From <strong>{formatPrice(fromPrice)}</strong>{collection.name === "Keychains" && " with delivery"}</span>}
      <span className={styles.action}>{collection.action}<ArrowRightIcon className={styles.arrow} /></span>
    </div>
  </Link>;
}

/**
 * Four photographs pegged on a line across the Kumaon hills. All of them are on
 * the page from the start; nothing has to be scrolled open before it can be tapped.
 */
export function FeaturedCollections({ images, fromPrices = {} }: {
  images: Partial<Record<ProductCategory, ProductImageReference>>;
  fromPrices?: Partial<Record<ProductCategory, number>>;
}) {
  return <section className={styles.section} aria-labelledby="collections-title">
    <svg className={styles.hills} viewBox="0 0 1440 400" preserveAspectRatio="none" fill="none" aria-hidden="true"><path d="M-20 340 220 130 380 245 640 30 810 200 1030 95 1460 330"/><path d="M-20 390 220 240 380 330 640 145 810 310 1030 205 1460 380"/></svg>
    <div className={styles.inner}>
      <header className={styles.heading}>
        <div><h2 id="collections-title">Find your piece of <em>Kumaon</em></h2><p>Tap a picture to see everything in that range.</p></div>
        <Link href="/collection" prefetch={false} className={styles.all}>Shop all pieces</Link>
      </header>
      <div className={styles.grid}>{collections.map(collection => <CollectionCard key={collection.name} collection={collection} image={images[collection.name]} fromPrice={fromPrices[collection.name]} />)}</div>
    </div>
  </section>;
}
