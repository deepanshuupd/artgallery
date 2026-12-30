import { brand } from "@/lib/brand";
import { shopUpi } from "@/data/shop-ordering";

// Payment goes straight to the shop's UPI ID: no gateway, so no fees.
export function getUpiPayee() {
  return /^[\w.-]{2,256}@[a-zA-Z][\w]{1,63}$/.test(shopUpi.id) ? { id: shopUpi.id, name: shopUpi.name } : undefined;
}

/** Accepts the confirmed total from a link Sneha shares, e.g. /pay?amount=1240. */
export function parseUpiAmount(value: string | string[] | undefined) {
  const text = Array.isArray(value) ? value[0] : value;
  if (!text || !/^\d{1,6}(\.\d{1,2})?$/.test(text)) return undefined;
  const amount = Number(text);
  return amount >= 1 && amount <= 100000 ? amount : undefined;
}

/** A UPI payment link; the note (e.g. an order number) shows in the payer's and payee's app. */
export function getUpiLink(payee: { id: string; name: string }, amount?: number, note = `${brand.name} order`) {
  const params = new URLSearchParams({ pa: payee.id, pn: payee.name, cu: "INR", tn: note });
  if (amount) params.set("am", amount.toFixed(2));
  // Some UPI apps only read the ID with a literal "@".
  return `upi://pay?${params.toString().replace(/\+/g, "%20").replace(/%40/g, "@")}`;
}

/** Phones only: a tablet or computer shows the QR, to be scanned by the phone that has the UPI app. */
export function upiPlatform(userAgent: string | null): "ios" | "android" | "other" {
  const agent = userAgent ?? "";
  return /iPhone|iPod/.test(agent) ? "ios" : /Android/.test(agent) && /Mobile/.test(agent) ? "android" : "other";
}

// These only open the app; they carry no payment. UPI apps must refuse payment links to a personal
// UPI ID (NPCI's UPI Consolidated Circular of 18 September 2026, clause 7.9), so the customer pastes the ID instead.
// The apps don't publish these addresses; they are the ones payment companies use, last compared on
// 30 December 2026. On Android, an address the app doesn't know opens its Play Store page, which has an Open button.
const upiApps = [
  { id: "gpay", name: "Google Pay", ios: "gpay", android: "tez", pack: "com.google.android.apps.nbu.paisa.user" },
  { id: "phonepe", name: "PhonePe", ios: "phonepe", android: "phonepe", pack: "com.phonepe.app" },
  { id: "paytm", name: "Paytm", ios: "paytmmp", android: "paytmmp", pack: "net.one97.paytm" },
  { id: "cred", name: "CRED", ios: "credpay", android: "credpay", pack: "com.dreamplug.androidapp" },
  { id: "whatsapp", name: "WhatsApp", ios: "whatsapp", android: "whatsapp", pack: "com.whatsapp" },
];

export type UpiApp = { id: string; name: string; /** Opens the app; absent where the browser would block it. */ href?: string };
/** The apps to choose from on this phone. Empty on a computer or tablet. */
export function getUpiApps(userAgent: string | null): UpiApp[] {
  const platform = upiPlatform(userAgent);
  if (platform === "other") return [];
  // The browsers inside Instagram and Facebook can replace the page with an error when a link opens an app.
  const inside = /Instagram|FBAN|FBAV|; wv\)/.test(userAgent ?? "");
  return [...upiApps.map(({ id, name, ios, android, pack }) => ({ id, name, ...(!inside && { href: platform === "ios" ? `${ios}://` : `intent://open#Intent;scheme=${android};package=${pack};end` }) })), { id: "other", name: "Other UPI app" }];
}
