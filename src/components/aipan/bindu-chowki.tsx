"use client";

import { type MouseEvent, useCallback, useEffect, useId, useRef, useState } from "react";

import { ResponsiveImage } from "@/components/responsive-image";
import styles from "./bindu-chowki.module.css";

type Drawing = { art: ReturnType<typeof import("./chowki-drawing").draw>; partAt: typeof import("./chowki-drawing").partAt };
type Props = { photo?: { src: string; cardSrc: string; alt: string }; name?: string; href?: string; price?: string };

const PARTS = [
  ["Dot", "Aipan begins with a dot at the centre. It's read as the centre of the universe."],
  ["Feet", "Lakshmi's footprints. At Diwali they are drawn from the door to the place of worship."],
  ["Star", "Two interlocking triangles, six points. Every side here is three lines, not one."],
  ["Petals", "Count them: 30 on this chowki."],
  ["Rings", "Three lines again."],
  ["Border", "In Aipan the centre is prescribed. The outside is where the artist can stretch out."],
] as const;
const LAST = PARTS.length;
/** The first dot is on the page before the rest of the drawing arrives; same path as chowki().dot. */
const DOT = "M1.79-.99c.31.45.48 1.37.25 1.85c-.23.48-1.07 1-1.62 1.03c-.55.03-1.38-.41-1.67-.86c-.3-.45-.34-1.37-.1-1.85c.24-.48 1.01-1 1.53-1.03c.53-.03 1.3.41 1.61.86z";
/** How close the board is held before each step, so the newest layer always fills it. */
const ZOOM = [3.2, 3.2, 3.2, 2.35, 1.62, 1.42, 1];
/** Slightly longer than the longest layer takes to draw. */
const DRAW_MS = 1200;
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

/** Without JavaScript: the finished piece's photograph, every caption and the shop link. */
const WITHOUT_SCRIPT = `.${styles.stage},.${styles.talk}{display:none!important}`;

export function BinduChowki({ photo, name: product, href, price }: Props) {
  const id = useId();
  const [drawn, setDrawn] = useState<Drawing>();
  const [step, setStep] = useState(0);
  const [drawing, setDrawing] = useState(false);
  /** Once the visitor has seen the finished piece, taps on it explore instead of advancing. */
  const [exploring, setExploring] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [real, setReal] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [lay, setLay] = useState<string>();
  const board = useRef<HTMLButtonElement>(null);
  const actions = useRef<HTMLDivElement>(null);
  const keepFocus = useRef(false);

  const load = useCallback(() => {
    import("./chowki-drawing").then(
      ({ draw, partAt }) => setDrawn(current => current ?? { art: draw(id), partAt }),
      () => {}, // Offline: the next tap asks again.
    );
  }, [id]);

  useEffect(() => {
    if (!drawing) return;
    const timer = setTimeout(() => setDrawing(false), DRAW_MS);
    return () => clearTimeout(timer);
  }, [drawing, step]);

  // A pressed button is sometimes replaced by the next one; keep the keyboard in the section.
  useEffect(() => {
    if (!keepFocus.current) return;
    keepFocus.current = false;
    const active = document.activeElement;
    if (!active || active === document.body || (active === board.current && board.current?.disabled)) {
      actions.current?.querySelector<HTMLElement>("a, button:not([hidden])")?.focus({ preventScroll: true });
    }
  });

  // The strokes load as the board comes near. The waiting dot stirs a few times once in view, then rests.
  useEffect(() => {
    const node = board.current;
    if (!node || !("IntersectionObserver" in window)) return;
    const near = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { load(); near.disconnect(); }
    }, { rootMargin: "600px 0px" });
    const seen = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { node.dataset.near = ""; seen.disconnect(); }
    }, { threshold: 0.6 });
    near.observe(node); seen.observe(node);
    return () => { near.disconnect(); seen.disconnect(); };
  }, [load]);

  /** Every press goes through here, before the button it came from can disappear. */
  function press(change: () => void) {
    const active = document.activeElement;
    keepFocus.current = active === board.current || Boolean(active?.closest(`.${styles.talk}`));
    if (!drawn) load();
    change();
  }

  const next = () => press(() => {
    if (drawing) return setDrawing(false);
    if (step < LAST) {
      setStep(step + 1);
      setDrawing(!matchMedia("(prefers-reduced-motion: reduce)").matches);
    } else if (photo) {
      if (photo.src.includes(BOARD_PHOTO) && board.current) setLay(layOnBoard(board.current.clientWidth));
      setPicked(null);
      setReal(true);
    }
  });

  const finish = () => press(() => { setStep(LAST); setDrawing(false); setExploring(true); setPicked(null); });
  const restart = () => press(() => { setStep(0); setDrawing(false); setExploring(false); setPicked(null); setReal(false); });
  const goBack = () => press(() => { setReal(false); setExploring(true); });
  const pick = (part: number) => press(() => { setDrawing(false); setExploring(true); setPicked(picked === part ? null : part); });

  function tap(event: MouseEvent<HTMLButtonElement>) {
    if (!exploring) return next();
    // Enter or Space has no position, so it walks through the parts in order.
    if (!event.detail || !drawn) return setPicked(picked === null ? 0 : (picked + 1) % LAST);
    const box = event.currentTarget.getBoundingClientRect(), scale = 200 / box.width;
    setPicked(drawn.partAt((event.clientX - box.left) * scale - 100, (event.clientY - box.top) * scale - 100));
  }

  const done = step === LAST;
  const settled = real && loaded;
  const [title, text] = real ? [product, "This is the one in our shop."]
    : picked !== null ? PARTS[picked]
      : exploring ? ["", "Tap any part of the drawing."]
        : step ? PARTS[step - 1] : ["", "Six taps, from the dot out to the border."];
  const label = real ? photo?.alt : !step ? "Tap the dot" : exploring ? "Finished chowki, next part" : !done ? `Next line: ${PARTS[step][0]}` : photo ? "See the real one" : "Finished chowki";
  const link = href && <a className={styles.shop} href={href}>See the Lakshmi chowki{price && <b>{price}</b>}</a>;
  const again = <button type="button" className={styles.quiet} onClick={restart} hidden={!step}>Start again</button>;

  return (
    <section className={styles.field} aria-labelledby={`${id}h`}>
      <noscript><style>{WITHOUT_SCRIPT}</style></noscript>
      <div className={styles.inner}>
        <header className={styles.head}>
          <p className={styles.lettering} lang="hi">बिंदु से</p>
          <h2 id={`${id}h`}>Draw a chowki <em>from its dot</em></h2>
        </header>

        <div className={styles.stage}>
          <button ref={board} type="button" className={styles.board} onClick={tap} disabled={real} aria-label={label}>
            {photo && step >= LAST - 1 && <span className={`${styles.photo} ${settled ? styles.shown : ""}`}>
              <picture>
                <source media="(max-width: 767px)" srcSet={photo.cardSrc} />
                {/* Fetched only near the end of the drawing, and a third of the weight on phones. */}
                <img src={photo.src} alt="" decoding="async" onLoad={() => setLoaded(true)} />
              </picture>
            </span>}
            <span className={`${styles.painted} ${settled ? lay ? styles.laid : styles.gone : ""}`} style={settled ? { transform: lay } : undefined}>
              <svg viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">
                <g className={`${styles.camera} ${drawing || !step ? "" : styles.still}`} style={{ transform: `scale(${ZOOM[step]})` }}>
                  {!step && <circle className={styles.ripple} r="4.6" />}
                  {PARTS.map((_, i) => {
                    const on = i < step || !i, now = drawing && i === step - 1;
                    return <g key={i} className={[styles.layer, on && styles.on, now && styles.now, !i && !step && styles.seed, picked !== null && picked !== i && styles.dim].filter(Boolean).join(" ")}>
                      {!i ? <path className={styles.dot} d={DOT} /> : drawn?.art[now && i === LAST - 1 ? LAST : i]}
                    </g>;
                  })}
                </g>
              </svg>
            </span>
            {!step && <span className={styles.hint}>Tap the dot</span>}
          </button>
          {settled && href && <a className={styles.over} href={href} tabIndex={-1} aria-hidden="true" />}
        </div>

        <div className={styles.talk}>
          <p className={styles.caption} aria-live="polite" aria-atomic="true">{title && <strong>{title}</strong>}<span className={title ? undefined : styles.lead}>{text}</span></p>
          <div ref={actions} className={styles.row}>
            {real || (done && !photo) ? link
              : <button type="button" className={styles.next} onClick={next}>
                {done ? "See the real one" : !step ? "Start with the dot" : <>Next line <span>{step + 1} of {LAST}</span></>}
              </button>}
            {!real && again}
          </div>
          <div className={styles.row}>
            {real ? <><button type="button" className={styles.quiet} onClick={goBack}>Back to the drawing</button>{again}</>
              : done ? <div className={styles.parts} role="group" aria-label="Parts of the chowki">
                {PARTS.map(([part], i) => <button key={part} type="button" aria-pressed={picked === i} onClick={() => pick(i)}>{part}</button>)}
              </div>
                : <button type="button" className={styles.quiet} onClick={finish}>Show the finished chowki</button>}
          </div>
        </div>

        <noscript>
          {photo && <div className={styles.finished}><ResponsiveImage src={photo.cardSrc} alt={photo.alt} fill sizes="(min-width: 768px) 440px, 100vw" style={{ objectFit: "cover" }} /></div>}
          <ol className={styles.list}>{PARTS.map(([part, words]) => <li key={part}><strong>{part}</strong> {words}</li>)}</ol>
          {href && <a className={styles.shop} href={href}>See the Lakshmi chowki{price && <b>{price}</b>}</a>}
        </noscript>

        <p className={styles.note}>Step order simplified for the screen. Traditionally Aipan is rice paste on red ochre, drawn freehand with the fingers. Ours is painted on wood.</p>
      </div>
    </section>
  );
}
