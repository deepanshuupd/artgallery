import type { Product } from "@/types/product";
import { deliveryFor, parcelTotal } from "./delivery";
import { cleanParivaarHandle, parivaarSaving, validParivaarHandle } from "./parivaar-offer";
import { CartValidationError, inputText, parseCartItems, parseOccasionDate, priceCartLines } from "./cart-quote";
import type { CartLine } from "./cart-state";

export const indianStates = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir",
  "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal",
] as const;

export type CheckoutCustomer = { name: string; phone: string; email: string; address: string; city: string; state: string; pincode: string; occasionDate: string; notes: string };
export type CheckoutRequest = { items: CartLine[]; customer: CheckoutCustomer; /** Instagram username when the follower price is claimed, else empty. */ instagram: string; /** One per checkout attempt, so a retry returns the same order. */ requestKey: string };
export type OrderItem = { productId: string; name: string; path: string; price: number; quantity: number; request: string };
export type CheckoutTotals = { items: OrderItem[]; subtotal: number; discount: number; delivery: number; total: number };

/** What the shopper pays, worked out the same way on the product page, cart, checkout and server. */
export function orderTotals(subtotal: number, parcelGrams: number, follower = false) {
  const discount = follower ? parivaarSaving(subtotal) : 0;
  const delivery = deliveryFor(subtotal, parcelGrams);
  return { subtotal, discount, delivery, total: Math.round((subtotal - discount + delivery) * 100) / 100 };
}

/** Pieces made with the shopper's own names, wording or photo, so checkout asks for them. */
export const needsWording = (product: Pick<Product, "name">) => /customi[sz]|personali[sz]|name\s?plate/i.test(product.name);

/** Indian mobile numbers, accepting +91, 0 and spaces as people type them. */
export function normalisePhone(value: string) {
  const digits = value.replace(/[\s-]/g, "").replace(/^(\+91|91|0)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : "";
}

/** A UPI reference (UTR, RRN): always 12 digits, whichever app it was paid from. */
export function normaliseUpiReference(value: unknown) {
  const text = typeof value === "string" ? value.replace(/\s/g, "") : "";
  return /^\d{12}$/.test(text) && !/^(\d)\1{11}$/.test(text) ? text : "";
}

const required = (value: unknown, maximum: number, minimum: number, message: string) => {
  const text = inputText(value, maximum).replace(/\s+/g, " ");
  if (text.length < minimum) throw new CartValidationError(message);
  return text;
};

export function parseCheckoutRequest(raw: unknown): CheckoutRequest {
  if (!raw || typeof raw !== "object") throw new CartValidationError("The checkout request is invalid.");
  const body = raw as Record<string, unknown>;
  const items = parseCartItems(body.items);
  const details = (body.customer && typeof body.customer === "object" ? body.customer : {}) as Record<string, unknown>;
  const name = required(details.name, 80, 2, "Enter the name for delivery.");
  const phone = normalisePhone(inputText(details.phone, 20));
  if (!phone) throw new CartValidationError("Enter a 10-digit Indian mobile number.");
  const email = inputText(details.email, 120);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new CartValidationError("Check the email address, or leave it empty.");
  const address = required(details.address, 300, 8, "Enter the full delivery address: house, street and area.");
  const city = required(details.city, 60, 2, "Enter the city or town.");
  const state = inputText(details.state, 60);
  if (!(indianStates as readonly string[]).includes(state)) throw new CartValidationError("Choose the state for delivery.");
  const pincode = inputText(details.pincode, 6);
  if (!/^[1-9]\d{5}$/.test(pincode)) throw new CartValidationError("Enter the 6-digit PIN code.");
  const instagram = inputText(body.instagram, 31);
  if (instagram && !validParivaarHandle(instagram)) throw new CartValidationError("Check your Instagram username, or remove the follower price.");
  const requestKey = inputText(body.requestKey, 36);
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(requestKey)) throw new CartValidationError("Please refresh this page and try again.");
  return { items, requestKey, instagram: cleanParivaarHandle(instagram), customer: { name, phone, email, address, city, state, pincode, occasionDate: parseOccasionDate(details.occasionDate), notes: inputText(details.notes, 600) } };
}

/** What someone has filled in so far. Only the name and mobile number have to be there. */
export type CheckoutLead = { key: string; items: CartLine[]; instagram: string; customer: Pick<CheckoutCustomer, "name" | "phone" | "email" | "address" | "city" | "state" | "pincode"> };
export const validCheckoutKey = (value: unknown): value is string => typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

export function parseCheckoutLead(raw: unknown): CheckoutLead {
  if (!raw || typeof raw !== "object") throw new CartValidationError("The checkout details are invalid.");
  const body = raw as Record<string, unknown>;
  if (!validCheckoutKey(body.key)) throw new CartValidationError("The checkout details are invalid.");
  const details = (body.customer && typeof body.customer === "object" ? body.customer : {}) as Record<string, unknown>;
  const name = required(details.name, 80, 2, "Enter the name for delivery.");
  const phone = normalisePhone(inputText(details.phone, 20));
  if (!phone) throw new CartValidationError("Enter a 10-digit Indian mobile number.");
  // The rest is half-typed by nature, so anything incomplete is left out rather than refused.
  const kept = (value: unknown, maximum: number, valid: (text: string) => boolean = () => true) => {
    const text = inputText(value, maximum).replace(/\s+/g, " ");
    return valid(text) ? text : "";
  };
  return { key: body.key, items: parseCartItems(body.items), instagram: cleanParivaarHandle(kept(body.instagram, 31, validParivaarHandle)), customer: {
    name, phone, email: kept(details.email, 120, text => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text)), address: kept(details.address, 300), city: kept(details.city, 60),
    state: kept(details.state, 60, text => (indianStates as readonly string[]).includes(text)), pincode: kept(details.pincode, 6, text => /^[1-9]\d{5}$/.test(text)),
  } };
}

/** The order as charged: live catalogue prices, minimums and stock, plus delivery. */
export function priceCheckout(items: CartLine[], products: Product[], follower = false): CheckoutTotals {
  const { lines, subtotalPaise } = priceCartLines(items, products);
  const unavailable = lines.find(line => line.inStock === false);
  if (unavailable) throw new CartValidationError(`${unavailable.name} is out of stock. Remove it, or ask Sneha on WhatsApp about availability.`);
  return {
    items: lines.map(line => ({ productId: line.id, name: line.name, path: line.path, price: line.price, quantity: line.quantity, request: line.request })),
    ...orderTotals(subtotalPaise / 100, parcelTotal(lines), follower),
  };
}

export const orderLabel = (number: number) => `KR-${number}`;
