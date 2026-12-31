"use client";
import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { offerActive, offerDates, offerDeadline, offerEnd, offerTimeLeft } from "@/lib/shop-offer";
import styles from "./offer.module.css";

function everySecond(listener: () => void) {
  const timer = window.setInterval(listener, 1000);
  return () => window.clearInterval(timer);
}
const secondNow = () => Math.floor(Date.now() / 1000) * 1000;

/** The current second, or null on the server, whose page may have been saved minutes ago. */
const useNow = () => useSyncExternalStore<number | null>(everySecond, secondNow, () => null);

/** True once the offer has ended, even on a saved copy of the page. Redraws only when that changes. */
export const useOfferOver = () => useSyncExternalStore(everySecond, () => !offerActive(), () => false);

/** "Ends Sunday, 3 January.", then "Ends tomorrow", then "Last day". */
export const useOfferDeadline = () => useSyncExternalStore(everySecond, () => offerDeadline(Date.now()), () => offerDeadline());

/** Counts down to the real end of the offer, the moment the prices change back. */
export function OfferTimer({ large = false }: { large?: boolean }) {
  const now = useNow();
  const left = now === null ? null : offerTimeLeft(now);
  const parts = [["days", "Days", "d"], ["hours", "Hours", "h"], ["minutes", "Minutes", "m"], ["seconds", "Seconds", "s"]] as const;
  return <span className={large ? styles.large : styles.timer}>
    <span className="sr-only">Ends at midnight on {offerDates.lastDay}, India time.</span>
    {parts.map(([key, label, short]) => <span key={key} className={styles.part} aria-hidden="true"><b>{left ? left[key] : "––"}</b><small>{large ? label : short}</small></span>)}
  </span>;
}

/** Brings back the usual prices on a page left open, or saved, past the end of the offer. */
export function OfferEnd() {
  const router = useRouter();
  useEffect(() => {
    const timer = window.setTimeout(() => router.refresh(), Math.max(0, offerEnd - Date.now()) + 500);
    return () => window.clearTimeout(timer);
  }, [router]);
  return null;
}
