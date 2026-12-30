"use client";
import { useId, useRef, useState } from "react";
import { InstagramIcon } from "@/components/icons";
import { parivaarOffer, parivaarSaving, updateParivaar, useParivaar } from "@/lib/parivaar";
import { cleanParivaarHandle, validParivaarHandle } from "@/lib/parivaar-offer";
import { formatOrderAmount } from "@/lib/whatsapp";
import styles from "./follower-discount.module.css";

/** Checkout's one discount: for people who follow KumaonRang on Instagram. */
export function FollowerDiscount({ subtotal }: { subtotal: number }) {
  const { unlocked, handle } = useParivaar();
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const status = useRef<HTMLParagraphElement>(null);
  const id = useId();
  const saving = formatOrderAmount(parivaarSaving(subtotal));

  if (unlocked) return <section className={styles.box} data-applied aria-label="Follower discount">
    <p ref={status} tabIndex={-1} className={styles.applied}><InstagramIcon className="h-5 w-5" /><span><strong>{saving} follower discount applied</strong><small>Sneha checks that @{handle} follows us when she confirms your order.</small></span></p>
    <button type="button" className={styles.remove} aria-label="Remove follower discount" onClick={() => { updateParivaar({ instagram: false, handle: "" }); setNote("Follower discount removed."); }}>Remove</button>
  </section>;

  return <details className={styles.box}>
    <summary><InstagramIcon className="h-5 w-5" /><span><strong>Instagram followers get {parivaarOffer.percent}% off</strong><small>Save {saving} on this order.</small></span></summary>
    <form className={styles.form} noValidate onSubmit={event => {
      event.preventDefault();
      if (!validParivaarHandle(draft)) { setError("Enter your Instagram username, for example yourname."); input.current?.focus(); return; }
      updateParivaar({ instagram: true, handle: draft });
      requestAnimationFrame(() => status.current?.focus({ preventScroll: true }));
    }}>
      <p>Not following yet? <a href={parivaarOffer.instagram.url} target="_blank" rel="noopener noreferrer">Follow {parivaarOffer.instagram.handle}<span className="sr-only"> (opens Instagram)</span></a>, then come back here.</p>
      <label htmlFor={id}>Your Instagram username</label>
      <div className={styles.field}>
        <span className={styles.at} aria-hidden="true">@</span>
        <input ref={input} id={id} type="text" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={31} value={draft}
          aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} onChange={event => { setDraft(cleanParivaarHandle(event.currentTarget.value)); setError(""); }} />
        <button type="submit">Apply</button>
      </div>
      {error && <p id={`${id}-error`} role="alert" className={styles.error}>{error}</p>}
    </form>
    <p className="sr-only" role="status">{note}</p>
  </details>;
}
