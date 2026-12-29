"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import styles from "./checkout.module.css";

export function TrackOrderForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function find(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ number: form.get("number"), phone: form.get("phone") }) });
      const result = await response.json();
      if (response.ok) { router.push(`/order/${result.id}`); return; }
      setError(result.error || "We couldn’t look this up just now. Please try again.");
    } catch { setError("Please check your connection and try again."); }
    setBusy(false);
  }

  return <form className={`${styles.form} ${styles.track}`} onSubmit={find}>
    <div className={styles.fields}>
      <label>Order number<input name="number" required autoComplete="off" autoCapitalize="characters" maxLength={12} placeholder="KR-1001" onChange={() => setError("")} /></label>
      <label>Mobile number<input name="phone" required type="tel" inputMode="tel" autoComplete="tel-national" maxLength={16} placeholder="The one you ordered with" onChange={() => setError("")} /></label>
    </div>
    {error && <p role="alert" className={styles.error}>{error}</p>}
    <button type="submit" className={styles.primary} disabled={busy}>{busy ? "Finding your order…" : "See my order"}</button>
  </form>;
}
