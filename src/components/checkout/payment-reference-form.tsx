"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { normaliseUpiReference } from "@/lib/checkout";
import { drawScreenshot, inspectFile, screenshotToWebp } from "@/lib/payment-screenshot";
import { rememberScreenshot } from "@/lib/receipt-image";
import { readReceipt } from "@/lib/receipt-reader";
import type { ReceiptReading } from "@/lib/receipt-text";
import { createClient } from "@/lib/supabase/client";
import { formatOrderAmount } from "@/lib/whatsapp";
import styles from "./checkout.module.css";

type Shot = { picture: HTMLCanvasElement; preview: string; reading: ReceiptReading | null; fingerprint: string; editor: string };

/**
 * After paying, the customer adds the screenshot. It is read and checked here; typing the number is the way out when that fails.
 * On a computer (`phoneQr`, a code that opens this order) the screenshot is on the phone, so the number comes first.
 */
export function PaymentReferenceForm({ orderId, total, orderedAt, phoneQr }: { orderId: string; total: number; orderedAt: number; phoneQr?: string }) {
  const router = useRouter();
  const [shot, setShot] = useState<Shot | null>(null);
  const [reading, setReading] = useState(false);
  const [typing, setTyping] = useState(Boolean(phoneQr));
  const [showPhone, setShowPhone] = useState(false);
  const [reference, setReference] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const latest = useRef(0);
  const amount = formatOrderAmount(total);
  const clear = shot?.reading?.verdict === "ok";

  useEffect(() => () => { if (shot) URL.revokeObjectURL(shot.preview); }, [shot]);

  async function choose(file: File | undefined) {
    if (!file) return;
    const turn = ++latest.current;
    setError(""); setShot(null); setReading(true);
    const [picture, about] = await Promise.all([drawScreenshot(file), inspectFile(file)]);
    const found = picture && await readReceipt(picture, { total, orderedAt });
    if (turn !== latest.current) return;
    setReading(false);
    if (!picture) { setError("This file couldn’t be opened. Choose the payment screenshot from your gallery."); return; }
    const refusal: Partial<Record<ReceiptReading["verdict"], string>> = {
      "not-receipt": `This doesn’t look like a UPI payment. Open the payment in your UPI app and take a screenshot that shows ${amount}, Sneha’s name and “successful” or “completed”.`,
      "not-paid": "This screenshot doesn’t show a finished payment. Wait until your UPI app says it was successful, then add that screenshot.",
      "wrong-amount": `We can’t see ${amount} on this screenshot. Add the payment for this order, or a clearer screenshot that shows the full amount.`,
      "wrong-payee": "We can’t see Sneha’s name or UPI ID on this screenshot. Open the payment’s details in your UPI app and take the screenshot there.",
      "too-old": `This payment${found?.paidAt ? ` (${found.paidAt.split(",")[0]})` : ""} was made before this order. Add the screenshot of the payment for this order.`,
    };
    const refused = found && refusal[found.verdict];
    if (refused) { setError(refused); return; }
    setShot({ picture, preview: URL.createObjectURL(file), reading: found, ...about });
    if (found?.verdict !== "ok") setTyping(true);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || reading) return;
    setError("");
    const typed = typing && reference ? normaliseUpiReference(reference) : "";
    if (typing && reference && !typed) { setError("A UPI reference number has 12 digits. Check it in your UPI app, or leave it empty."); return; }
    if (!shot && !typed) { setError(typing ? "Type the 12-digit reference number, or add your payment screenshot." : "Add your payment screenshot first."); return; }
    if (shot && !clear && !typed) { setError("We couldn’t read this screenshot well enough. Add a clearer one, or type the 12-digit reference number too."); return; }
    try {
      let proof = "";
      if (shot) {
        setBusy("Uploading your screenshot…");
        const image = await screenshotToWebp(shot.picture);
        if (!image) throw new Error("This screenshot couldn’t be prepared on your phone. Try another one, or remove it and type the reference number.");
        const path = `${orderId}/${Date.now()}.webp`;
        const { error: uploadError } = await createClient().storage.from("payment-proofs").upload(path, image, { contentType: "image/webp", upsert: false });
        if (uploadError) throw new Error("Your screenshot could not be uploaded. Check your connection and try again.");
        proof = path;
      }
      setBusy("Saving…");
      const read = shot?.reading;
      const response = await fetch(`/api/orders/${orderId}/payment`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
        reference: typed || read?.reference || "", proof, fingerprint: shot?.fingerprint ?? "",
        reading: shot && { app: read?.app, amountSeen: read?.amountSeen, payeeSeen: read?.payeeSeen, paidAt: read?.paidAt, oddTime: read?.oddTime, editor: shot.editor, referenceRead: !typed && Boolean(read?.reference) },
      }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Your payment details could not be saved.");
      rememberScreenshot(orderId, shot?.picture ?? null);
      router.refresh();
      // The payment card is replaced by the receipt at the top; take the customer there.
      window.scrollTo({ top: 0, behavior: "auto" });
    } catch (cause) {
      setError(cause instanceof Error && !(cause instanceof TypeError || cause instanceof SyntaxError) ? cause.message : "Please check your connection and try again.");
      setBusy("");
    }
  }

  const read = shot?.reading;
  const screenshot = <>
    <label className={styles.upload} data-chosen={shot ? "true" : undefined}>
      <input type="file" accept="image/*" disabled={reading || Boolean(busy)} onChange={event => { void choose(event.currentTarget.files?.[0]); event.currentTarget.value = ""; }} />
      {/* eslint-disable-next-line @next/next/no-img-element -- a local preview of the customer's own file */}
      {shot ? <img src={shot.preview} alt="Your payment screenshot" /> : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="9" cy="10" r="1.8" /><path d="m21 16-5-5-8 8" strokeLinejoin="round" /></svg>}
      <span role="status"><strong>{reading ? "Checking your screenshot…" : clear ? "Screenshot checked" : shot ? "We couldn’t read this clearly" : "Add payment screenshot"}</strong>{reading ? "This takes a few seconds and happens on this device." : clear ? "Tap to change it" : shot ? "Add a clearer one, or type the reference number too" : "Choose it from your gallery"}</span>
    </label>
    {clear && read && <ul className={styles.found}>
      <li>{amount} paid to Sneha</li>
      {(read.paidAt || read.app) && <li>{[read.app, read.paidAt].filter(Boolean).join(", ")}</li>}
      {read.reference && <li>UPI reference {read.reference}</li>}
    </ul>}
  </>;
  const number = typing ? <label className={styles.reference}>UPI reference number{clear && <span>Optional</span>}
      <span>12 digits. Your app may call it UTR, UPI transaction ID or UPI Ref No.</span>
      <input inputMode="numeric" autoComplete="off" spellCheck={false} maxLength={16} placeholder="12 digits" value={reference} onChange={event => { setReference(event.currentTarget.value.replace(/\D/g, "").slice(0, 12)); setError(""); }} />
    </label> : !clear && <button type="button" className={styles.removeShot} onClick={() => setTyping(true)}>No screenshot? Type the reference number</button>;

  return <form onSubmit={submit} id="paid" className={styles.proof} noValidate>
    <h3>{phoneQr ? "Paid? Send the reference number" : "Paid? Add the screenshot"}</h3>
    {phoneQr ? <p className={styles.proofHint}>It’s in your UPI app, on the payment’s details. Would you rather send a screenshot? <button type="button" className={styles.inlineButton} aria-expanded={showPhone} onClick={() => setShowPhone(!showPhone)}>Open this order on your phone</button> and add it there.</p>
      : <p className={styles.proofHint}>From Google Pay, PhonePe, Paytm, CRED or any UPI app. It should show {amount}, Sneha’s name and that the payment went through.</p>}
    {/* eslint-disable-next-line @next/next/no-img-element -- made on the server for this order */}
    {phoneQr && showPhone && <p className={styles.phoneQr}><img src={phoneQr} alt="QR code that opens this order" width="150" height="150" /><span>Scan this with your phone’s camera. It opens this order and doesn’t take a payment.</span></p>}
    {phoneQr ? <>{number}<p className={styles.orLine}>or</p>{screenshot}</> : <>{screenshot}{number}</>}
    {error && <p role="alert" className={styles.error}>{error}</p>}
    <button type="submit" className={styles.primary} disabled={Boolean(busy) || reading}>{busy || "I’ve paid, send to Sneha"}</button>
  </form>;
}
