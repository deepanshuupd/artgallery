import type { CSSProperties, ReactNode } from "react";

import { chowki, R, type Stroke } from "@/lib/chowki-geometry";
import styles from "./bindu-chowki.module.css";

const order = (i: number) => ({ "--i": i }) as CSSProperties;
const line = ({ d, span }: Stroke, i?: number) =>
  <path key={i} d={d} pathLength={span} style={i ? order(i) : undefined} />;

/** Which part of the finished drawing lies under a point, in board units from the dot. */
export function partAt(x: number, y: number) {
  const reach = Math.hypot(x, y) / R;
  if (Math.max(Math.abs(x), Math.abs(y)) > 67) return 5;
  if (reach > 1.08) return null;
  return [0.075, 0.27, 0.57, 0.915].filter(edge => reach > edge).length;
}

/**
 * One group of artwork per step, built once: the paths never change. The last
 * entry is the border as real strokes, used only while it is being drawn.
 * Loaded on its own as the visitor nears the section, never with the page.
 */
export function draw(id: string): ReactNode[] {
  const { feet, star, innerRing, petals, outerRing, sides, dot } = chowki();
  const edges = sides.map((side, s) => <g key={s} id={id + s} transform={s ? "rotate(90)" : undefined}>
    <g className={styles.line}>{side.rails.map(line)}{line(side.zigzag, 6)}{line(side.hatch, 8)}</g>
    <path className={styles.beads} d={side.beads} />
    <g className={styles.dots}>{side.dots.map((d, i) => <path key={i} d={d} style={order(i)} />)}</g>
    <g className={styles.flowers}>
      {[side.corner, ...side.flowers].map((flower, i) => <path key={i} d={flower.join("")} style={order(i)} />)}
    </g>
  </g>);
  // The far sides are copies. Browsers don't animate inside <use>, so while the border is
  // being drawn they are real strokes, and light references the rest of the time.
  const border = (still: boolean) => <g key="border" className={styles.border}>
    {edges}
    {still ? sides.map((_, s) => <use key={s} href={`#${id}${s}`} transform="rotate(180)" />) : <g transform="rotate(180)">{edges}</g>}
  </g>;
  return [
    <path key="dot" className={styles.dot} d={dot} />,
    <g key="feet" className={styles.feet}>
      {feet.map(({ sole, toes }, f) => <g key={f}>
        <path d={sole} pathLength={1} />
        {toes.map((toe, i) => <path key={i} d={toe} style={order(i * 2 + f)} />)}
      </g>)}
    </g>,
    <g key="star" className={styles.star}>
      <g className={styles.tips}>{star.tips.map((d, i) => <path key={i} d={d} style={order(i)} />)}</g>
      <g className={styles.line}>{star.sides.map(line)}</g>
      <path className={styles.beads} d={star.beads} />
    </g>,
    <g key="petals" className={styles.petals}>
      <g className={styles.line}>{innerRing.lines.map(line)}</g>
      <path className={styles.beads} d={innerRing.beads + petals.pools} />
      <g className={styles.line}>
        {petals.each.map(({ white, yellow }, i) => <g key={i} style={order(i)}>{line(white)}{line(yellow)}</g>)}
      </g>
    </g>,
    <g key="rings" className={styles.rings}>
      <g className={styles.line}>{outerRing.lines.map(line)}</g>
      <path className={styles.beads} d={outerRing.beads} />
    </g>,
    border(true), border(false),
  ];
}
