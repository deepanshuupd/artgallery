"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CloseIcon } from "@/components/icons";
import { PhotoFrame } from "@/components/layout/photo-frame";
import { Bone, CartLineSkeleton } from "@/components/layout/skeleton";
import { QuantityControl } from "@/components/products/quantity-control";
import { useProductDialog } from "@/components/products/use-product-dialog";
import { checkoutEnabled } from "@/data/shop-ordering";
import { cartDrawerEvent } from "@/lib/cart-drawer";
import { orderTotals } from "@/lib/checkout";
import { parcelTotal } from "@/lib/delivery";
import { freeDeliveryAbove, offerSaving } from "@/lib/shop-offer";
import { formatOrderAmount } from "@/lib/whatsapp";
import { useCart } from "./cart-provider";
import { CartIcon } from "./cart-controls";
import { OfferSaving } from "@/components/offer/offer-deal";
import { CartSuggestions } from "./cart-suggestions";
import { useCartDetails } from "./use-cart-details";
import styles from "./cart-drawer.module.css";

/** Slides in from the right after "Add to cart", so nobody has to leave the piece they are looking at. */
export function CartDrawer() {
  const pathname = usePathname();
  const [opened, setOpened] = useState<{ path: string; added: string } | null>(null);
  // Following any link closes it: it belongs to the page it was opened on.
  const open = opened?.path === pathname;
  const close = () => setOpened(null);
  const dialog = useProductDialog(open);
  const path = useRef(pathname);
  useEffect(() => { path.current = pathname; }, [pathname]);
  useEffect(() => {
    const show = (event: Event) => setOpened({ path: path.current, added: (event as CustomEvent<string>).detail });
    window.addEventListener(cartDrawerEvent, show);
    return () => window.removeEventListener(cartDrawerEvent, show);
  }, []);

  return <dialog ref={dialog} className={styles.drawer} aria-labelledby="cart-drawer-title" onCancel={event => { event.preventDefault(); close(); }}
    onClick={event => { if (event.target === event.currentTarget) close(); }}>
    {open && <DrawerContent added={opened.added} onClose={close} />}
  </dialog>;
}

function DrawerContent({ added, onClose }: { added: string; onClose: () => void }) {
  const cart = useCart();
  const title = useRef<HTMLHeadingElement>(null);
  const { products, suggestions, checked, failed, retry } = useCartDetails(cart.items, true);
  const count = cart.items.reduce((sum, line) => sum + line.quantity, 0);
  const lines = cart.items.map(line => ({ line, product: products.get(line.productId) }));
  const known = lines.every(({ product }) => product);
  const subtotal = lines.reduce((sum, { line, product }) => sum + Math.round((product?.price ?? 0) * 100) * line.quantity, 0) / 100;
  const { delivery, total } = orderTotals(subtotal, parcelTotal(lines.map(({ line, product }) => ({ parcelGrams: product?.parcelGrams, quantity: line.quantity }))));
  const saving = offerSaving(lines.flatMap(({ line, product }) => product ? [{ ...product, quantity: line.quantity }] : []));
  const blocked = lines.some(({ line, product }) => product && (product.inStock === false || line.quantity < product.minimum));
  // The button stays put while details load; only a piece that can't be ordered takes it away.
  const canCheckout = !blocked && (known || !checked);

  // The button goes away with its piece, so focus moves to the title.
  const remove = (id: string) => { cart.remove(id); title.current?.focus({ preventScroll: true }); };

  return <div className={styles.panel}>
    <header className={styles.header}>
      <h2 id="cart-drawer-title" ref={title} tabIndex={-1} data-dialog-focus>Your cart{count > 0 && <span aria-label={`${count} ${count === 1 ? "item" : "items"}`}>{count}</span>}</h2>
      <button type="button" className={styles.close} aria-label="Close cart" onClick={onClose}><CloseIcon className="h-6 w-6" /></button>
    </header>
    <div className={styles.body}>
      <p className={styles.added} role="status">{added && cart.items.length > 0 && <><span aria-hidden="true">✓</span>{added} is in your cart.</>}</p>
      {!cart.items.length ? <div className={styles.empty}><CartIcon /><p>Your cart is empty.</p><Link prefetch={false} href="/collection" onClick={onClose}>See all pieces</Link></div> : <>
        {failed && !known && <p className={styles.problem} role="alert">Product details could not be loaded. Your cart is safe. <button type="button" onClick={retry}>Try again</button></p>}
        <ul className={styles.lines}>{lines.map(({ line, product }) => <li key={line.productId}>
          {product ? <article className={styles.line} aria-label={product.name}>
            <PhotoFrame className={styles.photo}>{product.image ? <Image src={product.image} alt="" fill sizes="80px" /> : <CartIcon />}</PhotoFrame>
            <div>
              <Link prefetch={false} href={product.path} onClick={onClose} className={styles.name}>{product.name}</Link>
              {product.inStock === false && <p className={styles.warning}>Out of stock. Remove it to check out.</p>}
              {line.quantity < product.minimum && <p className={styles.warning}>Minimum order: {product.minimum}</p>}
              <div className={styles.amounts}>
                <QuantityControl value={line.quantity} minimum={product.minimum} label={`Quantity of ${product.name}`} onChange={value => cart.quantity(line.productId, value)} />
                <strong>{formatOrderAmount(Math.round(product.price * 100) * line.quantity / 100)}</strong>
              </div>
              <button type="button" className={styles.remove} aria-label={`Remove ${product.name}`} onClick={() => remove(line.productId)}>Remove</button>
            </div>
          </article> : checked ? <p className={styles.problem}>A piece in your cart is no longer sold. <button type="button" onClick={() => cart.remove(line.productId)}>Remove it</button></p> : <CartLineSkeleton />}
        </li>)}</ul>
        <CartSuggestions products={suggestions} onLeave={onClose} onAdd={product => cart.add(product.id, 1)} />
      </>}
    </div>
    {cart.items.length > 0 && <footer className={styles.footer}>
      <dl>
        <div><dt>Delivery</dt><dd>{!known ? <Bone width={56} /> : delivery ? formatOrderAmount(delivery) : "Free"}</dd></div>
        <div className={styles.total}><dt>Total</dt><dd>{known ? formatOrderAmount(total) : <Bone width={84} height={24} />}</dd></div>
      </dl>
      {known && <OfferSaving saving={saving} />}
      {known && delivery > 0 && <p>Add pieces worth {formatOrderAmount(Math.floor(freeDeliveryAbove() - subtotal) + 1)} more for free delivery.</p>}
      {checkoutEnabled && canCheckout && <Link prefetch={false} href="/checkout" onClick={onClose} className={styles.checkout}>Checkout</Link>}
      <Link prefetch={false} href="/cart" onClick={onClose} className={checkoutEnabled && canCheckout ? styles.view : styles.checkout}>View cart</Link>
    </footer>}
  </div>;
}
