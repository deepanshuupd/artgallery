"use client";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { copyText } from "@/lib/copy-text";
import type { UpiApp } from "@/lib/payment";
import { formatOrderAmount } from "@/lib/whatsapp";
import styles from "./checkout.module.css";

type Props = {
  payee: { id: string; name: string }; total?: number; label?: string; qrSvg: string;
  /** The UPI apps to choose from on a phone; empty on a computer or tablet, where the QR is scanned instead. */
  apps: UpiApp[];
  /** The QR as a picture to save; absent when UPI apps would refuse it (a personal ID above ₹2,000). */
  qrPng?: string;
};

/**
 * On a phone: choose your app, and one button copies the UPI ID and opens that app. The amount can't be
 * filled in, because UPI apps must refuse payment links to a personal UPI ID. On anything bigger: scan the QR.
 */
export function PayByUpi({ payee, total, label, apps, qrSvg, qrPng }: Props) {
  const [chosen, setChosen] = useState(apps[0]);
  const [note, setNote] = useState("");
  const [showQr, setShowQr] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const opened = useRef(false), leftAt = useRef(0);
  const amount = total ? formatOrderAmount(total) : "";

  useEffect(() => {
    const moved = () => {
      if (!opened.current) return;
      if (document.hidden) { clearTimeout(timer.current); leftAt.current = Date.now(); return; }
      // Back after long enough to have paid: the next step is the screenshot.
      if (!leftAt.current || Date.now() - leftAt.current < 10000) return;
      opened.current = false; leftAt.current = 0;
      document.getElementById("paid")?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    };
    document.addEventListener("visibilitychange", moved);
    return () => { document.removeEventListener("visibilitychange", moved); clearTimeout(timer.current); };
  }, []);

  function pay(app?: UpiApp) {
    const place = app && app.id !== "other" ? app.name : "your UPI app";
    // Not awaited before the app opens: a phone ignores a link that opens later than the tap.
    void copyText(payee.id).then(copied => {
      const how = copied ? `The UPI ID is copied. ${app?.href ? `Paste it in ${place}` : `Now open ${place} and paste it`}.` : `Couldn’t copy it for you. Press and hold the UPI ID above to copy it, then paste it in ${place}.`;
      setNote(how);
      if (!app?.href) return;
      clearTimeout(timer.current);
      timer.current = setTimeout(() => { if (!document.hidden) setNote(`${place} didn’t open? Open it yourself. ${how}`); }, 2500);
    });
    opened.current = Boolean(app); leftAt.current = 0;
  }

  function saveQr(event: MouseEvent) {
    // An iPhone puts downloads in Files, where UPI apps don't look. Its share sheet can save to Photos.
    if (!qrPng || !/iPhone|iPod/.test(navigator.userAgent) || !navigator.canShare) return;
    const file = new File([Uint8Array.from(atob(qrPng.split(",")[1]), c => c.charCodeAt(0))], "KumaonRang-UPI.png", { type: "image/png" });
    if (!navigator.canShare({ files: [file] })) return;
    event.preventDefault();
    navigator.share({ files: [file] }).catch(() => {});
  }

  const qr = <div className={styles.qr} role="img" aria-label={`UPI QR code to pay ${amount} to ${payee.name}`} dangerouslySetInnerHTML={{ __html: qrSvg }} />;
  const status = <p className={styles.payNote} role="status">{note}</p>;

  if (!chosen) return <div className={styles.payScan}>
    {qr}
    <div>
      <ol className={styles.paySteps}>
        <li><p>Open any UPI app on your phone and scan this code</p></li>
        <li><p>Check the name <strong>{payee.name}</strong> and pay {amount ? <strong>{amount}</strong> : "your total"}</p></li>
        <li><p>Come back here and send the payment details</p></li>
      </ol>
      <p className={styles.payAlso}>Can’t scan it? Pay to this UPI ID</p>
      <button type="button" className={styles.copy} onClick={() => pay()}><strong>{payee.id}</strong><span>Copy</span></button>
      {status}
    </div>
  </div>;

  const other = chosen.id === "other", action = other ? "Copy UPI ID" : `Copy UPI ID and open ${chosen.name}`;
  return <div className={styles.pay}>
    <fieldset className={styles.apps}>
      <legend>Which app will you pay with?</legend>
      {apps.map(app => <label key={app.id}>
        <input type="radio" name="upi-app" value={app.id} checked={app.id === chosen.id} onChange={() => { setChosen(app); setNote(""); clearTimeout(timer.current); }} />{app.name}
      </label>)}
    </fieldset>
    <p className={styles.payAlso}>Then in {other ? "your app" : chosen.name}</p>
    <ol className={styles.paySteps}>
      <li><p>Choose <strong>pay to UPI ID</strong> and paste it</p></li>
      <li><p>Pay {amount ? <>exactly <strong>{amount}</strong></> : "your total"} to <strong>{payee.name}</strong></p></li>
      <li><p>Take a screenshot and come back here</p></li>
    </ol>
    {chosen.href ? <a className={styles.primary} href={chosen.href} onClick={() => pay(chosen)}>{action}</a>
      : <button type="button" className={styles.primary} onClick={() => pay(chosen)}>{action}</button>}
    <p className={styles.payId}>UPI ID <strong>{payee.id}</strong></p>
    {status}
    <button type="button" className={styles.qrToggle} aria-expanded={showQr} aria-controls="upi-qr" onClick={() => setShowQr(!showQr)}>{showQr ? "Hide the QR code" : "Use the QR code instead"}</button>
    <div id="upi-qr" hidden={!showQr}>
      {qr}
      <p className={styles.payee}>{qrPng ? <>Scan it from another phone. On this phone, <a href={qrPng} download={`KumaonRang-${label || "UPI"}.png`} onClick={saveQr}>save the QR code</a>, then pick it from your photos in the app’s scanner. {amount && `${amount} is filled in for you.`}</> : "Scan it from another phone with any UPI app."}</p>
    </div>
  </div>;
}
