import { orderLabel } from "./checkout";
import { getSiteUrl } from "./site";
import { formatOrderAmount } from "./whatsapp";

type MessageOrder = {
  id: string; number: number; total: number; customerName: string; status: string; paymentProblem?: boolean;
  items?: { name: string; quantity: number }[]; upiReference?: string; courier?: string; trackingNumber?: string;
};

/** What the customer should know now. When it differs from the last message Sneha opened, they haven't been told. */
export const newsFor = (order: { status: string; paymentProblem?: boolean }) =>
  order.status === "awaiting_payment" ? (order.paymentProblem ? "not_found" : "") : ["confirmed", "dispatched"].includes(order.status) ? order.status : "";

/** The WhatsApp message Sneha is most likely to need next, ready to edit and send herself. */
export function orderMessage(order: MessageOrder): { action: string; text: string } {
  const label = orderLabel(order.number), amount = formatOrderAmount(order.total);
  const link = `${getSiteUrl()}/order/${order.id}`;
  const hello = `Hi ${order.customerName.trim().split(/\s+/)[0]}, this is Sneha from KumaonRang.`;
  const pieces = order.items?.map(item => `${item.quantity} × ${item.name.trim()}`).join("\n");
  switch (order.status) {
    case "awaiting_payment": if (order.paymentProblem) return { action: "Ask them on WhatsApp", text: `${hello} I couldn’t find ${amount} for order ${label} in my account yet. If money left your account, please don’t pay again. Could you open the payment in your UPI app and send its screenshot here: ${link}` };
      return { action: "Send payment link", text: `${hello} Your order ${label} is saved. The total is ${amount}, delivery included. You can pay by UPI here: ${link}\n\nIf anything is stopping you, just tell me here.` };
    case "payment_submitted": return { action: "Say you’re checking", text: `${hello} Thank you for order ${label}. I am checking your payment of ${amount} and will message you once it is matched.` };
    case "confirmed": return { action: "Send confirmation on WhatsApp", text: [`${hello} I have received your payment of ${amount}, and your order *${label}* is confirmed.`, pieces, order.upiReference && `UPI reference: ${order.upiReference}`, `Your receipt and order status:\n${link}`, "I’ll message you here again when I send it."].filter(Boolean).join("\n\n") };
    case "dispatched": return { action: "Send dispatch message on WhatsApp", text: [`${hello} Your order *${label}* is on its way${order.courier ? ` with ${order.courier}` : ""}.`, order.trackingNumber && `Tracking number: ${order.trackingNumber}`, `Your order status:\n${link}`].filter(Boolean).join("\n\n") };
    default: return { action: "WhatsApp", text: `${hello} This is about your order ${label}.` };
  }
}

/** For someone who filled in checkout but didn't place the order. Their cart is still on their phone. */
export function leadMessage(lead: { name: string; items: { name: string; quantity: number }[]; total: number }): string {
  const pieces = lead.items.map(item => `${item.quantity} × ${item.name.trim()}`).join("\n");
  return `Hi ${lead.name.trim().split(/\s+/)[0]}, this is Sneha from KumaonRang. I saw you had started an order on my website:\n\n${pieces}\nTotal: ${formatOrderAmount(lead.total)}, delivery included\n\nDid something get stuck, or do you have a question? You can finish it here: ${getSiteUrl()}/cart\n\nOr just tell me here and I’ll help.`;
}

/** What to do next with an order, as one button. */
export const nextStep: Record<string, { status: string; label: string } | undefined> = {
  awaiting_payment: { status: "confirmed", label: "Money received, confirm" },
  payment_submitted: { status: "confirmed", label: "Money received, confirm" },
  confirmed: { status: "dispatched", label: "Mark as sent" },
  dispatched: { status: "delivered", label: "Mark as delivered" },
};
