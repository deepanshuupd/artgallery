"use client";

import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

/** Sneha's own work in /admin is not shop traffic, and an order's private address is never sent. */
function shopOnly<Event extends { url: string }>(event: Event): Event | null {
  const url = new URL(event.url, "https://www.kumaonrang.com");
  if (/^\/admin(\/|$)/.test(url.pathname)) return null;
  return /^\/order\//.test(url.pathname) ? { ...event, url: `${url.origin}/order/private` } : event;
}

export function SiteAnalytics() {
  return <><Analytics beforeSend={shopOnly} /><SpeedInsights beforeSend={shopOnly} /></>;
}
