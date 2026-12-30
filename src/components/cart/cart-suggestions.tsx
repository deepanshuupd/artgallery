"use client";
import Image from "next/image";
import Link from "next/link";
import { useId, useRef, useState } from "react";
import { PhotoFrame } from "@/components/layout/photo-frame";
import type { CartProduct } from "@/lib/cart-quote";
import { formatOrderAmount } from "@/lib/whatsapp";
import styles from "./cart-suggestions.module.css";

/** Small pieces that go with the cart. Each is one tap to add; the name opens its page. */
export function CartSuggestions({ products, onAdd, onLeave, title = "Goes well with your pieces" }: { products: CartProduct[]; onAdd: (product: CartProduct) => void; onLeave?: () => void; title?: string }) {
  const titleId = useId();
  const [added, setAdded] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  if (!products.length && !added) return null;
  return <section className={styles.section} aria-labelledby={titleId}>
    <h3 id={titleId} ref={heading} tabIndex={-1}>{title}</h3>
    <p className="sr-only" role="status">{added && `${added} added to your cart.`}</p>
    <ul>{products.map(product => <li key={product.id}>
      <Link prefetch={false} href={product.path} onClick={onLeave} tabIndex={-1} aria-hidden="true"><PhotoFrame className={styles.photo}><Image src={product.image} alt="" fill sizes="132px" /></PhotoFrame></Link>
      <Link prefetch={false} href={product.path} onClick={onLeave} className={styles.name}>{product.name}</Link>
      <p>{formatOrderAmount(product.price)}</p>
      <button type="button" aria-label={`Add ${product.name} to cart`} onClick={() => { onAdd(product); setAdded(product.name); /* The button leaves with its piece, so focus needs a new home. */ heading.current?.focus({ preventScroll: true }); }}>+ Add</button>
    </li>)}</ul>
  </section>;
}
