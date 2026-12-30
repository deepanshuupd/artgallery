import type { CSSProperties } from "react";
import styles from "./skeleton.module.css";

/** One grey shape. Decoration only: the words "Loading" live beside the group. */
export function Bone({ width, height = 16, className = "", style }: { width?: number | string; height?: number | string; className?: string; style?: CSSProperties }) {
  return <span aria-hidden="true" className={`${styles.block} ${className}`} style={{ width, height, maxWidth: "100%", ...style }} />;
}

const times = (count: number) => Array.from({ length: count }, (_, index) => index);

export function ShopGridSkeleton({ cards = 8 }: { cards?: number }) {
  return <div className={styles.shell}>
    <div className={styles.stack}><Bone width={150} height={14} /><Bone width={240} height={34} /><Bone width={420} height={14} /></div>
    <div className={styles.grid}>{times(cards).map(card => <div key={card} className={styles.card}>
      <Bone height="auto" className={styles.cardPhoto} /><Bone width="85%" height={18} /><Bone width="50%" /><Bone height={44} />
    </div>)}</div>
  </div>;
}

export function ProductSkeleton() {
  return <div className={styles.shell}>
    <Bone width={190} height={14} />
    <div className={styles.product}>
      <Bone height="" className={styles.productPhoto} />
      <div className={styles.stack}><Bone width="80%" height={32} /><Bone width={190} height={26} /><Bone width={220} /><Bone height={46} /><Bone height={54} /><Bone height={50} /><Bone width="90%" /><Bone width="70%" /></div>
    </div>
  </div>;
}

export function CartLineSkeleton() {
  return <div className={styles.line}><Bone height="auto" className={styles.linePhoto} />
    <div className={styles.stack}><Bone width="80%" height={18} /><Bone width={90} height={14} /><div className={styles.row}><Bone width={138} height={44} /><Bone width={64} height={20} /></div></div>
  </div>;
}

export function CartLinesSkeleton({ lines = 2 }: { lines?: number }) {
  return <>{times(lines).map(line => <CartLineSkeleton key={line} />)}</>;
}

export function CartSkeleton() {
  return <div className={styles.shell}>
    <Bone width={180} height={38} />
    <div className={styles.columns}><div><CartLinesSkeleton /></div><Bone height={240} /></div>
  </div>;
}

/** The form and summary only; the page around it already shows the K and the steps. */
export function CheckoutFormSkeleton() {
  return <div className={styles.columns}>
    <div className={styles.stack}><Bone width={170} height={26} /><Bone height={50} /><Bone height={50} /><Bone height={50} /><Bone width={130} height={26} style={{ marginTop: 14 }} /><Bone height={76} /><Bone height={50} /><Bone height={50} /></div>
    <Bone height={320} />
  </div>;
}

export function CheckoutSkeleton() {
  return <>
    <div className={styles.brand}><Bone width={90} height={56} /></div>
    <div className={styles.shell}><div className={styles.steps}><Bone width={90} height={40} /><Bone width={70} height={40} /><Bone width={70} height={40} /></div><CheckoutFormSkeleton /></div>
  </>;
}

export function PageSkeleton() {
  return <div className={`${styles.shell} ${styles.stack}`}>
    <Bone width={150} height={14} /><Bone width="70%" height={40} /><Bone width="95%" /><Bone width="88%" /><Bone width="60%" />
    <Bone height={260} style={{ marginTop: 14 }} /><Bone width="92%" /><Bone width="80%" />
  </div>;
}
