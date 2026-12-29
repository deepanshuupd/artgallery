"use client";
import { useSyncExternalStore } from "react";

/** The last order this device placed, so the shopper can find it again. No name, phone or address. */
export type PendingOrder = { id: string; label: string; total: number; at: number; /** Payment details were sent; Sneha is on it. */ sent: boolean };
const storageKey = "kumaonrang-pending-order-v1";
const day = 24 * 60 * 60 * 1000;

export function readPendingOrder(raw: string | null, now = Date.now()): PendingOrder | null {
  try {
    const value = JSON.parse(raw || "null");
    if (!value || !/^[0-9a-f-]{36}$/i.test(value.id) || !/^KR-\d+$/.test(value.label) || !(value.total > 0) || !(now - value.at < (value.sent ? 45 : 7) * day)) return null;
    return { id: value.id, label: value.label, total: value.total, at: value.at, sent: Boolean(value.sent) };
  } catch { return null; }
}

const changed = "kumaonrang:pending-order";
let cachedRaw: string | null = null, cached: PendingOrder | null = null;
function snapshot() {
  let raw: string | null = null;
  try { raw = window.localStorage.getItem(storageKey); } catch { /* Private browsing. */ }
  if (raw !== cachedRaw) { cachedRaw = raw; cached = readPendingOrder(raw); }
  return cached;
}
function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(changed, listener);
  return () => { window.removeEventListener("storage", listener); window.removeEventListener(changed, listener); };
}
export const usePendingOrder = () => useSyncExternalStore(subscribe, snapshot, () => null);

export function savePendingOrder(order: Omit<PendingOrder, "at" | "sent"> & { sent?: boolean }) {
  const known = snapshot();
  if (known?.id === order.id && known.sent === Boolean(order.sent)) return;
  try { window.localStorage.setItem(storageKey, JSON.stringify({ ...order, at: known?.id === order.id ? known.at : Date.now() })); } catch { return; }
  window.dispatchEvent(new Event(changed));
}
export function clearPendingOrder(id: string) {
  if (snapshot()?.id !== id) return;
  try { window.localStorage.removeItem(storageKey); } catch { return; }
  window.dispatchEvent(new Event(changed));
}
