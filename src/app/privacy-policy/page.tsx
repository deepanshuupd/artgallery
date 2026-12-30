import Link from "next/link";

import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { pageMetadata } from "@/lib/seo";
import { createWhatsAppLink } from "@/lib/whatsapp";
import forest from "@/components/products/forest-storefront.module.css";
import styles from "./privacy-policy.module.css";

export const metadata = pageMetadata({
  title: "Privacy: How We Use Your Details", path: "/privacy-policy",
  description: "What KumaonRang saves when you order or start checkout, why, who sees it, how long it is kept, and how to ask Sneha to change or delete it.",
});

// Every line here describes what the code does. If one of these changes, change the page too: the 90 days
// (checkout_leads migration), the services (Vercel, Supabase, Gmail), what checkout asks for, and analytics.
export default function PrivacyPolicyPage() {
  return <main className={forest.surface}><div className={`store-page heritage-shell ${forest.shopShell} ${styles.page}`}>
    <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Privacy", href: "/privacy-policy" }]} />
    <header className={`store-heading ${forest.shopHeading}`}><div className={forest.headingCopy}><p className="craft-eyebrow">Privacy</p><h1>Your details, and what we do with them</h1><p>KumaonRang is Sneha’s small shop in Pithoragarh. We ask only for what we need to make, pack and send your order. We don’t sell your details.</p></div></header>

    <section className="store-editorial" aria-labelledby="unfinished-title"><h2 id="unfinished-title">If you start checkout and don’t finish</h2>
      <p>Once you type your name and mobile number at checkout, we save what you’ve filled in and what’s in your cart, even before you place the order. If you stop there, Sneha may message you on WhatsApp to ask if you need help.</p>
      <p>If you place the order, this saved copy is deleted. If you don’t, we clear it after about 90 days. Don’t want a message, or want it gone sooner? Just tell us.</p></section>

    <section className="store-editorial" aria-labelledby="order-title"><h2 id="order-title">When you order</h2>
      <p>We keep:</p>
      <ul>
        <li>your name, mobile number and delivery address, and your email if you give it</li>
        <li>what you ordered, with any names, wording, dates or notes you add</li>
        <li>your payment screenshot or UPI reference number, so Sneha can check the payment</li>
        <li>your Instagram username, if you use the follower discount</li>
      </ul>
      <p>You pay in your own UPI app. We never see your UPI PIN, and we never ask for it.</p>
      <p>We keep order details for as long as we need them to deliver your order, help if something goes wrong, and keep the shop’s accounts.</p></section>

    <section className="store-editorial" aria-labelledby="who-title"><h2 id="who-title">Who sees them</h2>
      <p>Sneha, who runs the shop. The courier gets your name, address and mobile number to bring your parcel.</p>
      <p>The website also runs on other companies’ services: Vercel runs the site, Supabase stores the orders, and Gmail sends order emails. They hold this information for us, and some of it is kept outside India. Our order database is in Japan.</p>
      <p>If you write to us on WhatsApp or Instagram, their own privacy rules apply there too.</p></section>

    <section className="store-editorial" aria-labelledby="browsing-title"><h2 id="browsing-title">When you’re only looking around</h2>
      <p>We count visits and check how fast pages load, using Vercel’s tools. We use this to see which pages people visit, not to work out who you are. There are no advertising cookies here.</p>
      <p>Your cart is remembered on your own phone or computer. Clearing your browser’s data for this site removes it.</p>
      <p>To stop spam orders, we also keep a scrambled code made from your internet address, not the address itself.</p></section>

    <section className="store-editorial" aria-labelledby="ask-title"><h2 id="ask-title">See, correct or delete your details</h2>
      <p>Message Sneha from the mobile number you used, and she’ll show you what we have, correct it or delete it. If we have to keep something, such as a payment record, she’ll tell you why.</p>
      <div className="craft-actions"><a className="craft-button" href={createWhatsAppLink("Hi Sneha, I have a question about the details KumaonRang has saved about me.")} target="_blank" rel="noopener noreferrer">Ask on WhatsApp<span className="sr-only"> (opens in a new tab)</span></a><Link prefetch={false} href="/contact" className="craft-text-link">Contact KumaonRang</Link></div></section>
    <p className={styles.updated}>Last updated on <time dateTime="2026-12-31">31 December 2026</time>. If we change what we save, we’ll change this page too.</p>
  </div></main>;
}
