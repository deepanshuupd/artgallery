"use client";
import { useEffect, useState } from "react";
import type { CartProduct } from "@/lib/cart-quote";
import type { CartLine } from "@/lib/cart-state";

type Details = { products: Map<string, CartProduct>; suggestions: CartProduct[]; loadedFor: string; failed: boolean };

/** Live details for the cart's pieces and what goes with them. Loads only while `active`. */
export function useCartDetails(items: CartLine[], active: boolean) {
  const [details, setDetails] = useState<Details>({ products: new Map(), suggestions: [], loadedFor: "", failed: false });
  const [attempt, setAttempt] = useState(0);
  // The same pieces in any order are the same request; a changed quantity needs no reload.
  const ids = items.map(line => line.productId).sort().join(",");
  useEffect(() => {
    if (!active || !ids) return;
    const stop = new AbortController();
    fetch(`/api/cart/details?ids=${encodeURIComponent(ids)}`, { signal: stop.signal })
      .then(response => response.ok ? response.json() as Promise<{ products: CartProduct[]; suggestions: CartProduct[] }> : Promise.reject(new Error("details")))
      .then(result => setDetails(previous => ({
        products: new Map([...previous.products, ...result.products.map(product => [product.id, product] as const)]),
        suggestions: result.suggestions, loadedFor: ids, failed: false,
      })))
      .catch(() => { if (!stop.signal.aborted) setDetails(previous => ({ ...previous, failed: true })); });
    return () => stop.abort();
  }, [active, ids, attempt]);
  // A suggestion that was just added is already known, so its line appears at once.
  const known = new Map([...details.suggestions.map(product => [product.id, product] as const), ...details.products]);
  return {
    products: known,
    suggestions: details.suggestions.filter(product => !items.some(line => line.productId === product.id)),
    /** Every piece has been looked up, so one without details is no longer sold. */
    checked: details.loadedFor === ids,
    failed: details.failed,
    retry: () => { setDetails(previous => ({ ...previous, failed: false })); setAttempt(value => value + 1); },
  };
}
