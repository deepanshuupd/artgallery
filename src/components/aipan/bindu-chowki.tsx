"use client";

import { type ReactNode, useCallback, useEffect, useId, useRef, useState } from "react";

import { AddToCartButton } from "@/components/cart/cart-controls";
import { ResponsiveImage } from "@/components/responsive-image";
import styles from "./bindu-chowki.module.css";

type Props = { product?: {
  id: string; name: string; href: string; price: string; quantity: number; inStock: boolean;
  photo: { src: string; cardSrc: string; alt: string };
} };

/** The dot is already on the board; each tap adds the next of these. */
const PARTS = [
  ["Feet", "Lakshmi’s footprints", "Drawn at Diwali, from the door to the place of worship."],
  ["Star", "A six-point star", "Two triangles, every side made of three lines."],
  ["Petals", "Thirty petals", "One by one, all the way round."],
  ["Rings", "Three rings", "They hold the middle together."],
  ["Border", "The border", "This is where the artist can play."],
] as const;
const LAST = PARTS.length;
/** The first dot is on the page before the rest of the drawing arrives; same path as chowki().dot. */
const DOT = "M1.79-.99c.31.45.48 1.37.25 1.85c-.23.48-1.07 1-1.62 1.03c-.55.03-1.38-.41-1.67-.86c-.3-.45-.34-1.37-.1-1.85c.24-.48 1.01-1 1.53-1.03c.53-.03 1.3.41 1.61.86z";
/** How close the board is held at each step, so the newest layer always fills it. */
const ZOOM = [3.2, 3.2, 2.35, 1.62, 1.42, 1];
/** Slightly longer than the longest layer takes to draw. */
const DRAW_MS = 1200;
/** The finished drawing rests a moment before it turns into the real chowki. */
const REST_MS = 800;
/** Where the board's corners sit in its own photograph, so the drawing can land on it. */
const BOARD_PHOTO = "lakshmi-chowki-b9398f7c";
const BOARD_CORNERS = [[0.0916, 0.0835], [0.8781, 0.0967], [0.9734, 0.9225], [0.0133, 0.9579]];

/** A CSS matrix3d laying a square of `size` pixels onto the photographed board. */
function layOnBoard(size: number) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = BOARD_CORNERS;
  const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2;
  const sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, det = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / det, h = (dx1 * sy - sx * dy1) / det;
  return `matrix3d(${[
    x1 - x0 + g * x1, y1 - y0 + g * y1, 0, g / size, x3 - x0 + h * x3, y3 - y0 + h * y3, 0, h / size,
    0, 0, 1, 0, x0 * size, y0 * size, 0, 1,
  ].map(n => n.toFixed(7)).join()})`;
}

/** Without JavaScript nothing can be tapped: the finished piece's photograph and its link. */
const WITHOUT_SCRIPT = `.${styles.stage},.${styles.steps}{display:none!important}`;

export function BinduChowki({ product }: Props) {
  const id = useId();
  const [art, setArt] = useState<ReactNode[]>();
  const [step, setStep] = useState(0);
  const [drawing, setDrawing] = useState(false);
  const [real, setReal] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [lay, setLay] = useState<string>();
  const board = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const buy = useRef<HTMLDivElement>(null);
  /** Set when a button is about to be replaced while it has the keyboard. */
  const moveFocus = useRef(false);

  const load = useCallback(() => {
    import("./chowki-drawing").then(({ draw }) => setArt(current => current ?? draw(id)), () => {}); // Offline: the next tap asks again.
  }, [id]);

  const reveal = useCallback(() => {
    if (!product) return;
    if (product.photo.src.includes(BOARD_PHOTO) && board.current) setLay(layOnBoard(board.current.clientWidth));
    moveFocus.current = Boolean(document.activeElement?.closest(`#${CSS.escape(id)}`));
    setDrawing(false); setReal(true);
  }, [id, product]);

  useEffect(() => {
    if (!drawing) return;
    const timer = setTimeout(() => setDrawing(false), DRAW_MS);
    return () => clearTimeout(timer);
  }, [drawing, step]);

  // The last tap closes the border, and the drawing then becomes the chowki in the shop.
  useEffect(() => {
    if (step < LAST || drawing || real || !art) return;
    const timer = setTimeout(reveal, REST_MS);
    return () => clearTimeout(timer);
  }, [step, drawing, real, art, reveal]);

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (real ? buy.current?.querySelector<HTMLElement>("button:enabled, a") : button.current)?.focus({ preventScroll: true });
  }, [real]);

  // The strokes load as the board comes near.
  useEffect(() => {
    const node = board.current;
    if (!node || !("IntersectionObserver" in window)) return;
    const near = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { load(); near.disconnect(); }
    }, { rootMargin: "600px 0px" });
    near.observe(node);
    return () => near.disconnect();
  }, [load]);

  function tap() {
    if (real) return;
    if (!art) load();
    if (step === LAST) return product ? reveal() : setStep(0);
    setStep(step + 1);
    setDrawing(!matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  function again() {
    moveFocus.current = true;
    setStep(0); setDrawing(false); setReal(false);
  }

  const settled = real && loaded;
  const left = LAST - step;
  const prompt = !step ? "Tap to draw" : left > 1 ? "Tap again" : left ? "One last tap" : product ? "See the real one" : "Draw it again";
  const [, title, text] = step ? PARTS[step - 1] : ["", "It starts with a dot", `${LAST} taps draw the whole chowki.`];

  return (
    <section id={id} className={styles.field} aria-labelledby={`${id}h`}>
      <noscript><style>{WITHOUT_SCRIPT}</style></noscript>
      <div className={styles.inner}>
        <header className={styles.head}>
          <p className={styles.lettering} lang="hi">बिंदु से</p>
          <h2 id={`${id}h`}>Draw a chowki <em>from its dot</em></h2>
        </header>

        <div className={styles.stage}>
          {/* The whole board can be tapped too; the button is the same action for the keyboard and screen readers. */}
          <div ref={board} className={`${styles.board} ${real ? styles.finishedBoard : ""}`} onClick={tap}>
            {product && step >= LAST - 1 && <span className={`${styles.photo} ${settled ? styles.shown : ""}`}>
              <picture>
                <source media="(max-width: 767px)" srcSet={product.photo.cardSrc} />
                {/* Fetched only near the end of the drawing, and a third of the weight on phones. */}
                <img src={product.photo.src} alt={real ? product.photo.alt : ""} decoding="async" onLoad={() => setLoaded(true)} />
              </picture>
            </span>}
            <span className={`${styles.painted} ${settled ? lay ? styles.laid : styles.gone : ""}`} style={settled ? { transform: lay } : undefined}>
              <svg viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">
                <g className={`${styles.camera} ${drawing || !step ? "" : styles.still}`} style={{ transform: `scale(${ZOOM[step]})` }}>
                  {!step && <circle className={styles.ripple} r="4.6" />}
                  <path className={`${styles.dot} ${step ? "" : styles.seed}`} d={DOT} />
                  {PARTS.map(([part], i) => {
                    const now = drawing && i === step - 1;
                    return <g key={part} className={[styles.layer, i < step && styles.on, now && styles.now].filter(Boolean).join(" ")}>
                      {art?.[now && i === LAST - 1 ? LAST + 1 : i + 1]}
                    </g>;
                  })}
                </g>
              </svg>
            </span>
            {settled && product && <a className={styles.over} href={product.href} tabIndex={-1} aria-hidden="true" />}
          </div>
          {!real && <button ref={button} type="button" className={styles.tap} onClick={tap}>
            <span key={step} className={styles.pulse} aria-hidden="true" />
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11V5.5a1.75 1.75 0 0 1 3.5 0V10l5.2 1.1a2.3 2.3 0 0 1 1.8 2.6l-.7 4.3A3.6 3.6 0 0 1 15.2 21h-2.7a4 4 0 0 1-3.1-1.5l-4-5a1.7 1.7 0 0 1 2.5-2.3z" /></svg>
            {prompt}
          </button>}
        </div>

        <div className={styles.talk}>
          <div aria-live="polite" aria-atomic="true">
            {real && product ? <div className={styles.piece}>
              <p className={styles.ready}>You drew it. This is the real one.</p>
              <h3>{product.name}</h3>
              <p className={styles.price}>{product.price}</p>
            </div> : <p className={styles.caption}><strong>{title}</strong>{text}</p>}
          </div>
          {real && product ? <div ref={buy} className={styles.buy}>
            <div className={styles.add}><AddToCartButton productId={product.id} productName={product.name} quantity={product.quantity} unavailable={!product.inStock} /></div>
            <a className={styles.view} href={product.href}>View this chowki</a>
            <button type="button" className={styles.quiet} onClick={again}>Draw it again</button>
          </div> : <div className={styles.steps}>
            <ol className={styles.track} aria-label={`${step} of ${LAST} drawn`}>
              {PARTS.map(([part], i) => <li key={part} className={i < step ? styles.done : i === step ? styles.next : undefined}>{part}</li>)}
            </ol>
            {product && <button type="button" className={styles.quiet} onClick={() => { load(); setStep(LAST); reveal(); }}>Skip to the real chowki</button>}
          </div>}
          <noscript>
            {product && <>
              <div className={styles.finished}><ResponsiveImage src={product.photo.cardSrc} alt={product.photo.alt} fill sizes="(min-width: 768px) 440px, 100vw" style={{ objectFit: "cover" }} /></div>
              <a className={styles.view} href={product.href}>View this chowki, {product.price}</a>
            </>}
          </noscript>
        </div>
      </div>
    </section>
  );
}
