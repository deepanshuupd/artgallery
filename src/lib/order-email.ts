import { createTransport } from "nodemailer";
import { getAllowedAdminEmail } from "./admin-email";
import { orderLabel } from "./checkout";
import type { FullOrder } from "./orders";
import { getSiteUrl } from "./site";
import { formatOrderAmount } from "./whatsapp";

// Order emails go out through the shop's own Gmail. Setup, once: turn on 2-Step Verification,
// create an App Password, and put both in Vercel as ORDER_EMAIL_USER and ORDER_EMAIL_PASSWORD.
// ORDER_EMAIL_TO is where Sneha's alerts go (the sending address if empty). Without them, emails are off.

export const emailConfigured = () => Boolean(process.env.ORDER_EMAIL_USER && process.env.ORDER_EMAIL_PASSWORD);

export type OrderEmail = { subject: string; text: string; html: string };

/** Sends one email, trying twice. Never throws: an order must not fail because an email did. */
export async function sendOrderEmail(to: string, email: OrderEmail) {
  if (!emailConfigured() || !to) return false;
  const user = process.env.ORDER_EMAIL_USER!.trim(), port = Number(process.env.ORDER_EMAIL_PORT) || 465;
  const transport = createTransport({
    host: process.env.ORDER_EMAIL_HOST || "smtp.gmail.com", port, secure: port === 465,
    // Any other port must switch to an encrypted connection before the password is sent.
    requireTLS: port !== 465 && process.env.ORDER_EMAIL_HOST !== "127.0.0.1",
    // Google shows App Passwords with spaces.
    auth: { user, pass: process.env.ORDER_EMAIL_PASSWORD!.replace(/\s/g, "") },
    connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 12000,
  });
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      await transport.sendMail({ from: { name: "KumaonRang", address: user }, to, ...email });
      return true;
    } catch (error) {
      // The code only: messages from mail servers can repeat addresses.
      console.error("Order email was not sent", attempt, (error as { code?: string }).code ?? "unknown");
    }
  }
  return false;
}

export const shopEmail = () => process.env.ORDER_EMAIL_TO?.trim() || process.env.ORDER_EMAIL_USER?.trim() || getAllowedAdminEmail();

const escape = (value: string) => value.replace(/[&<>"']/g, char => `&#${char.charCodeAt(0)};`);
type Row = [label: string, value: string];

function compose(subject: string, intro: string, rows: Row[], action: { label: string; url: string }, footer = ""): OrderEmail {
  const text = [intro, "", ...rows.map(([label, value]) => `${label}: ${value}`), "", `${action.label}: ${action.url}`, ...(footer ? ["", footer] : [])].join("\n");
  const html = `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:24px;background:#fffbf2;color:#244d40">
<p style="font-size:20px;font-weight:bold;margin:0 0 12px;color:#a84530">KumaonRang</p>
<p style="font-size:16px;line-height:1.5;margin:0 0 16px">${escape(intro)}</p>
<table style="width:100%;border-collapse:collapse;font-size:14px;line-height:1.5">${rows.map(([label, value]) => `<tr><td style="padding:8px 12px 8px 0;border-top:1px solid #ddcfb9;color:#756a58;vertical-align:top;white-space:nowrap">${escape(label)}</td><td style="padding:8px 0;border-top:1px solid #ddcfb9">${escape(value).replace(/\n/g, "<br>")}</td></tr>`).join("")}</table>
<p style="margin:22px 0"><a href="${escape(action.url)}" style="display:inline-block;padding:13px 22px;border-radius:4px;background:#244d40;color:#fff8e9;font-weight:bold;text-decoration:none">${escape(action.label)}</a></p>
${footer ? `<p style="font-size:12px;line-height:1.6;color:#626d5f;margin:0">${escape(footer)}</p>` : ""}</div>`;
  return { subject: subject.replace(/\s+/g, " ").slice(0, 150), text, html };
}

const money = (order: FullOrder): Row => ["Total", `${formatOrderAmount(order.total)} (products ${formatOrderAmount(order.subtotal)}${order.discount ? `, follower price −${formatOrderAmount(order.discount)}` : ""}, delivery ${order.delivery ? formatOrderAmount(order.delivery) : "free"})`];

/** Everything Sneha needs to pack and send the order, for her inbox only. */
export function shopOrderEmail(order: FullOrder): OrderEmail {
  const label = orderLabel(order.number), amount = formatOrderAmount(order.total), paid = order.status === "payment_submitted";
  const rows: Row[] = [
    ["Order", label],
    ["Pieces", order.items.map(item => `${item.quantity} × ${item.name.trim()}${item.request ? `\n   Request: ${item.request}` : ""}`).join("\n")],
    money(order),
    ...(paid ? [["UPI reference", order.upiReference || "Not on the screenshot"], ...(order.reading?.paidAt ? [["Paid", [order.reading.app, order.reading.paidAt].filter(Boolean).join(", ")]] as Row[] : []), ["Screenshot", order.paymentProof ? "Uploaded, open the order to see it" : "Not added"]] as Row[] : []),
    ["Customer", `${order.customerName}\n+91 ${order.phone}${order.email ? `\n${order.email}` : ""}`],
    ["Deliver to", `${order.address}\n${order.city}, ${order.state} ${order.pincode}`],
    ...(order.occasionDate ? [["Needed by", order.occasionDate]] as Row[] : []),
    ...(order.notes ? [["Note", order.notes]] as Row[] : []),
    ...(order.instagram ? [["Follower price", `Check that @${order.instagram} follows you`]] as Row[] : []),
  ];
  return paid
    ? compose(`Check payment: ${label}, ${amount}`, `${order.customerName} says they have paid ${amount}. Open PhonePe and find this payment before you confirm.`, rows,
        { label: "Open orders", url: `${getSiteUrl()}/admin/orders` }, "These details come from the customer. Only the money in PhonePe proves the payment.")
    : compose(`New order ${label}, ${amount} (not paid yet)`, "A new order is saved and waiting for payment. You will get another email when the customer sends the payment details.", rows,
        { label: "Open orders", url: `${getSiteUrl()}/admin/orders?show=unpaid` });
}

/** For the customer, when they left an email. No free text of theirs, so it can't be used to write to strangers. */
export function customerOrderEmail(order: FullOrder): OrderEmail | null {
  const label = orderLabel(order.number), amount = formatOrderAmount(order.total);
  const rows: Row[] = [["Order", label], ["Pieces", order.items.map(item => `${item.quantity} × ${item.name.trim()}`).join("\n")], money(order), ...(order.upiReference ? [["UPI reference", order.upiReference]] as Row[] : [])];
  const action = { label: "See your order and receipt", url: `${getSiteUrl()}/order/${order.id}` };
  const footer = "Didn’t order from KumaonRang? You can ignore this email.";
  if (order.status === "payment_submitted") return compose(`We have your order ${label}`, `Your order is saved. Sneha will check that ${amount} has reached the shop, then confirm it.`, rows, action, footer);
  if (order.status === "confirmed") return compose(`Order ${label} is confirmed`, `Sneha has received ${amount} and your order is confirmed.`, rows, action, footer);
  if (order.status === "dispatched") return compose(`Order ${label} is on its way`, `Sneha has handed your parcel to ${order.courier || "the courier"}.`, order.trackingNumber ? [...rows, ["Tracking number", order.trackingNumber]] : rows, action, footer);
  if (order.status === "awaiting_payment" && order.paymentProblem) return compose(`Please check your payment for ${label}`, `Sneha couldn’t find your payment of ${amount} yet. If money left your account, please don’t pay again: open your order and send the payment screenshot once more.`, rows, action, footer);
  return null;
}
