import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TrackOrderForm } from "@/components/checkout/track-order-form";
import { checkoutEnabled } from "@/data/shop-ordering";
import { createWhatsAppLink } from "@/lib/whatsapp";
import { PendingOrderNote } from "@/components/checkout/pending-order-note";
import styles from "@/components/checkout/checkout.module.css";

export const metadata: Metadata = { title: "Track your order", description: "See the status of your KumaonRang order with your order number and mobile number.", robots: { index: false, follow: true } };

export default function TrackPage() {
  if (!checkoutEnabled) notFound();
  return <main className={`heritage-shell ${styles.page}`}>
    <div className={styles.intro}><p className="craft-eyebrow">No account needed</p><h1>Track your order</h1><p>See whether Sneha has confirmed your payment and sent your parcel, and download your receipt again.</p></div>
    <PendingOrderNote />
    <TrackOrderForm />
    <p className={styles.help}>Can’t find your order number? It’s on your receipt. You can also <a href={createWhatsAppLink("Hi Sneha, I want to check my order but I don’t have the order number.")} target="_blank" rel="noopener noreferrer">ask Sneha on WhatsApp</a>.</p>
  </main>;
}
