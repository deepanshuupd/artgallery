"use client";
import { useSyncExternalStore } from "react";
import { parivaarPrice, validParivaarHandle, type ParivaarState } from "./parivaar-offer";

export { parivaarPrice, parivaarSaving, parivaarOffer } from "./parivaar-offer";
export type { ParivaarState } from "./parivaar-offer";

/**
 * Follower ("Parivaar") price state. Instagram doesn't let a website confirm a
 * follow, so this is an honest, on-device unlock: Sneha matches the handle on WhatsApp.
 */
export const parivaarStorageKey = "kumaonrang-parivaar-v1";
const locked: ParivaarState = { instagram: false, handle: "" };
let state: ParivaarState = locked;
let loaded = false;
let listening = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = JSON.parse(window.localStorage.getItem(parivaarStorageKey) || "null");
    if (raw && typeof raw === "object") state = {
      instagram: raw.instagram === true,
      handle: typeof raw.handle === "string" && validParivaarHandle(raw.handle) ? raw.handle : "",
    };
  } catch { /* Private browsing: the offer still works for this visit. */ }
  if (listening) return;
  listening = true;
  window.addEventListener("storage", event => { if (event.key === parivaarStorageKey) { loaded = false; load(); emit(); } });
}
const emit = () => listeners.forEach(listener => listener());

export function updateParivaar(next: Partial<ParivaarState>) {
  load();
  state = { ...state, ...next };
  try { window.localStorage.setItem(parivaarStorageKey, JSON.stringify(state)); } catch { /* In-memory unlock still works. */ }
  emit();
}
function subscribe(listener: () => void) { load(); listeners.add(listener); return () => { listeners.delete(listener); }; }
const getSnapshot = () => { load(); return state; };
const getServerSnapshot = () => locked;

export function useParivaar() {
  const current = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return { ...current, // The price applies only once Sneha has a username to check the follow against.
  unlocked: current.instagram && current.handle.length > 0, price: parivaarPrice };
}

/** Any page can open the unlock sheet without prop drilling. */
export const parivaarOpenEvent = "kumaonrang:parivaar-open";
export function openParivaar() { window.dispatchEvent(new Event(parivaarOpenEvent)); }
