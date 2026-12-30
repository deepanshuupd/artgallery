import { createClient } from "@supabase/supabase-js";
import type { Product } from "@/types/product";
import { CartValidationError } from "./cart-quote";
import { priceCheckout, type CheckoutRequest } from "./checkout";
import { orderSecret } from "./order-secret";
import { parsePaymentReading, type PaymentReading } from "./payment-reading";

// Orders go through security-definer database functions (see the secure_orders migration):
// the database re-prices every item itself, and takes orders only with this server's secret.
export function orderDatabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || url.includes("YOUR_PROJECT_ID")) throw new Error("Orders are not configured.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

/** The database's own messages (raised as P0001) are written for customers; anything else is not. */
function orderError(error: { code?: string; message?: string }) {
  return error.code === "P0001" && error.message ? new CartValidationError(error.message) : new Error(error.message || "Order failed");
}

export const validOrderId = (value: unknown): value is string =>
  typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

export async function placeOrder(request: CheckoutRequest, products: Product[], source = "") {
  // Friendly checks first (minimums, stock). The database then prices the order itself,
  // and the order page shows its total, so a just-changed price can't be under-charged.
  const priced = priceCheckout(request.items, products, Boolean(request.instagram));
  const { customer } = request;
  const { data, error } = await orderDatabase().rpc("place_order", {
    p_items: request.items.map(({ productId, quantity, request }) => ({ productId, quantity, request })),
    p_customer: { name: customer.name, phone: customer.phone, email: customer.email, address: customer.address, city: customer.city,
      state: customer.state, pincode: customer.pincode, occasionDate: customer.occasionDate, notes: customer.notes, instagram: request.instagram,
      requestKey: request.requestKey, source },
    p_secret: orderSecret(),
  });
  if (error) throw orderError(error);
  const order = (data as { id: string; number: number; total: number }[] | null)?.[0];
  if (!order) throw new Error("Order was not created");
  return { id: order.id, number: order.number, total: Number(order.total), items: priced.items };
}

const text = (value: unknown) => value == null ? "" : String(value);

export type CustomerOrder = {
  number: number; status: "awaiting_payment" | "payment_submitted" | "confirmed" | "dispatched" | "delivered" | "cancelled";
  createdAt: string; customerName: string; city: string; pincode: string; paymentSubmitted: boolean;
  items: { productId: string; name: string; price: number; quantity: number; request: string }[];
  subtotal: number; discount: number; delivery: number; total: number;
  upiReference: string; paymentSubmittedAt: string; confirmedAt: string; /** Sneha looked and couldn't find the money. */ paymentProblem: boolean;
  courier: string; trackingNumber: string;
};

export async function getCustomerOrder(id: string): Promise<CustomerOrder | null> {
  if (!validOrderId(id)) return null;
  const { data, error } = await orderDatabase().rpc("get_order", { p_id: id });
  if (error) throw orderError(error);
  const row = (data as Record<string, unknown>[] | null)?.[0];
  if (!row) return null;
  return {
    number: Number(row.number), status: row.status as CustomerOrder["status"], createdAt: String(row.created_at),
    customerName: String(row.customer_name), city: String(row.city), pincode: String(row.pincode), paymentSubmitted: Boolean(row.payment_submitted),
    items: (row.items as CustomerOrder["items"]).map(item => ({ ...item, price: Number(item.price), quantity: Number(item.quantity) })),
    subtotal: Number(row.subtotal), discount: Number(row.discount ?? 0), delivery: Number(row.delivery), total: Number(row.total),
    upiReference: text(row.upi_reference), paymentSubmittedAt: text(row.payment_submitted_at), confirmedAt: text(row.confirmed_at), paymentProblem: Boolean(row.payment_problem),
    courier: text(row.courier), trackingNumber: text(row.tracking_number),
  };
}

/** The whole order, address included. Only for messages the server sends itself, never for a page. */
export type FullOrder = CustomerOrder & { id: string; phone: string; email: string; address: string; state: string; occasionDate: string; notes: string; instagram: string; paymentProof: string;
  reading: PaymentReading | null; adminNote: string; /** The last status Sneha opened a message about. */ customerTold: string };

export function fullOrder(row: Record<string, unknown>): FullOrder {
  return {
    id: String(row.id), number: Number(row.number), status: row.status as CustomerOrder["status"], createdAt: String(row.created_at),
    customerName: String(row.customer_name), phone: String(row.phone), email: text(row.email), address: String(row.address), city: String(row.city), state: String(row.state), pincode: String(row.pincode),
    occasionDate: text(row.occasion_date), notes: text(row.notes), instagram: text(row.instagram_handle),
    items: (row.items as CustomerOrder["items"]).map(item => ({ ...item, price: Number(item.price), quantity: Number(item.quantity) })),
    subtotal: Number(row.subtotal), discount: Number(row.discount ?? 0), delivery: Number(row.delivery), total: Number(row.total),
    paymentSubmitted: Boolean(row.upi_reference || row.payment_proof), upiReference: text(row.upi_reference), paymentProof: text(row.payment_proof),
    paymentSubmittedAt: text(row.payment_submitted_at), confirmedAt: text(row.confirmed_at), paymentProblem: Boolean(row.payment_problem),
    courier: text(row.courier), trackingNumber: text(row.tracking_number), reading: parsePaymentReading(row.payment_reading), adminNote: text(row.admin_note), customerTold: text(row.customer_told),
  };
}

/** Finds an order from its number and the mobile number on it. `limited` means too many wrong tries. */
export async function findOrder(number: number, phone: string, source: string): Promise<{ id: string; limited: boolean }> {
  const { data, error } = await orderDatabase().rpc("find_order", { p_number: number, p_phone: phone, p_source: source, p_secret: orderSecret() });
  if (error) throw orderError(error);
  const row = (data as { id: string | null; limited: boolean }[] | null)?.[0];
  return { id: row?.id ?? "", limited: Boolean(row?.limited) };
}

export async function getFullOrder(id: string): Promise<FullOrder | null> {
  const { data, error } = await orderDatabase().rpc("get_order_for_messages", { p_id: id, p_secret: orderSecret() });
  if (error) throw orderError(error);
  const row = (data as Record<string, unknown>[] | null)?.[0];
  return row ? fullOrder(row) : null;
}

/** A screenshot's storage path: the order's own folder in the private payment-proofs bucket. */
export const validProofPath = (id: string, path: unknown): path is string =>
  typeof path === "string" && path.startsWith(`${id}/`) && /^[0-9a-f-]{36}\/\d{10,16}\.webp$/i.test(path);

/** Records the customer's screenshot, UPI reference, or both. */
export async function submitOrderPayment(id: string, payment: { reference: string; proof: string; reading: PaymentReading | null; fingerprint: string }) {
  const { data, error } = await orderDatabase().rpc("submit_order_payment", { p_id: id, p_reference: payment.reference || null, p_proof: payment.proof || null, p_reading: payment.reading, p_fingerprint: payment.fingerprint || null, p_secret: orderSecret() });
  if (error) throw orderError(error);
  return String(data);
}
