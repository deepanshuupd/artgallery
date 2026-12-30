"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { isAdminEmail } from "@/lib/admin-email";
import { customerOrderEmail, sendOrderEmail, shopEmail } from "@/lib/order-email";
import { newsFor } from "@/lib/order-messages";
import { fullOrder } from "@/lib/orders";
import { createClient } from "@/lib/supabase/server";

const statuses = ["awaiting_payment", "payment_submitted", "confirmed", "dispatched", "delivered", "cancelled"] as const;
const unpaid = ["awaiting_payment", "payment_submitted"], paid = ["confirmed", "dispatched", "delivered"];

async function adminDatabase() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !isAdminEmail(user?.email)) throw new Error("Admin access is required.");
  return supabase;
}

/** Moves an order along and keeps a private note. RLS also limits this to the shop admin. */
export async function updateOrder(formData: FormData) {
  const supabase = await adminDatabase();
  const id = String(formData.get("id") ?? ""), from = String(formData.get("from") ?? "");
  const wanted = String(formData.get("status") ?? "");
  const notFound = wanted === "not_found", status = notFound ? "awaiting_payment" : wanted;
  const note = String(formData.get("admin_note") ?? "").trim().slice(0, 1000);
  const show = /^[a-z_]{2,20}$/.test(String(formData.get("show"))) ? String(formData.get("show")) : "";
  const back = (more: string) => `/admin/orders?${show ? `show=${show}&` : ""}${more}`;
  const known = (value: string) => (statuses as readonly string[]).includes(value);
  if (!/^[0-9a-f-]{36}$/i.test(id) || !known(status) || !known(from)) throw new Error("Invalid order update.");
  // Money is confirmed only by someone saying they saw it, never by a stray tap.
  if (unpaid.includes(from) && paid.includes(status) && formData.get("money_seen") !== "yes") redirect(back("problem=unchecked"));

  // The customer needs these to follow the parcel; both can be left empty.
  const courier = String(formData.get("courier") ?? "").replace(/\s+/g, " ").trim().slice(0, 60), tracking = String(formData.get("tracking_number") ?? "").replace(/\s/g, "").toUpperCase();
  if (tracking && !/^[A-Z0-9-]{4,40}$/.test(tracking)) redirect(back("problem=tracking"));

  // Clearing the reference lets the customer send the right one, and frees it if it belonged to someone else.
  const change = { status, admin_note: note || null, ...(notFound ? { payment_problem: true, upi_reference: null, payment_proof: null, payment_reading: null, proof_fingerprint: null } : paid.includes(status) ? { payment_problem: false } : {}), ...(formData.has("courier") ? { courier: courier.length > 1 ? courier : null, tracking_number: tracking || null } : {}),
    // Coming back to an earlier step means the customer has to hear about the next one again.
    ...(status !== from ? { customer_told: null } : {}) };
  // Only if the order is still as it was on screen: a customer may have sent something since.
  const { data, error } = await supabase.from("orders").update(change).eq("id", id).eq("status", from).select("*");
  if (error) throw new Error("The order could not be updated.");
  if (!data?.length) redirect(back("problem=changed"));
  if (status !== from) {
    const order = fullOrder(data[0]), email = order.email ? customerOrderEmail(order) : null;
    if (email) after(() => sendOrderEmail(order.email, email));
  }
  revalidatePath("/admin/orders");
  revalidatePath(`/order/${id}`);
  // Straight on to telling the customer, while it is on her mind.
  if (status !== from) redirect(back(`done=${id}`));
}

/** Remembers that Sneha opened the message about this step. WhatsApp can't tell us whether she pressed send. */
export async function markTold(id: string, news: string) {
  const supabase = await adminDatabase();
  if (!/^[0-9a-f-]{36}$/i.test(id) || !["not_found", "confirmed", "dispatched"].includes(news)) return;
  const { data } = await supabase.from("orders").select("*").eq("id", id);
  const order = data?.[0];
  if (!order || newsFor({ status: order.status, paymentProblem: order.payment_problem }) !== news) return;
  await supabase.from("orders").update({ customer_told: news }).eq("id", id).eq("status", order.status);
  revalidatePath("/admin/orders");
}

/** Remembers that Sneha opened the message to someone who didn't finish checkout. */
export async function markLeadContacted(id: string) {
  const supabase = await adminDatabase();
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  await supabase.from("checkout_leads").update({ contacted_at: new Date().toISOString() }).eq("id", id);
  revalidatePath("/admin/orders");
}

export async function deleteLead(formData: FormData) {
  const supabase = await adminDatabase();
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error("Invalid request.");
  const { error } = await supabase.from("checkout_leads").delete().eq("id", id);
  if (error) throw new Error("It could not be removed.");
  revalidatePath("/admin/orders");
}

/** Lets Sneha see for herself that order emails arrive. */
export async function sendTestEmail() {
  await adminDatabase();
  const sent = await sendOrderEmail(shopEmail(), { subject: "KumaonRang order emails are working", text: "This is a test. New orders and payments will arrive like this.", html: "<p>This is a test. New orders and payments will arrive like this.</p>" });
  redirect(`/admin/orders?email=${sent ? "sent" : "failed"}`);
}
