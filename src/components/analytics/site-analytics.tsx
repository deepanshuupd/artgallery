"use client";

import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

/** Sneha's own work in /admin is not shop traffic. */
function shopOnly<Event extends { url: string }>(event: Event): Event | null {
  return /^\/admin(\/|$)/.test(new URL(event.url, "https://www.kumaonrang.com").pathname) ? null : event;
}

export function SiteAnalytics() {
  return <><Analytics beforeSend={shopOnly} /><SpeedInsights beforeSend={shopOnly} /></>;
}
