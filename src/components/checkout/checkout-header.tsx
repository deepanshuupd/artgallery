import Link from "next/link";
import styles from "./checkout-header.module.css";

export const checkoutSteps = ["Billing details", "Delivery", "Payment"] as const;

/** The K and three steps, in place of the shop's menu, so nothing pulls people away from their order. */
export function CheckoutHeader({ current, back }: { /** Step being filled in, from 1. 0 hides the steps, 4 shows all three done. */ current: number; back?: { href: string; label: string } }) {
  return <header className={styles.header}>
    <div className={styles.bar}>
      {back ? <Link prefetch={false} href={back.href} className={styles.back}><span aria-hidden="true">‹</span>{back.label}</Link> : <span />}
      <Link prefetch={false} href="/" className={styles.logo}>
        {/* eslint-disable-next-line @next/next/no-img-element -- a 10 KB mark, already sized */}
        <img src="/brand/kumaonrang-k-v1.webp" alt="KumaonRang home" width={96} height={60} />
      </Link>
      <span />
    </div>
    {current > 0 && <ol className={styles.steps} aria-label="Checkout steps">{checkoutSteps.map((label, index) => {
      const step = index + 1, done = step < current;
      return <li key={label} aria-current={step === current ? "step" : undefined} data-done={done || undefined}>
        <span className={styles.dot} aria-hidden="true">{done ? "✓" : step}</span>{label}{done && <span className="sr-only"> (done)</span>}
      </li>;
    })}</ol>}
  </header>;
}
