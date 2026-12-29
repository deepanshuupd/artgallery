"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { getProductImage, getProductImageUrls } from "@/lib/product-image";
import { formatPrice } from "@/lib/pricing";
import { includedDelivery, shownDiscount, shownPrice } from "@/lib/keychain-delivery";
import type { Product } from "@/types/product";
import { CameraIcon, WhatsAppIcon } from "@/components/icons";
import { WhatsAppOrderSheet } from "./whatsapp-order-sheet";
import { QuantityControl } from "./quantity-control";
import { useProductDialog } from "./use-product-dialog";
import { ProductStory } from "./product-story";
import order from "./order-sheet.module.css";
import styles from "./product-detail.module.css";
import { shopOrdering } from "@/data/shop-ordering";
import { getMinimumPieceQuantity, getProductHighlights } from "@/lib/product-highlights";
import { InspectableProductPhoto } from "./inspectable-product-photo";
import { AddToCartButton, BuyNowButton } from "@/components/cart/cart-controls";
import { deliveryFor, needsWording, orderTotals } from "@/lib/checkout";
import { checkoutEnabled, shopDelivery } from "@/data/shop-ordering";
import { commerceEvent } from "@/lib/commerce-events";
import { orderUnit } from "@/lib/whatsapp";
import { ParivaarDetailPrice } from "@/components/parivaar/parivaar-price";
import { parivaarPrice, useParivaar } from "@/lib/parivaar";

export function ProductDetailView({ product, sizeDrawing, children }: { product: Product; /** Rendered on the server; absent when the listing gives no one clear size. */ sizeDrawing?: ReactNode; children?: ReactNode }) {
  const images = getProductImageUrls(product).map(src => getProductImage(product, src));
  const needsPhoto = images.length === 0;
  const discount = shownDiscount(product);
  const highlights = getProductHighlights(product);
  const minimumQuantity = getMinimumPieceQuantity(product);
  const unit = orderUnit(product.name, product.category);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(minimumQuantity);
  const parivaar = useParivaar();
  const total = product.price * quantity;
  const keychainCharge = includedDelivery(product);
  // Known delivery for this quantity; undefined while Sneha still has to quote it.
  const delivery = checkoutEnabled ? deliveryFor(total, keychainCharge > 0) : keychainCharge || undefined;
  // With checkout on, the shopper sees the exact amount they will pay before tapping Buy now.
  const sums = checkoutEnabled && !needsPhoto ? orderTotals(total, keychainCharge > 0, parivaar.unlocked) : undefined;
  const deliverySummary = sums
    ? `${quantity > 1 ? `${quantity} × ` : ""}${formatPrice(product.price)}${sums.discount ? ` − ${formatPrice(sums.discount)} Parivaar` : ""}${sums.delivery ? ` + ${formatPrice(sums.delivery)} delivery` : ", free delivery"} = `
    : keychainCharge && delivery
    ? `${quantity > 1 ? `${quantity} × ` : ""}${formatPrice(product.price)} + ${formatPrice(delivery)} delivery = ${formatPrice(total + delivery)}. Delivery is charged once per order, not per keychain.`
    : delivery === undefined ? "Delivery is extra, confirmed before you order."
    : delivery ? `Delivery ${formatPrice(shopDelivery.charge)} · free on orders from ${formatPrice(shopDelivery.freeFrom)}` : "Free delivery on this order";
  const barDelivery = sums ? (sums.delivery ? "delivery included" : "free delivery") : delivery === undefined ? "delivery extra" : !delivery ? "free delivery" : keychainCharge ? `incl. ${formatPrice(delivery)} delivery` : `+ ${formatPrice(shopDelivery.charge)} delivery`;
  const barPrice = sums ? sums.total : needsPhoto ? shownPrice(product) : (parivaar.unlocked ? parivaarPrice(total) : total) + (keychainCharge ? delivery ?? 0 : 0);
  const [orderOpen, setOrderOpen] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [inlineActionsVisible, setInlineActionsVisible] = useState(false);
  const carouselRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const zoomRef = useProductDialog(zoomOpen);
  const galleryId = useId();
  const zoomTitleId = useId();
  const name = product.name.trim();
  const description = product.description.trim();
  const introduction = description.match(/^[\s\S]*?[.!?](?=\s|$)|^[^\n]+/)?.[0] ?? description;
  const selectedImage = images[activeImageIndex];
  const actionLabel = needsPhoto ? "Request a photo" : product.inStock === false ? "Ask about availability" : checkoutEnabled ? "Ask on WhatsApp" : "Order via WhatsApp";
  function openOrder() {
    setOrderOpen(true);
    commerceEvent("order_details_open", needsPhoto ? "photo_request" : "product", product.id);
  }

  useEffect(() => {
    const actions = actionsRef.current;
    if (!actions || typeof IntersectionObserver === "undefined") return;
    // Keep buying available from the gallery onward. Hide the duplicate bar only
    // when the inline actions are actually usable above the phone's bottom bar.
    const observer = new IntersectionObserver(([entry]) => {
      setInlineActionsVisible(entry.isIntersecting && entry.intersectionRatio >= .5);
    }, { threshold: [0, .5], rootMargin: "0px 0px -88px 0px" });
    observer.observe(actions);
    return () => observer.disconnect();
  }, []);

  function scrollToImage(index: number) {
    const carousel = carouselRef.current;
    if (!carousel) return;
    carousel.scrollTo({ left: index * carousel.clientWidth, behavior: zoomOpen || window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  function imageFailed(src: string) { setFailedImages(current => current.includes(src) ? current : [...current, src]); }

  return <main className={styles.page}>
    <div className={styles.shell}>
      <div className={styles.layout}>
        <section className={styles.gallery} aria-label="Product photographs">
          <div className={styles.photoFrame} data-photo-state={needsPhoto ? "missing" : undefined}>
            <div ref={carouselRef} id={galleryId} className={`${styles.carousel} no-scrollbar`} onScroll={event => {
              const container = event.currentTarget;
              setActiveImageIndex(Math.min(images.length - 1, Math.max(0, Math.round(container.scrollLeft / container.clientWidth))));
            }}>
              {images.map((image, index) => <div key={image.src} className={styles.slide}>
                {failedImages.includes(image.src) ? <p className={styles.imageFallback}>{name}<span>Image unavailable</span></p> : <InspectableProductPhoto alt={image.alt} imageClassName={styles.image} priority={index === 0} sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1023px) 55vw, 650px" src={image.src} label={`Inspect photo ${index + 1} of ${name}`} onError={() => imageFailed(image.src)} />}
              </div>)}
              {needsPhoto && <div className={styles.photoRequestNote}><CameraIcon className="h-8 w-8" /><p>See the piece.<br />Then make it yours.</p><span>A photograph of this design isn’t listed yet. Ask Sneha for a current photo and dimensions before choosing.</span></div>}
            </div>
            {selectedImage && !failedImages.includes(selectedImage.src) && <button type="button" className={styles.enlarge} aria-haspopup="dialog" onClick={() => setZoomOpen(true)}>Enlarge photo</button>}
          </div>
          {images.length > 1 && <div className={styles.galleryNav}>
            <div className={styles.thumbnails} aria-label="Choose a product photograph">{images.map((image, index) => <button key={image.src} type="button" onClick={() => scrollToImage(index)} className={styles.thumbnail} aria-label={`View photo ${index + 1} of ${name}`} aria-current={activeImageIndex === index ? "true" : undefined} aria-controls={galleryId}>
              {failedImages.includes(image.src) ? index + 1 : <Image alt={image.alt} aria-hidden="true" fill sizes="56px" src={image.cardSrc} className={styles.image} />}
            </button>)}</div>
            <span className={styles.counter} aria-live="polite" aria-atomic="true">{activeImageIndex + 1} / {images.length}</span>
          </div>}
          {selectedImage?.caption && <p className={styles.caption}>{selectedImage.caption}</p>}
        </section>

        <div className={styles.summary}>
          <header className={styles.identity}>
            <p className={styles.eyebrow}>{product.category}<span aria-hidden="true"> / </span>KumaonRang</p>
            <h1 id="product-title" className={styles.title}>{name}</h1>
            <div className={styles.priceLine}>
              <p className={styles.price}><span className="sr-only">Price </span>{formatPrice(shownPrice(product))}</p>
              {discount && <><del className={styles.originalPrice}><span className="sr-only">Original price </span>{formatPrice(discount.originalPrice)}</del><span className={styles.saving}>Save {discount.percent}%</span></>}
              {keychainCharge > 0 && <span className={styles.includesDelivery}>Includes {formatPrice(keychainCharge)} delivery</span>}
            </div>
            {!needsPhoto && <ParivaarDetailPrice price={product.price} quantity={quantity} delivery={keychainCharge ? delivery : 0} />}
          </header>
          <section className={styles.purchase} aria-labelledby="product-order-title">
            {introduction && <p className={styles.introduction}>{introduction}</p>}
            {highlights.length > 0 && <div className={styles.highlights}>
              <h2>At a glance</h2>
              <dl>{highlights.map(fact => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}</dl>
              <p className={styles.highlightLinks}><a href="#product-information">Read all product details ↓</a>{sizeDrawing && <a href="#size-to-scale">See the size to scale ↓</a>}</p>
            </div>}
            <div className={styles.purchaseBox}>
              <h2 id="product-order-title" className={styles.purchaseHeading}>{needsPhoto ? "A closer look, first" : "Order details"}</h2>
              {typeof product.inStock === "boolean" && <p className={styles.availability} data-stock-state={product.inStock ? "in-stock" : "out-of-stock"}><span aria-hidden="true" />{product.inStock ? (!checkoutEnabled ? "In stock · Confirm availability for your quantity" : needsWording(product) ? "Made for you, with your names or wording" : "In stock · Dispatch takes 2–3 days") : "Currently out of stock · Ask Sneha about availability"}</p>}
              {!needsPhoto && <QuantityControl value={quantity} onChange={setQuantity} minimum={minimumQuantity} label={`Quantity (${unit.many})`} />}
              <p className={styles.deliverySummary}>{deliverySummary}{sums && <><strong>{formatPrice(sums.total)} in all.</strong>{sums.delivery > 0 && !keychainCharge && ` Delivery is free from ${formatPrice(shopDelivery.freeFrom)}.`}</>}</p>
              <div ref={actionsRef} className={styles.buyingActions}>
                {!needsPhoto && (product.inStock === false || !checkoutEnabled ? <AddToCartButton productId={product.id} productName={product.name} quantity={quantity} unavailable={product.inStock === false} /> : <div className={styles.buyPair}><BuyNowButton productId={product.id} quantity={quantity} /><AddToCartButton productId={product.id} productName={product.name} quantity={quantity} /></div>)}
                {(!sums || product.inStock === false) && <button type="button" className={`${order.primary} ${styles.directOrder}`} aria-haspopup="dialog" onClick={openOrder}><WhatsAppIcon className="h-5 w-5" />{actionLabel}</button>}
              </div>
              {sums && product.inStock !== false ? <>
                <p className={styles.payNote}><strong>Pay by UPI</strong> on the next step with GPay, PhonePe, Paytm or any UPI app. No card or account needed.</p>
                <p className={styles.askFirst}><button type="button" aria-haspopup="dialog" onClick={openOrder}><WhatsAppIcon className="h-4 w-4" />Question first? Ask Sneha</button><Link prefetch={false} href="/how-to-order">How ordering works</Link></p>
              </> : <>
              <p className={styles.orderHelp}>{needsPhoto ? "Ask to see this exact design and what’s included. There’s no need to decide on an order yet." : checkoutEnabled ? "Check out here and pay by UPI, or ask Sneha on WhatsApp first." : "Sneha confirms availability, the final total and timing on WhatsApp."} <Link prefetch={false} href="/how-to-order">How ordering works</Link></p>
              {!needsPhoto && (checkoutEnabled
                ? <p className={styles.payNote}><strong>Pay by UPI</strong> at checkout with GPay, PhonePe, Paytm or any UPI app. No card or account needed.</p>
                : <p className={styles.payNote}><strong>Pay by UPI</strong> GPay, PhonePe, Paytm or any UPI app, once Sneha confirms your total. <Link prefetch={false} href="/pay">See the UPI QR</Link></p>)}
              </>}
              <details className={styles.fulfilmentDetails}>
                <summary>Delivery &amp; order support<span aria-hidden="true">+</span></summary>
                <div className={styles.fulfilment}>
                  <p><strong>Dispatch</strong> {product.inStock === false ? "Preparation and availability are confirmed with Sneha." : shopOrdering.dispatch} Custom or larger quantities may need more time.</p>
                  <p><strong>Delivery charge</strong> {keychainCharge ? `${formatPrice(keychainCharge)} for keychains, charged once per order and included in the price shown. If you add other pieces, their delivery is confirmed separately.` : checkoutEnabled ? shopOrdering.shipping : "Quoted for your parcel’s weight, dimensions and delivery details."} <Link prefetch={false} href="/shipping-policy">Delivery & dispatch details</Link></p>
                  <p><strong>Payment</strong> {shopOrdering.payment}{!checkoutEnabled && <> <Link prefetch={false} href="/pay">UPI payment page</Link></>}</p>
                  <p><strong>Order support</strong> Report arrival damage within 7 days. Change-of-mind returns aren’t accepted. <Link prefetch={false} href="/returns-policy">Returns & damage support</Link></p>
                </div>
              </details>
            </div>
            <p className={styles.bulkLink}>Gifting for a group? <Link prefetch={false} href="/bulk-orders">Plan wedding & bulk gifts</Link></p>
            <nav className={styles.contactLink} aria-label="About the shop and customer experiences"><Link prefetch={false} href="/about">Meet Sneha</Link><span aria-hidden="true"> · </span><Link prefetch={false} href="/customer-stories">Customer stories</Link></nav>
          </section>
        </div>
      </div>

      {(description || product.details.length > 0 || sizeDrawing) && <section id="product-information" className={styles.information} aria-label="Product information">
        {description && <div><h2>About this piece</h2><p className={styles.copy}>{description}</p></div>}
        {(product.details.length > 0 || sizeDrawing) && <div><h2>Product details</h2>{product.details.length > 0 && <ul className={styles.detailsList}>{product.details.map((detail, index) => <li key={`${detail}-${index}`}><span aria-hidden="true">◇</span>{detail}</li>)}</ul>}{sizeDrawing}</div>}
      </section>}
      <ProductStory story={product.story} />
      {children}
    </div>
    <aside className={styles.mobileBar} aria-label="Quick purchase" hidden={inlineActionsVisible || orderOpen || zoomOpen}>
      <div><strong>{formatPrice(barPrice)}</strong><span>{needsPhoto ? (keychainCharge ? `Listed price · incl. ${formatPrice(keychainCharge)} delivery` : checkoutEnabled ? "Listed price" : "Listed price · delivery extra") : `${quantity} ${quantity === 1 ? unit.one : unit.many}${parivaar.unlocked ? " · Parivaar price" : ""} · ${barDelivery}`}</span></div>
      {needsPhoto || product.inStock === false ? <button type="button" className={order.primary} aria-haspopup="dialog" onClick={openOrder}>{needsPhoto ? "Request a photo" : "Ask Sneha"}</button> : checkoutEnabled ? <BuyNowButton productId={product.id} quantity={quantity} /> : <AddToCartButton productId={product.id} productName={product.name} quantity={quantity} />}
    </aside>
    <WhatsAppOrderSheet product={product} open={orderOpen} onClose={() => setOrderOpen(false)} quantity={quantity} onQuantityChange={setQuantity} />
    <dialog ref={zoomRef} className={styles.zoom} aria-labelledby={zoomTitleId} onCancel={event => { event.preventDefault(); setZoomOpen(false); }}>
      <header><h2 id={zoomTitleId} tabIndex={-1} data-dialog-focus>{name}</h2><button type="button" aria-label="Close enlarged photo" onClick={() => setZoomOpen(false)}>×</button></header>
      <div className={styles.zoomImage}>{zoomOpen && selectedImage && (failedImages.includes(selectedImage.src) ? <p className={styles.imageFallback}>{name}<span>Image unavailable</span></p> : <InspectableProductPhoto key={selectedImage.src} src={selectedImage.src} alt={selectedImage.alt} sizes="100vw" imageClassName={styles.image} label={`Inspect enlarged photo ${activeImageIndex + 1} of ${name}`} onError={() => imageFailed(selectedImage.src)} />)}</div>
      <footer><button type="button" disabled={activeImageIndex <= 0} aria-label="Previous enlarged photo" onClick={() => { setActiveImageIndex(i => i - 1); scrollToImage(activeImageIndex - 1); }}>Previous</button><p>{selectedImage?.caption || `Photo ${activeImageIndex + 1} of ${images.length}`}</p><button type="button" disabled={activeImageIndex >= images.length - 1} aria-label="Next enlarged photo" onClick={() => { setActiveImageIndex(i => i + 1); scrollToImage(activeImageIndex + 1); }}>Next</button></footer>
    </dialog>
  </main>;
}
