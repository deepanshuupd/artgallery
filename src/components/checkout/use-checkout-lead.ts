"use client";
import { useEffect, useRef } from "react";
import type { CartLine } from "@/lib/cart-state";
import { normalisePhone, type CheckoutCustomer } from "@/lib/checkout";

const keyName = "kumaonrang-checkout-key-v1";
// The database updates one row per key. Kept for this tab, and dropped once the order is placed.
let memoryKey = "";
function checkoutKey() {
  try {
    memoryKey = window.sessionStorage.getItem(keyName) || memoryKey || crypto.randomUUID();
    window.sessionStorage.setItem(keyName, memoryKey);
  } catch { memoryKey ||= crypto.randomUUID(); }
  return memoryKey;
}

/**
 * Saves a checkout as it is filled in, once there is a name and a mobile number, so Sneha can help
 * someone who stops half way. The page says so beside the number. Saving never blocks the order.
 */
export function useCheckoutLead(items: CartLine[], customer: CheckoutCustomer, instagram: string, website: string, ready: boolean) {
  const sending = useRef<Promise<unknown>>(Promise.resolve());
  const saved = useRef("");
  const finished = useRef(false);
  const pending = useRef<() => void>(() => {});
  const { name, phone, email, address, city, state, pincode } = customer;
  const complete = ready && name.trim().length >= 2 && Boolean(normalisePhone(phone));
  const details = complete ? JSON.stringify({ items, instagram, website, customer: { name, phone, email, address, city, state, pincode } }) : "";

  useEffect(() => {
    if (!details) { pending.current = () => {}; return; }
    const save = () => {
      if (finished.current || saved.current === details) return;
      saved.current = details;
      const body = JSON.stringify({ key: checkoutKey(), ...JSON.parse(details) });
      // One at a time, so an older copy never lands after a newer one. `keepalive` finishes it after the page closes.
      const send = () => fetch("/api/checkout/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: body.length < 60000 }).catch(() => {});
      sending.current = sending.current.then(send);
    };
    pending.current = save;
    const timer = window.setTimeout(save, 1500);
    return () => window.clearTimeout(timer);
  }, [details]);

  // Leaving the page or switching to another app saves what is there now.
  useEffect(() => {
    const leave = () => { if (document.visibilityState === "hidden") pending.current(); };
    document.addEventListener("visibilitychange", leave);
    return () => { document.removeEventListener("visibilitychange", leave); pending.current(); };
  }, []);

  return {
    /** Stops saving and waits (briefly) for one on its way, so it can't arrive after the order. */
    async settle() {
      finished.current = true;
      await Promise.race([sending.current, new Promise(resolve => setTimeout(resolve, 2000))]);
      return checkoutKey();
    },
    resume() { finished.current = false; },
    done() { memoryKey = ""; try { window.sessionStorage.removeItem(keyName); } catch { /* Private browsing. */ } },
  };
}
