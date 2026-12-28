import type { ProductShape } from "@/data/product-shapes";
import { inCm, inInches, type DrawableSize } from "@/lib/product-size";
import { layoutScale, references } from "@/lib/scale-layout";
import styles from "./scale-drawing.module.css";

const px = (value: number) => Math.round(value * 100) / 100;

/** A dimension line with the oblique ticks of a measured drawing, and its two lines of text. */
function Dimension({ from, to, mm, vertical = false, side = 1 }: { from: [number, number]; to: [number, number]; mm: number; vertical?: boolean; side?: 1 | -1 }) {
  const [x1, y1] = from.map(px), [x2, y2] = to.map(px);
  const x = vertical ? x1 + side * (side > 0 ? 11 : 8) : (x1 + x2) / 2;
  const y = vertical ? (y1 + y2) / 2 - 3 : side > 0 ? y1 + 20 : y1 - 25;
  return <g>
    <path className={styles.dimension} d={`M${x1} ${y1}L${x2} ${y2}`} />
    {[[x1, y1], [x2, y2]].map(([tx, ty], index) => <path key={index} className={styles.tick} d={`M${tx - 4} ${ty + 4}l8 -8`} />)}
    <text x={px(x)} y={px(y)} textAnchor={vertical ? side > 0 ? "start" : "end" : "middle"} className={styles.measure}>
      {inCm([mm])}<tspan x={px(x)} dy="17" className={styles.unit}>{inInches([mm])}</tspan>
    </text>
  </g>;
}

/**
 * The piece's outline beside something of known size, both at one scale on centimetre paper.
 * Drawn on the server from the listed size alone. The page asks `isDrawable` first, so a piece
 * without one clear size has no drawing and no link to one.
 */
export function ScaleDrawing({ size, shape, ofSet = false }: { size: DrawableSize; shape?: ProductShape; ofSet?: boolean }) {
  const plan = layoutScale(size.size.mm, shape);
  const { piece, other, ground, scale, width, height } = plan;
  const reference = references[plan.reference];
  const across = piece.w / scale, up = piece.h / scale;
  const step = plan.grid * scale;
  const right = piece.x + piece.w, middle = piece.x + piece.w / 2;
  const mirror = size.mirror && plan.outline === "round" ? size.mirror.mm[0] : undefined;
  // The paper starts at the piece's own corner, so its squares can be counted along each side.
  const field = plan.stacked ? { x: piece.x, y: piece.y, w: width - piece.x - 1, h: ground - piece.y }
    : { x: plan.bothSides ? 66 : 1, y: 1, w: width - (plan.bothSides ? 67 : 2), h: ground - 1 };
  const lines: string[] = [];
  const originY = plan.stacked ? piece.y : ground;
  for (let n = Math.ceil((field.x - piece.x) / step); piece.x + n * step <= field.x + field.w; n++) lines.push(`M${px(piece.x + n * step)} ${px(field.y)}v${px(field.h)}`);
  for (let n = Math.ceil((field.y - originY) / step); originY + n * step <= field.y + field.h; n++) lines.push(`M${px(field.x)} ${px(originY + n * step)}h${px(field.w)}`);

  const measured = plan.bothSides ? `${inCm([across, up])} (${inInches([across, up])})` : `${inCm([across])} (${inInches([across])})${plan.outline === "envelope" ? "" : " across"}`;
  const description = `Drawn to scale: ${ofSet ? "one piece of the set" : "this piece"}, ${measured}${mirror ? ` with a ${inCm([mirror])} mirror` : ""}, beside ${plan.reference === "a4" ? "an" : "a"} ${reference.name}, ${reference.size}.`;

  return <figure id="size-to-scale" className={styles.figure}>
    <h3 className={styles.title}>Size beside {plan.reference === "a4" ? "an A4 sheet" : <>a <span className={styles.value}>₹10</span> coin</>}</h3>
    <svg viewBox={`0 0 ${width} ${px(height)}`} role="img" aria-label={description} className={styles.drawing}>
      <path className={styles.paper} d={lines.join("")} />
      <path className={styles.ground} d={`M${field.x} ${px(ground)}h${field.w}`} />

      {plan.outline === "round" ? <>
        <circle className={styles.piece} cx={px(middle)} cy={px(piece.y + piece.h / 2)} r={px(piece.w / 2)} />
        {mirror && <circle className={styles.inner} cx={px(middle)} cy={px(piece.y + piece.h / 2)} r={px(mirror * scale / 2)} />}
        <path className={styles.centre} d={`M${px(piece.x - 6)} ${px(piece.y + piece.h / 2)}h${px(piece.w + 12)}M${px(middle)} ${px(piece.y - 6)}v${px(piece.h + 6)}`} />
      </> : <rect className={plan.outline === "envelope" ? `${styles.piece} ${styles.envelope}` : styles.piece} x={px(piece.x)} y={px(piece.y)} width={px(piece.w)} height={px(piece.h)} />}

      {plan.reference === "coin" ? <>
        <circle className={styles.reference} cx={px(other.x + other.w / 2)} cy={px(other.y + other.h / 2)} r={px(other.w / 2)} />
        <circle className={styles.reference} cx={px(other.x + other.w / 2)} cy={px(other.y + other.h / 2)} r={px(other.w * .33)} />
        <text className={styles.coin} x={px(other.x + other.w / 2)} y={px(other.y + other.h / 2)} fontSize={px(other.w * .24)} textAnchor="middle" dominantBaseline="central">₹10</text>
      </> : <path className={styles.reference} d={`M${px(other.x)} ${px(other.y)}h${px(other.w * .86)}l${px(other.w * .14)} ${px(other.w * .14)}V${px(other.y + other.h)}H${px(other.x)}ZM${px(other.x + other.w * .86)} ${px(other.y)}v${px(other.w * .14)}h${px(other.w * .14)}`} />}

      {plan.stacked ? <>
        <path className={styles.extension} d={`M${px(piece.x)} ${px(piece.y - 3)}v-15M${px(right)} ${px(piece.y - 3)}v-15M${px(right + 3)} ${px(piece.y)}h13M${px(right + 3)} ${px(piece.y + piece.h)}h13`} />
        <Dimension from={[piece.x, piece.y - 12]} to={[right, piece.y - 12]} mm={across} side={-1} />
        <Dimension vertical from={[right + 12, piece.y]} to={[right + 12, piece.y + piece.h]} mm={up} />
        <text className={styles.measure} x={px(other.x + other.w + 12)} y={px(ground - 29)}>{reference.name}<tspan x={px(other.x + other.w + 12)} dy="17" className={styles.unit}>{reference.size}</tspan></text>
      </> : <>
        <path className={styles.extension} d={`M${px(piece.x)} ${px(ground + 3)}v17M${px(right)} ${px(ground + 3)}v17${plan.bothSides ? `M${px(piece.x - 3)} ${px(piece.y)}h-14M${px(piece.x - 3)} ${px(ground)}h-14` : ""}`} />
        <Dimension from={[piece.x, ground + 14]} to={[right, ground + 14]} mm={across} />
        {plan.bothSides && <Dimension vertical side={-1} from={[piece.x - 11, piece.y]} to={[piece.x - 11, ground]} mm={up} />}
        <text className={styles.measure} textAnchor="middle" x={px(other.x + other.w / 2)} y={px(ground + 34)}>{reference.name}<tspan x={px(other.x + other.w / 2)} dy="17" className={styles.unit}>{reference.size}</tspan></text>
      </>}
    </svg>
    <figcaption className={styles.caption}>One square is {plan.grid / 10} cm. {plan.outline === "envelope" && "The listing gives one measurement, so the dashed line is the space this piece fits in, not its shape."}
      {mirror && <>The inner circle is the {inInches([mirror])} mirror.</>}
      {shape === "strip" && "The listed size is for the strip. Its tassels hang below it."}
      {ofSet && " This is one piece of the set."}</figcaption>
  </figure>;
}
