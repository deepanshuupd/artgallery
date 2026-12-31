"use client";

import { ResponsiveImage } from "@/components/responsive-image";
import { getProductImage, getProductImageUrls, productCardImage } from "@/lib/product-image";
import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/types/product";
import { getProductPath } from "@/lib/catalog";
import { formatPrice } from "@/lib/pricing";
import { includedDelivery, shownDiscount, shownPrice } from "@/lib/keychain-delivery";
import { offerDates, shopOffer } from "@/lib/shop-offer";
import { AddToCartButton } from "@/components/cart/cart-controls";
import { getMinimumPieceQuantity } from "@/lib/product-highlights";
import { CameraIcon } from "@/components/icons";
import { PhotoFrame } from "@/components/layout/photo-frame";
import { HoverPhotos, useHoverPhotos } from "./hover-photos";
import styles from "./product-card.module.css";

/** What the New Year offer adds to a listing that may already have a discount. */
function offerLine(price: number, usual: number, original = 0) {
  if (original <= usual) return `Sale ends ${offerDates.lastDayShort}`;
  return `Extra ${usual - price >= 10 ? formatPrice(usual - price) : `${shopOffer.percent}%`} off till ${offerDates.lastDayShort}`;
}

export function ProductCard({ product, priority = false, sizes = "(max-width: 767px) calc((100vw - 56px) / 2), (max-width: 1199px) calc((100vw - 104px) / 2), 384px" }: { product: Product; priority?: boolean; sizes?: string }) {
  const [failed, setFailed] = useState(false);
  const discount = shownDiscount(product);
  const delivery = includedDelivery(product);
  const image = getProductImage(product);
  const sources = getProductImageUrls(product).map(productCardImage);
  const hover = useHoverPhotos(failed ? 0 : sources.length);
  return <article className="store-product">
    <Link prefetch={false} href={getProductPath(product)} className="store-product__link" {...hover.handlers}>
      <PhotoFrame className={`store-product__image ${styles.photo}`}>
        {image.src && !failed ? <ResponsiveImage
          src={image.cardSrc} alt={image.alt} fill priority={priority}
          fetchPriority={priority ? "high" : undefined}
          sizes={sizes}
          className="object-contain" onError={() => setFailed(true)}
        /> : <span className="store-product__placeholder"><CameraIcon className="h-7 w-7" /><span>Take a closer look</span><small>{image.src ? "Photo unavailable" : "Photo on request"}</small></span>}
        <HoverPhotos sources={sources} sizes={sizes} state={hover} />
      </PhotoFrame>
      <div className="store-product__copy">
        <h3>{product.name.trim()}</h3>
        <div className="store-product__price"><span><span className="sr-only">Price </span>{formatPrice(shownPrice(product))}</span>{discount && <><del className={styles.was}><span className="sr-only">Was </span>{formatPrice(discount.originalPrice)}</del><span className={styles.off}>{discount.percent}% off</span></>}{product.usualPrice && <small className={styles.offer}>{offerLine(product.price, product.usualPrice, product.originalPrice)}</small>}{delivery > 0 && <small className={styles.incl}>incl. {formatPrice(delivery)} delivery</small>}</div>
        {product.inStock === false && <p className="store-product__availability">Currently out of stock</p>}
      </div>
    </Link>
    {image.src ? <AddToCartButton productId={product.id} productName={product.name} quantity={getMinimumPieceQuantity(product)} unavailable={product.inStock === false} compact /> : <Link prefetch={false} href={`${getProductPath(product)}#product-order-title`} className="store-product__photo-request">Request a photo</Link>}
  </article>;
}
