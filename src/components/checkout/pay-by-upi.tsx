"use client";
import { useState } from "react";
import { formatOrderAmount } from "@/lib/whatsapp";
import styles from "./checkout.module.css";

type Props = {
  payee: { id: string; name: string }; total: number; label: string; appLink: string; qrSvg: string;
  /** The QR as a picture to save; absent when UPI apps would refuse it (a personal ID above ₹2,000). */
  qrPng?: string;
  /** Only a merchant UPI ID can count on "open your app" links; personal ones are often refused. */
  merchant: boolean;
};

/**
 * Paying from the phone in your hand: you can't scan your own screen, so the ID is copied
 * into the UPI app. On a computer, the QR comes first (see the stylesheet).
 */
export function PayByUpi({ payee, total, label, appLink, qrSvg, qrPng, merchant }: Props) {
  const [copied, setCopied] = useState<"" | "done" | "failed">("");
  const [showQr, setShowQr] = useState(false);
  const amount = formatOrderAmount(total);
  async function copy() {
    try { await navigator.clipboard.writeText(payee.id); setCopied("done"); } catch { setCopied("failed"); }
  }
  return <div className={styles.pay}>
    <div className={styles.payPhone}>
      {merchant && <><a className={styles.primary} href={appLink}>Pay {amount} in your UPI app</a><p className={styles.or}>or pay to the UPI ID</p></>}
      <ol className={styles.paySteps}>
        <li><div><p>Copy the UPI ID</p>
          <button type="button" className={styles.copy} onClick={copy} data-copied={copied === "done" || undefined}><strong>{payee.id}</strong><span>{copied === "done" ? "Copied ✓" : "Copy"}</span></button>
          <p className={styles.copyNote} role="status">{copied === "failed" ? "Press and hold the ID above to copy it." : copied === "done" ? "Now open your UPI app." : ""}</p></div></li>
        <li><div><p>In GPay, PhonePe, Paytm or any UPI app, choose <strong>pay to UPI ID</strong> and paste it</p><small>The name shown will be {payee.name}.</small></div></li>
        <li><div><p>Pay exactly <strong>{amount}</strong></p><small>Add {label} as the note if your app asks. Then come back to this page.</small></div></li>
      </ol>
      <p className={styles.payOther}>
        {!merchant && <a href={appLink}>Try opening my UPI app</a>}
        <button type="button" className={styles.qrToggle} aria-expanded={showQr} aria-controls="upi-qr" onClick={() => setShowQr(!showQr)}>{showQr ? "Hide the QR code" : "Show the QR code"}</button>
      </p>
      {!merchant && <p className={styles.payFine}>Some UPI apps don’t open from a website. If yours doesn’t, copy the ID as above.</p>}
    </div>
    <div className={styles.payQr} id="upi-qr" data-open={showQr || undefined}>
      <div className={styles.qr} role="img" aria-label={`UPI QR code to pay ${amount} to ${payee.name}`} dangerouslySetInnerHTML={{ __html: qrSvg }} />
      <p className={styles.payee}>Scan with any UPI app to pay <strong>{amount}</strong> to <strong>{payee.name}</strong><br />{payee.id}</p>
      {qrPng && <p className={styles.payee}><a href={qrPng} download={`KumaonRang-${label}.png`}>Save the QR code</a> and pick it from your gallery in the app’s scanner.</p>}
    </div>
  </div>;
}
