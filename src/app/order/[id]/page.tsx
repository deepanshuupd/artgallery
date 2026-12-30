import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { brand } from "@/lib/brand";
import { orderLabel } from "@/lib/checkout";
import { getCustomerOrder, type CustomerOrder } from "@/lib/orders";
import { getUpiApps, getUpiPayee } from "@/lib/payment";
import { getLinkQrPng, getUpiQrPng, getUpiQrSvg } from "@/lib/payment-qr";
import { createWhatsAppLink, formatOrderAmount } from "@/lib/whatsapp";
import { checkoutEnabled, shopOrdering, shopUpi } from "@/data/shop-ordering";
import { getSiteUrl } from "@/lib/site";
import { OrderReceipt } from "@/components/checkout/order-receipt";
import { CheckoutHeader } from "@/components/checkout/checkout-header";
import { PayByUpi } from "@/components/checkout/pay-by-upi";
import { TrackPendingOrder } from "@/components/checkout/pending-order-note";
import { PaymentReferenceForm } from "@/components/checkout/payment-reference-form";
import styles from "@/components/checkout/checkout.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your order", robots: { index: false, follow: false } };

const when = (value: string) => value ? new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date(value)) : "";

type Props = { params: Promise<{ id: string }> };

const statusText: Record<CustomerOrder["status"], { label: string; tone?: "waiting" | "stopped" }> = {
  awaiting_payment: { label: "Waiting for payment", tone: "waiting" },
  payment_submitted: { label: "Payment being checked", tone: "waiting" },
  confirmed: { label: "Confirmed" },
  dispatched: { label: "Dispatched" },
  delivered: { label: "Delivered" },
  cancelled: { label: "Cancelled", tone: "stopped" },
};

export default async function OrderPage({ params }: Props) {
  if (!checkoutEnabled) notFound();
  const { id } = await params;
  const order = await getCustomerOrder(id);
  if (!order) notFound();

  const label = orderLabel(order.number);
  const payee = getUpiPayee();
  const note = `${brand.name} ${label}`;
  const qr = order.status === "awaiting_payment" && payee ? await getUpiQrSvg(order.total, note) : "";
  // UPI apps limit a QR picked from the gallery to ₹2,000 when the ID is a personal one.
  const qrPng = qr && (shopUpi.merchant || order.total <= 2000) ? await getUpiQrPng(order.total, note) : undefined;
  const apps = getUpiApps((await headers()).get("user-agent"));
  const missing = order.status === "awaiting_payment" && order.paymentProblem;
  const status = missing ? { label: "Payment not found yet", tone: "stopped" as const } : statusText[order.status];
  const help = createWhatsAppLink(`Hi Sneha, this is about my ${brand.name} order ${label} (${formatOrderAmount(order.total)}).`);

  const link = `${getSiteUrl()}/order/${id}`;
  const confirmed = ["confirmed", "dispatched", "delivered"].includes(order.status);
  const receipt = order.status === "payment_submitted" || confirmed ? {
    id, label, confirmed, statusLabel: confirmed ? "Payment received, order confirmed" : "Payment being checked", placed: when(order.createdAt), sent: when(order.paymentSubmittedAt),
    confirmedOn: when(order.confirmedAt), reference: order.upiReference, name: order.customerName, place: `${order.city} ${order.pincode}`,
    items: order.items.map(item => ({ name: item.name.trim(), quantity: item.quantity, amount: Math.round(item.price * 100) * item.quantity / 100 })),
    subtotal: order.subtotal, discount: order.discount, delivery: order.delivery, total: order.total, qr: await getLinkQrPng(link), link,
  } : null;

  return <><CheckoutHeader current={order.status === "awaiting_payment" ? 3 : order.status === "cancelled" ? 0 : 4} back={order.status === "awaiting_payment" ? undefined : { href: "/collection", label: "Shop" }} /><main className={`heritage-shell ${styles.page}`}>
    <TrackPendingOrder id={id} label={label} total={order.total} state={order.status === "awaiting_payment" ? "unpaid" : order.status === "cancelled" || order.status === "delivered" ? "over" : "sent"} />
    <div className={styles.intro}>
      <p className="craft-eyebrow">Order {label}{order.status === "awaiting_payment" && !missing && " is saved"}</p>
      <h1>{missing ? "Please check your payment" : order.status === "awaiting_payment" ? `Pay ${formatOrderAmount(order.total)} and it’s yours` : `Thank you, ${order.customerName.split(" ")[0]}.`}</h1>
      <p className={styles.status} data-tone={status.tone}>{status.label}</p>
    </div>
    <div className={styles.layout}>
      <div className={styles.main}>
        {missing && <section className={styles.problem} role="alert">
          <h2>Sneha couldn’t find your payment yet</h2>
          <p>If money left your account, <strong>please don’t pay again</strong>. Open the payment in your UPI app, check that it went to Sneha, and send its screenshot once more below. Or <a href={help} target="_blank" rel="noopener noreferrer">message Sneha on WhatsApp</a>.</p>
        </section>}
        {order.status === "awaiting_payment" && <section className={styles.card} aria-labelledby="pay-title">
          <h2 id="pay-title">{missing ? "Send your payment again" : "Pay by UPI"}</h2>
          {missing ? <p className={styles.help}>Your bank returned the money, or you never paid? <Link prefetch={false} href={`/pay?amount=${order.total}`}>Pay {formatOrderAmount(order.total)} here</Link>, then come back with the new screenshot.</p>
            : payee ? <PayByUpi payee={payee} total={order.total} label={label} apps={apps} qrSvg={qr} qrPng={qrPng} />
            : <p className={styles.help}>Sneha will share the UPI details for this order on WhatsApp.</p>}
          <PaymentReferenceForm orderId={id} total={order.total} orderedAt={Date.parse(order.createdAt)} phoneQr={apps.length ? undefined : await getLinkQrPng(link)} />
          <p className={styles.help}>Your order is saved, so you can come back to this page. Paid but stuck? <a href={help} target="_blank" rel="noopener noreferrer">Send Sneha the screenshot on WhatsApp</a> with order number {label}.</p>
        </section>}

        {order.status === "payment_submitted" && <section className={styles.done} aria-labelledby="received-title">
          <h2 id="received-title">Your order {label} is placed</h2>
          <ol className={styles.progress}>
            <li data-done><div><strong>Order saved</strong><small>{when(order.createdAt)}</small></div></li>
            <li data-done><div><strong>Payment details sent</strong><small>{order.upiReference ? `UPI reference ${order.upiReference}` : "Your screenshot"}, {when(order.paymentSubmittedAt)}</small></div></li>
            <li><div><strong>Sneha checks the money</strong><small>She looks for {formatOrderAmount(order.total)} in her UPI app, then confirms and messages you on WhatsApp.</small></div></li>
            <li><div><strong>Your parcel goes out</strong><small>{shopOrdering.dispatch}</small></div></li>
          </ol>
        </section>}

        {["confirmed", "dispatched", "delivered"].includes(order.status) && <section className={styles.done} aria-labelledby="progress-title">
          <h2 id="progress-title">{order.status === "confirmed" ? "Your order is confirmed" : order.status === "dispatched" ? "Your order is on its way" : "Your order has been delivered"}</h2>
          <p>{order.status === "confirmed" ? shopOrdering.dispatch : order.status === "dispatched" ? <>Sneha has handed your parcel to {order.courier || "the courier"}.{order.trackingNumber && <> Tracking number: <strong className={styles.tracking}>{order.trackingNumber}</strong></>}</> : "We hope you love it. If anything arrived damaged, see our returns and damage support."}</p>
        </section>}

        {receipt && <OrderReceipt receipt={receipt} />}
        {receipt && <section className={styles.again} aria-labelledby="again-title">
          <h2 id="again-title">Come back any time</h2>
          <p>There’s no account to log in to. Scan the code on your receipt, or open <Link prefetch={false} href="/track">Track your order</Link> and enter <strong>{label}</strong> with your mobile number.</p>
        </section>}
        {receipt && <p className={styles.help}>Something wrong with this order? <a href={help} target="_blank" rel="noopener noreferrer">Message Sneha on WhatsApp</a>.</p>}

        {order.status === "cancelled" && <section className={styles.done} aria-labelledby="cancelled-title">
          <h2 id="cancelled-title">This order was cancelled</h2>
          <p>If you have paid and have a question about it, message Sneha with the order number.</p>
          <a className={styles.secondary} href={help} target="_blank" rel="noopener noreferrer">Message Sneha on WhatsApp</a>
        </section>}
      </div>

      <aside className={styles.summary} aria-labelledby="order-summary-title">
        <h2 id="order-summary-title">Order {label}</h2>
        <ul className={styles.lines}>{order.items.map(item => <li key={item.productId}>
          <span>{item.name.trim()}<small>{item.quantity} × {formatOrderAmount(item.price)}</small>{item.request && <small>Request: {item.request}</small>}</span>
          <strong>{formatOrderAmount(Math.round(item.price * 100) * item.quantity / 100)}</strong>
        </li>)}</ul>
        <dl>
          <div><dt>Products</dt><dd>{formatOrderAmount(order.subtotal)}</dd></div>
          {order.discount > 0 && <div className={styles.saving}><dt>Follower discount</dt><dd>−{formatOrderAmount(order.discount)}</dd></div>}
          <div><dt>Delivery</dt><dd>{order.delivery ? formatOrderAmount(order.delivery) : "Free"}</dd></div>
          <div className={styles.total}><dt>Total</dt><dd>{formatOrderAmount(order.total)}</dd></div>
        </dl>
        <p className={styles.note}>Delivering to {order.customerName}, {order.city} {order.pincode}.</p>
        {order.items.some(item => item.request) && <p className={styles.note}>{shopOrdering.personalisation}</p>}
        <p className={styles.note}><Link prefetch={false} href="/shipping-policy">Delivery</Link> · <Link prefetch={false} href="/returns-policy">Returns & damage</Link></p>
      </aside>
    </div>
  </main></>;
}
