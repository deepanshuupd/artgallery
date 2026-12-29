"use client";
import { useEffect, useState } from "react";
import { drawReceipt, type ReceiptData } from "@/lib/receipt-image";
import styles from "./checkout.module.css";

/** The customer's own proof of the order: a picture to save, share or show. */
export function OrderReceipt({ receipt }: { receipt: ReceiptData }) {
  const [made, setMade] = useState<{ url: string; file: File } | null>(null);
  const [failed, setFailed] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const name = `KumaonRang-${receipt.label}-${receipt.confirmed ? "confirmed" : "receipt"}.png`;
  const key = JSON.stringify(receipt);

  useEffect(() => {
    let url = "", gone = false;
    drawReceipt(JSON.parse(key) as ReceiptData).then(blob => {
      if (gone) return;
      const file = new File([blob], name, { type: "image/png" });
      url = URL.createObjectURL(blob);
      setMade({ url, file });
      setCanShare(Boolean(navigator.canShare?.({ files: [file] })));
    }).catch(() => { if (!gone) setFailed(true); });
    return () => { gone = true; if (url) URL.revokeObjectURL(url); };
  }, [key, name]);

  return <section className={styles.receipt} aria-labelledby="receipt-title">
    <h2 id="receipt-title">Your receipt</h2>
    <p>Save it now. It has your order number, what you bought and a code that opens this page again.</p>
    {failed ? <p className={styles.help}>The receipt picture couldn’t be made on this device. Take a screenshot of this page instead; it shows the same details.</p> : <>
      {made ? <a className={styles.primary} href={made.url} download={name}>Download receipt</a> : <span className={styles.primary} aria-disabled="true">Preparing your receipt…</span>}
      {made && canShare && <button type="button" className={styles.secondary} onClick={() => { navigator.share({ files: [made.file] }).catch(() => { /* Closed without sharing. */ }); }}>Share or save to photos</button>}
      {/* eslint-disable-next-line @next/next/no-img-element -- drawn on this device */}
      {made && <img className={styles.receiptImage} src={made.url} alt={`Receipt for order ${receipt.label}: ${receipt.statusLabel}`} />}
      {made && <p className={styles.help}>If the button does nothing, press and hold the picture to save it.</p>}
    </>}
  </section>;
}
