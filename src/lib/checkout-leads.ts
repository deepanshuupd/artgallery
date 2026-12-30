import type { Product } from "@/types/product";
import { priceCheckout, type CheckoutLead } from "./checkout";
import { orderSecret } from "./order-secret";
import { orderDatabase } from "./orders";

/** Saves or updates a checkout someone has started. False when it couldn't be kept. */
export async function saveCheckoutLead(lead: CheckoutLead, products: Product[], source = ""): Promise<boolean> {
  const priced = priceCheckout(lead.items, products, Boolean(lead.instagram));
  const { data, error } = await orderDatabase().rpc("save_checkout_lead", {
    p_key: lead.key, p_customer: { ...lead.customer, instagram: lead.instagram, source },
    p_items: priced.items.map(({ productId, name, price, quantity, request }) => ({ productId, name, price, quantity, request })),
    p_total: priced.total, p_secret: orderSecret(),
  });
  if (error) throw new Error(error.message);
  return data === true;
}

/** The order was placed, so there is nobody to remind. */
export async function finishCheckoutLead(key: string) {
  const { error } = await orderDatabase().rpc("finish_checkout_lead", { p_key: key, p_secret: orderSecret() });
  if (error) throw new Error(error.message);
}

export type SavedLead = { id: string; startedAt: string; updatedAt: string; name: string; phone: string; email: string; place: string; address: string; instagram: string;
  items: { name: string; price: number; quantity: number; request: string }[]; total: number; contactedAt: string };

const text = (value: unknown) => value == null ? "" : String(value);
export const savedLead = (row: Record<string, unknown>): SavedLead => ({
  id: text(row.id), startedAt: text(row.created_at), updatedAt: text(row.updated_at), name: text(row.customer_name), phone: text(row.phone), email: text(row.email),
  address: text(row.address), place: [text(row.city), text(row.state), text(row.pincode)].filter(Boolean).join(", "), instagram: text(row.instagram_handle),
  items: (Array.isArray(row.items) ? row.items : []).map(item => ({ name: text(item.name), price: Number(item.price), quantity: Number(item.quantity), request: text(item.request) })),
  total: Number(row.total), contactedAt: text(row.contacted_at),
});

/** One row per person, newest first, leaving out anyone who has ordered since. */
export function openLeads(leads: SavedLead[], orders: { phone: string; createdAt: string }[]): SavedLead[] {
  const seen = new Set<string>();
  return [...leads].sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt)).filter(lead => {
    if (seen.has(lead.phone)) return false;
    seen.add(lead.phone);
    return !orders.some(order => order.phone === lead.phone && Date.parse(order.createdAt) >= Date.parse(lead.startedAt));
  });
}
