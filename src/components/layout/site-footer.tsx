import Link from "next/link";

import { InstagramIcon, WhatsAppIcon } from "@/components/icons";
import { brand } from "@/lib/brand";
import { collections } from "@/lib/collections";
import { checkoutEnabled } from "@/data/shop-ordering";
import { generateGeneralInquiryLink } from "@/lib/whatsapp";
import styles from "./site-footer.module.css";

const groups = [
  { title: "Shop", links: [
    ["All pieces", "/collection"],
    ...collections.map(collection => [collection.label, `/${collection.slug}`]),
    ["Hampers", "/curated-hampers"],
    ["Uttarakhand gifts", "/uttarakhand-gifts"],
    // Only the 404 page links here otherwise, so it stays all year.
    ["Diwali gifts", "/diwali-gifts"],
  ] },
  { title: "Help", links: [
    ["How to order", "/how-to-order"],
    // Orders have their own page only when they are placed on the website.
    ...(checkoutEnabled ? [["Track your order", "/track"]] : []),
    ["Delivery & dispatch", "/shipping-policy"],
    ["Returns & damage", "/returns-policy"],
    ["Privacy", "/privacy-policy"],
    ["Wedding & bulk gifts", "/bulk-orders"],
    ["Contact", "/contact"],
  ] },
  { title: "About", links: [
    ["Our Story", "/about"],
    ["Customer stories", "/customer-stories"],
    ["Aipan art guide", "/aipan-art"],
  ] },
];

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.shell}>
        <nav className={styles.groups} aria-label="Footer navigation">
          {groups.map(group => <div key={group.title}>
            <h2>{group.title}</h2>
            <ul>{group.links.map(([label, href]) => <li key={href}><Link prefetch={false} href={href}>{label}</Link></li>)}</ul>
          </div>)}
        </nav>
        <div className={styles.social}>
          <a href={generateGeneralInquiryLink()} rel="noreferrer" target="_blank"><WhatsAppIcon />WhatsApp<span className="sr-only"> (opens in a new tab)</span></a>
          <a href="https://www.instagram.com/kumaonrang/" rel="noopener noreferrer" target="_blank"><InstagramIcon />Instagram<span className="sr-only"> (opens in a new tab)</span></a>
        </div>
        <p className={styles.place}><Link prefetch={false} href="/">KumaonRang</Link>, {brand.location} · © {new Date().getFullYear()}</p>
      </div>
    </footer>
  );
}
