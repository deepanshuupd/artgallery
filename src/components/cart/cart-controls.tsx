"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useCart, useCartActions } from "./cart-provider";
import styles from "./cart-controls.module.css";
import { commerceEvent } from "@/lib/commerce-events";
import { openCartDrawer } from "@/lib/cart-drawer";
import { showRouteSkeleton } from "@/components/layout/route-skeleton";

export function CartIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M5 7h14l1 14H4L5 7Z" strokeLinejoin="round"/><path d="M8 8V6a4 4 0 0 1 8 0v2" strokeLinecap="round"/></svg>;
}
export function CartLink({ onClick }: { onClick?: () => void }) {
  const { items } = useCart();
  const count = items.reduce((sum,line) => sum+line.quantity,0);
  const onCartPage = usePathname() === "/cart";
  // Opens the drawer over the page. As a link, it still opens the full cart in a new tab or without scripts.
  return <Link href="/cart" prefetch={false} data-no-skeleton className={styles.cartLink} aria-haspopup={onCartPage ? undefined : "dialog"} onClick={event => {
    onClick?.();
    if (onCartPage || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openCartDrawer();
  }} aria-label={count ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart, empty"}>
    <CartIcon /><span>Cart</span>{count>0 && <span className={styles.badge} aria-hidden="true">{count>99 ? "99+" : count}</span>}
  </Link>;
}
/** Adds the piece and slides the cart in from the right. */
export function AddToCartButton({ productId, productName, quantity = 1, unavailable = false, compact = false, iconOnly = false }: { productId: string; productName?: string; quantity?: number; unavailable?: boolean; compact?: boolean; /** For the phone's bottom bar, beside "Buy now". */ iconOnly?: boolean }) {
  const { add } = useCartActions();
  const [error, setError] = useState("");
  return <div className={`${styles.addControl} ${compact ? styles.compact : ""} ${iconOnly ? styles.iconOnly : ""}`}>
    <button type="button" className={styles.addButton} disabled={unavailable} aria-label={productName ? unavailable ? `${productName}: out of stock` : `Add ${productName} to cart` : undefined} onClick={() => {
      try { add(productId,quantity); setError(""); commerceEvent("cart_add", "cart", productId); openCartDrawer(productName?.trim()); }
      catch (cause) { setError(cause instanceof Error ? cause.message : "Could not add this item."); }
    }}><CartIcon />{!iconOnly && (unavailable ? "Out of stock" : "Add to cart")}</button>
    {error && <p className={styles.addStatus} role="alert">{error}</p>}
  </div>;
}

/** Puts this piece in the cart (keeping anything already there) and goes straight to checkout. */
export function BuyNowButton({ productId, quantity = 1 }: { productId: string; quantity?: number }) {
  const cart = useCart();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return <div className={styles.addControl}>
    <button type="button" className={styles.buyButton} disabled={busy} onClick={() => {
      try {
        const existing = cart.items.find(line => line.productId === productId);
        if (existing) { if (existing.quantity < quantity) cart.quantity(productId,quantity); }
        else cart.add(productId,quantity);
        setBusy(true);
        showRouteSkeleton("/checkout");
        router.push("/checkout");
      } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not start checkout."); }
    }}>{busy ? "Opening checkout…" : "Buy now"}</button>
    {error && <p className={styles.addStatus} role="alert">{error}</p>}
  </div>;
}
