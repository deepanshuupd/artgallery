"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ResponsiveImage } from "@/components/responsive-image";
import styles from "./hover-photos.module.css";

const mostPhotos = 4;
const firstWait = 500;
const eachPhoto = 1300;

/**
 * While a mouse rests on a card, its other photos fade in one after another, once, and the first
 * comes back. One round takes under five seconds, so nothing keeps moving (WCAG 2.2.2). The extra
 * photos are downloaded only then; touch screens and "reduce motion" keep the single photo.
 */
export function useHoverPhotos(count: number) {
  const photos = Math.min(count, mostPhotos);
  // Photos stay on the card after the first visit, so a second one is instant.
  const [opened, setOpened] = useState(false);
  const [shown, setShown] = useState(0);
  const ready = useRef(new Set<number>());
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function step(from: number, tries = 0) {
    timer.current = window.setTimeout(() => {
      const next = (from + 1) % photos;
      // Never fade to an empty frame: wait a little for a photo still on its way, then stop.
      if (next && !ready.current.has(next)) { if (tries < 8) step(from, tries + 1); else setShown(0); return; }
      setShown(next);
      if (next) step(next);
    }, tries ? 250 : from ? eachPhoto : firstWait);
  }
  return {
    opened, shown, photos,
    onReady: (index: number) => { ready.current.add(index); },
    handlers: photos < 2 ? {} : {
      onPointerEnter: (event: PointerEvent) => {
        if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        window.clearTimeout(timer.current);
        setOpened(true);
        step(0);
      },
      onPointerLeave: () => { window.clearTimeout(timer.current); setShown(0); },
    },
  };
}

/** The other photos, stacked over the first one, with a small dot for each. Decoration only: the product page describes every photo. */
export function HoverPhotos({ sources, sizes, state }: { sources: string[]; sizes: string; state: ReturnType<typeof useHoverPhotos> }) {
  if (!state.opened) return null;
  return <span className={styles.stack} aria-hidden="true">
    {sources.slice(1, state.photos).map((src, position) => <span key={src} className={styles.layer} data-shown={state.shown > position || undefined}>
      <ResponsiveImage src={src} alt="" fill sizes={sizes} loading="eager" className="object-contain" onLoad={() => state.onReady(position + 1)} />
    </span>)}
    <span className={styles.dots}>{sources.slice(0, state.photos).map((src, index) => <i key={src} data-on={index === state.shown || undefined} />)}</span>
  </span>;
}
