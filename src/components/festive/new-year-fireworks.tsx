"use client";

import { useEffect, useRef, useState } from "react";
import { CloseIcon } from "@/components/icons";
import { useOfferOver } from "@/components/offer/offer-timer";
import { offerDates, shopOffer } from "@/lib/shop-offer";
import type { Burst, createNewYearShow } from "./new-year-show";
import styles from "./new-year-fireworks.module.css";

const openedKey = "kumaonrang-new-year-opened";
const hiddenKey = "kumaonrang-new-year-hidden";
const yearArt = "/illustrations/new-year-2027-v1.svg";
// What each tap sends up, in turn. The year comes back every fourth time.
const order: Burst[] = ["year", "streaks", "chowki", "streaks"];
const stars = [[24, 14, 1.35], [10, 20, 1.1], [38, 20, 1.1], [7, 33, .7], [41, 32, .7], [33, 9, .7]] as const;
const remembered = (key: string) => { try { return sessionStorage.getItem(key) === "1"; } catch { return false; } };
const remember = (key: string) => { try { sessionStorage.setItem(key, "1"); } catch { /* Private browsing. */ } };

/** A firework button on the homepage until the New Year sale ends. It opens the page with one
 * small show a visit, then sends up a firework a tap. Nothing at all for reduced motion. */
export function NewYearFireworks() {
  const over = useOfferOver();
  const [on, setOn] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const show = useRef<ReturnType<typeof createNewYearShow> | null>(null);
  const taps = useRef(0);
  const [note, setNote] = useState("");

  // Waits for the page to settle, so the fireworks never slow its first moments.
  useEffect(() => {
    if (over || remembered(hiddenKey) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => setOn(true), 1400);
    return () => window.clearTimeout(timer);
  }, [over]);

  useEffect(() => {
    if (!on || over || !canvas.current) return;
    let gone = false;
    const surface = canvas.current;
    void import("./new-year-show").then(async ({ createNewYearShow }) => {
      if (gone) return;
      const made = createNewYearShow(surface, document.querySelector<HTMLImageElement>("[data-year]"), document.querySelector<HTMLElement>("[data-new-year]"));
      show.current = made;
      await made.ready(yearArt).catch(() => { /* The other fireworks still work. */ });
      if (gone || remembered(openedKey) || document.hidden) return;
      remember(openedKey);
      const from = button.current?.getBoundingClientRect();
      if (!from) return;
      const x = from.left + from.width / 2;
      made.launch(x, from.top, "year", .1);
      made.launch(x, from.top, "streaks", .75);
      made.launch(x, from.top, "streaks", 1.15);
      taps.current = 1;
    });
    return () => { gone = true; show.current?.destroy(); show.current = null; };
  }, [on, over]);

  if (!on || over) return null;
  const fire = () => {
    const from = button.current?.getBoundingClientRect();
    if (!from || !show.current) return;
    show.current.launch(from.left + from.width / 2, from.top, order[taps.current++ % order.length]);
    try { navigator.vibrate?.(10); } catch { /* Not every browser allows it. */ }
    button.current?.animate?.([{ transform: "scale(1)" }, { transform: "scale(.88)" }, { transform: "scale(1.06)" }, { transform: "scale(1)" }], { duration: 320, easing: "ease-out" });
  };
  const share = async () => {
    const sale = { title: "KumaonRang New Year sale", text: `${shopOffer.percent}% off everything at KumaonRang until ${offerDates.lastDay}.`, url: window.location.origin };
    try {
      if (navigator.share) { await navigator.share(sale); return; }
      await navigator.clipboard.writeText(`${sale.text} ${sale.url}`);
      setNote("Link copied");
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === "AbortError") return;
      setNote("Couldn’t share just now");
    }
    window.setTimeout(() => setNote(""), 2200);
  };
  return <>
    <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
    <div className={styles.dock} role="group" aria-label="New Year fireworks">
      <button type="button" className={styles.side} aria-label="Hide the fireworks" title="Hide the fireworks" onClick={() => { remember(hiddenKey); setOn(false); }}><CloseIcon /></button>
      <button ref={button} type="button" className={styles.fire} aria-label="Play New Year fireworks" title="Play New Year fireworks" onClick={fire}>
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path className={styles.ray} d="M24 43V23M19 43C18.6 36 16.6 31 12.5 27M29 43C29.4 36 31.4 31 35.5 27M14 43C13.6 40 12.4 37.6 10 35.6M34 43C34.4 40 35.6 37.6 38 35.6" />
          {stars.map(([x, y, size], index) => <path key={index} className={index % 2 ? styles.gold : styles.star} transform={`translate(${x} ${y}) scale(${size})`} d="M0-5 1.5-1.6 5-1.3 2.4 1.1 3.2 4.6 0 2.8-3.2 4.6-2.4 1.1-5-1.3-1.5-1.6Z" />)}
        </svg>
      </button>
      <button type="button" className={styles.side} aria-label="Share the New Year sale" title="Share the New Year sale" onClick={share}>
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 15V3.5M8 7l4-4 4 4M5 12v7.5h14V12" /></svg>
      </button>
      <p className={styles.note} role="status">{note}</p>
    </div>
  </>;
}
