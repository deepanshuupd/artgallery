import type { Product } from "@/types/product";
import { shopDelivery } from "@/data/shop-ordering";

/**
 * New Year offer asked for by the owner on 1 January 2027: 5% off every piece to the end of 3 January.
 * It switches itself off at `endsAt`. `place_order` in the database has the same percentage, end and
 * free-delivery figure (see the new_year_offer_orders migration; a test compares them), so change both together.
 */
export const shopOffer = {
  percent: 5,
  /** Midnight in India as 3 January ends. */
  endsAt: "2027-01-04T00:00:00+05:30",
  /** ₹1,999 less 5%, so a cart that had free delivery at full price still has it at the offer price. */
  freeDeliveryAbove: 1899,
} as const;

export const offerEnd = Date.parse(shopOffer.endsAt);
// Every date shoppers read comes from `endsAt`, as a day in India.
const indianDay = (time: number, format: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", ...format }).format(time);
const lastMoment = offerEnd - 1;
export const offerDates = {
  /** "3 January", "3 Jan" and "Sunday": the last day of the offer. */
  lastDay: indianDay(lastMoment, { day: "numeric", month: "long" }),
  lastDayShort: indianDay(lastMoment, { day: "numeric", month: "short" }),
  lastWeekday: indianDay(lastMoment, { weekday: "long" }),
  /** "4 January": the day the usual prices return. */
  pricesReturn: indianDay(offerEnd, { day: "numeric", month: "long" }),
};

/** The deadline in words, which change by themselves as the last day comes closer. */
export function offerDeadline(now?: number) {
  const isDay = (time: number, moment: number) => indianDay(time, { dateStyle: "short" }) === indianDay(moment, { dateStyle: "short" });
  if (now !== undefined && isDay(now, lastMoment)) return "Last day. Ends tonight at midnight.";
  if (now !== undefined && isDay(now, lastMoment - 86400000)) return `Ends tomorrow, ${offerDates.lastDay}.`;
  return `Ends ${offerDates.lastWeekday}, ${offerDates.lastDay}.`;
}

export const offerActive = (now = Date.now()) => now < offerEnd;

/** Whole rupees, rounded the way the database rounds them. */
export const offerPrice = (price: number) => Math.round(price * (100 - shopOffer.percent) / 100);

/** The piece at today's price. Its usual price becomes the crossed-out one, unless a higher one is already set. */
export function withOffer(product: Product, now = Date.now()): Product {
  if (!offerActive(now) || !(product.price > 0)) return product;
  return { ...product, price: offerPrice(product.price), usualPrice: product.price, originalPrice: Math.max(product.originalPrice ?? 0, product.price) };
}

/** Pieces worth more than this are delivered free. */
export const freeDeliveryAbove = (now = Date.now()) => offerActive(now) ? shopOffer.freeDeliveryAbove : shopDelivery.freeAbove;

/** Time left as two-digit parts, or null once the offer is over. */
export function offerTimeLeft(now: number) {
  const seconds = Math.ceil((offerEnd - now) / 1000);
  if (seconds <= 0) return null;
  const two = (value: number) => String(value).padStart(2, "0");
  return { days: two(Math.floor(seconds / 86400)), hours: two(Math.floor(seconds / 3600) % 24), minutes: two(Math.floor(seconds / 60) % 60), seconds: two(seconds % 60) };
}

type Line = { price: number; usualPrice?: number; quantity: number };
/** What the offer takes off these pieces, in rupees: 0 when it is over. */
export const offerSaving = (lines: Line[]) => lines.reduce((sum, line) => sum + Math.max(0, (line.usualPrice ?? line.price) - line.price) * line.quantity, 0);
