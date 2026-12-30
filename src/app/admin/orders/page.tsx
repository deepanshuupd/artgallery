import Link from "next/link";
import { requireAdminUser } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";
import { orderLabel } from "@/lib/checkout";
import { createWhatsAppLinkTo, formatOrderAmount } from "@/lib/whatsapp";
import { leadMessage, newsFor, nextStep, orderMessage } from "@/lib/order-messages";
import { openLeads, savedLead } from "@/lib/checkout-leads";
import { emailConfigured } from "@/lib/order-email";
import { fullOrder, type FullOrder } from "@/lib/orders";
import { deleteLead, sendTestEmail, updateOrder } from "./actions";
import { AskFirstButton, CopyButton, MessageLead, TellCustomer } from "./order-buttons";

export const dynamic = "force-dynamic";

const statusLabels: Record<string, string> = {
  awaiting_payment: "Not paid yet", payment_submitted: "Check payment", confirmed: "Pack and send",
  dispatched: "Sent", delivered: "Delivered", cancelled: "Cancelled",
};
const statusTone: Record<string, string> = {
  awaiting_payment: "bg-stone-100 text-stone-600", payment_submitted: "bg-amber-100 text-amber-800", confirmed: "bg-emerald-100 text-emerald-800",
  dispatched: "bg-sky-100 text-sky-800", delivered: "bg-stone-200 text-stone-700", cancelled: "bg-red-100 text-red-700",
};
// Left to right, the way an order moves. Waiting work is shown oldest first.
const filters = [
  { key: "check", label: "Check payment", status: "payment_submitted", oldestFirst: true, empty: "No payments to check." },
  { key: "pack", label: "Pack and send", status: "confirmed", oldestFirst: true, empty: "Nothing to pack." },
  { key: "sent", label: "Sent", status: "dispatched", oldestFirst: false, empty: "No parcels on the way." },
  { key: "unpaid", label: "Not paid yet", status: "awaiting_payment", oldestFirst: false, empty: "No unpaid orders." },
  { key: "unfinished", label: "Didn’t finish", status: "", oldestFirst: false, empty: "Nobody has left checkout half way." },
  { key: "all", label: "All", status: "", oldestFirst: false, empty: "No orders yet." },
];
const problems: Record<string, string> = {
  changed: "That order had changed since you opened the page, so nothing was saved. Check it below and try again.",
  unchecked: "Not confirmed. Find the money in PhonePe first, then tick the box on the order.",
  tracking: "Not saved. A tracking number has only letters, numbers and dashes. Check it, or leave it empty.",
};
const when = (value: string) => new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date(value));
const weekAgo = () => new Date(Date.now() - 7 * 864e5).toISOString();
const couriers = ["India Post", "DTDC", "Delhivery", "Blue Dart", "Ekart", "Trackon", "Professional Couriers"];
const trackingRules = { maxLength: 40, autoComplete: "off", autoCapitalize: "characters", pattern: "[A-Za-z0-9 \\-]{4,40}", title: "Only letters, numbers and dashes" };
const input = "mt-1 block w-full rounded-md border border-stone-300 bg-white px-3 py-2.5 text-base text-stone-800";
const main = "min-h-12 w-full rounded-md bg-emerald-800 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 sm:w-auto";

function tell(order: FullOrder) {
  const news = newsFor(order), message = orderMessage(order);
  return <TellCustomer id={order.id} news={news} told={Boolean(news) && order.customerTold === news} href={createWhatsAppLinkTo(`91${order.phone}`, message.text)} label={message.action} />;
}

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ show?: string; problem?: string; email?: string; done?: string; q?: string }> }) {
  await requireAdminUser();
  const { show: requested, problem = "", email, done = "", q = "" } = await searchParams;
  const supabase = await createClient();
  const count = (status: string) => supabase.from("orders").select("*", { count: "exact", head: true }).eq("status", status);
  const waiting = filters.filter(filter => filter.status && filter.key !== "sent");
  const results = await Promise.all(waiting.map(filter => count(filter.status)));
  const counts = Object.fromEntries(waiting.map((filter, index) => [filter.key, results[index].count ?? 0]));
  // Without a choice, open the first tab with work in it.
  const show = filters.find(filter => filter.key === requested) ?? filters.find(filter => ["check", "pack"].includes(filter.key) && counts[filter.key]) ?? filters[0];

  const wanted = q.trim().slice(0, 60), digits = wanted.replace(/^kr/i, "").replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
  let query = supabase.from("orders").select("*").order("created_at", { ascending: !wanted && show.oldestFirst }).limit(100);
  if (wanted) query = digits.length === 10 ? query.eq("phone", digits) : digits && digits.length < 10 ? query.eq("number", Number(digits)) : query.ilike("customer_name", `%${wanted.replace(/[%_\\]/g, "")}%`);
  else if (show.status) query = query.eq("status", show.status);
  const [{ data, error }, { data: recent }, { data: finished }] = await Promise.all([query,
    // Orders of the same amount can be mistaken for each other when there is no reference number.
    supabase.from("orders").select("*").in("status", ["payment_submitted", "confirmed", "dispatched"]).gte("created_at", weekAgo()).limit(300),
    /^[0-9a-f-]{36}$/i.test(done) ? supabase.from("orders").select("*").eq("id", done) : { data: null }]);
  // People who filled in checkout and left. Someone who has ordered since is not in the list.
  const { data: leadRows, error: leadError } = await supabase.from("checkout_leads").select("*").order("updated_at", { ascending: false }).limit(200);
  const { data: leadOrders } = leadRows?.length ? await supabase.from("orders").select("phone, created_at").in("phone", [...new Set(leadRows.map(row => row.phone))]) : { data: [] };
  const leads = openLeads((leadRows ?? []).map(savedLead), (leadOrders ?? []).map(row => ({ phone: String(row.phone), createdAt: String(row.created_at) })));
  counts.unfinished = leads.filter(lead => !lead.contactedAt).length;
  const showLeads = show.key === "unfinished" && !wanted;
  const orders = showLeads ? [] : (data ?? []).map(fullOrder), others = (recent ?? []).map(fullOrder), justDone = finished?.[0] ? fullOrder(finished[0]) : null;
  const untold = others.filter(order => newsFor(order) && order.customerTold !== newsFor(order) && order.id !== justDone?.id);

  // Screenshots live in a private bucket; signed links let the admin view them for an hour.
  const proofs = orders.map(order => order.paymentProof).filter(Boolean);
  const signed = new Map<string, string>();
  if (proofs.length) {
    const { data: links } = await supabase.storage.from("payment-proofs").createSignedUrls(proofs, 3600);
    links?.forEach(link => { if (link.path && link.signedUrl) signed.set(link.path, link.signedUrl); });
  }
  const hidden = (order: FullOrder, status?: string) => <>
    <input type="hidden" name="id" value={order.id} /><input type="hidden" name="from" value={order.status} /><input type="hidden" name="show" value={show.key} />
    {status && <><input type="hidden" name="status" value={status} /><input type="hidden" name="admin_note" value={order.adminNote} /></>}
  </>;

  return <div>
    <h1 className="font-serif text-3xl text-stone-900">Orders</h1>
    <form action="/admin/orders" className="mt-4 flex gap-2" role="search">
      <input name="q" defaultValue={wanted} maxLength={60} aria-label="Find an order" placeholder="Order number, mobile or name" className="min-h-11 w-full min-w-0 max-w-sm rounded-md border border-stone-300 bg-white px-3 text-base text-stone-800" />
      <button type="submit" className="min-h-11 rounded-md border border-stone-300 bg-white px-4 text-sm font-medium text-stone-800">Find</button>
    </form>
    <nav className="my-4 flex flex-wrap gap-2" aria-label="Order steps">
      {filters.map(filter => <Link key={filter.key} href={`/admin/orders?show=${filter.key}`} aria-current={!wanted && filter.key === show.key ? "page" : undefined} className={`inline-flex min-h-11 shrink-0 items-center rounded-full px-4 text-sm ${!wanted && filter.key === show.key ? "bg-stone-800 text-white" : "border border-stone-200 bg-white text-stone-600"}`}>{filter.label}{counts[filter.key] ? ` (${counts[filter.key]})` : ""}</Link>)}
    </nav>

    {problems[problem] && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{problems[problem]}</p>}
    {!emailConfigured() && <p className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">Order emails are off, so nobody is told when an order comes in. Add ORDER_EMAIL_USER and ORDER_EMAIL_PASSWORD in Vercel.</p>}
    {justDone && <section role="status" className="mb-4 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-900">
      <h2 className="font-serif text-xl">{orderLabel(justDone.number)}: {justDone.paymentProblem && justDone.status === "awaiting_payment" ? "money not found" : statusLabels[justDone.status] === "Pack and send" ? "payment confirmed" : statusLabels[justDone.status].toLowerCase()}</h2>
      {newsFor(justDone) ? <>
        <p className="mb-3 mt-1 text-sm">{justDone.customerTold === newsFor(justDone) ? `You opened the message to ${justDone.customerName}. Make sure you pressed send in WhatsApp.` : `Now tell ${justDone.customerName}. The message is already written; just press send in WhatsApp.`}</p>
        {tell(justDone)}
      </> : <p className="mt-1 text-sm">Saved.</p>}
    </section>}
    {untold.length > 0 && !wanted && <div className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"><p className="font-medium">Not told yet</p>
      <ul className="mt-1">{untold.slice(0, 8).map(order => <li key={order.id}><Link className="inline-flex min-h-9 items-center underline" href={`/admin/orders?q=${orderLabel(order.number)}`}>{orderLabel(order.number)}, {order.customerName}: {order.status === "confirmed" ? "payment confirmed" : "parcel sent"}</Link></li>)}</ul></div>}
    {error && <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">Orders could not be loaded. Refresh the page to try again.</p>}
    {showLeads && <section aria-label="Didn’t finish checkout">
      <p className="mb-4 text-sm text-stone-600">They gave their name and number at checkout but didn’t place the order. The page tells them you may message to help.</p>
      {leadError && <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">This list isn’t switched on yet. The database update for it still has to be applied.</p>}
      {!leadError && !leads.length && <p className="rounded-xl border border-stone-200 bg-white p-6 text-sm text-stone-500">{show.empty}</p>}
      <div className="grid gap-4">{leads.map(lead => <article key={lead.id} className="rounded-xl border border-stone-200 bg-white p-4 sm:p-5">
        <h2 className="font-serif text-xl text-stone-900">{lead.name} · {formatOrderAmount(lead.total)}</h2>
        <p className="text-xs text-stone-500">{when(lead.updatedAt)}{lead.contactedAt ? ` · you messaged ${when(lead.contactedAt)}` : ""}</p>
        <div className="mt-4 grid gap-4 text-sm text-stone-700 sm:grid-cols-2">
          <ul className="grid gap-1">{lead.items.map((item, index) => <li key={index}>{item.quantity} × {item.name} <span className="text-stone-500">({formatOrderAmount(item.price)})</span>{item.request && <span className="mt-1 block rounded bg-amber-50 p-2 text-amber-900">Request: {item.request}</span>}</li>)}</ul>
          <div><p><a className="underline" href={`tel:+91${lead.phone}`}>+91 {lead.phone}</a></p>{lead.email && <p className="break-all">{lead.email}</p>}<p className="mt-2">{[lead.address, lead.place].filter(Boolean).join(", ") || "No address filled in"}</p></div>
        </div>
        <div className="mt-4 flex flex-wrap gap-3 border-t border-stone-100 pt-4">
          <MessageLead id={lead.id} contacted={Boolean(lead.contactedAt)} href={createWhatsAppLinkTo(`91${lead.phone}`, leadMessage(lead))} />
          <form action={deleteLead}><input type="hidden" name="id" value={lead.id} /><AskFirstButton question={`Remove ${lead.name} from this list? This can’t be undone.`}>Remove</AskFirstButton></form>
        </div>
      </article>)}</div>
    </section>}
    {!error && !orders.length && !showLeads && <p className="rounded-xl border border-stone-200 bg-white p-6 text-sm text-stone-500">{wanted ? `No order matches “${wanted}”.` : show.empty}</p>}

    <div className="grid gap-4">{orders.map(order => {
      const label = orderLabel(order.number), amount = formatOrderAmount(order.total), next = nextStep[order.status], reading = order.reading, shot = signed.get(order.paymentProof);
      const checking = next?.status === "confirmed";
      const twins = order.status === "payment_submitted" && !order.upiReference ? others.filter(other => other.id !== order.id && other.total === order.total) : [];
      const address = [order.customerName, order.address, `${order.city}, ${order.state} ${order.pincode}`, `Mobile: ${order.phone}`].join("\n");
      return <article key={order.id} className="rounded-xl border border-stone-200 bg-white p-4 sm:p-5">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl text-stone-900">{label} · {amount}</h2>
            <p className="text-xs text-stone-500">{when(order.createdAt)}</p>
          </div>
          <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusTone[order.status] ?? ""}`}>{statusLabels[order.status] ?? order.status}</span>
        </header>

        {(order.paymentSubmittedAt || order.paymentProblem) && <section className="mt-4 rounded-lg bg-stone-50 p-3 text-sm text-stone-700" aria-label="Payment">
          {order.paymentProblem && <p className="mb-2 text-red-700">{order.paymentSubmitted ? "The money wasn’t found the first time. The customer has sent this again." : "Money not found. Waiting for the customer to check and send it again."}</p>}
          {order.paymentSubmitted && <div className="flex gap-4">
            {order.paymentProof && (shot
              ? <a href={shot} target="_blank" rel="noopener noreferrer" className="shrink-0 text-center text-xs underline">
                  {/* eslint-disable-next-line @next/next/no-img-element -- a short-lived signed link to a private file */}
                  <img src={shot} alt={`Payment screenshot for ${label}`} className="mb-1 h-36 w-20 rounded border border-stone-200 bg-white object-cover object-top" />Open
                </a>
              : <p className="w-20 shrink-0 text-xs text-amber-800">Screenshot didn’t load. Refresh.</p>)}
            <div className="min-w-0">
              <p className="font-medium text-stone-900">{order.status === "payment_submitted" ? "Look for this in PhonePe" : "Payment"}</p>
              <ul className="mt-1 grid gap-0.5">
                <li>{amount} from {order.customerName}</li>
                <li>{reading?.paidAt || `Sent to you ${when(order.paymentSubmittedAt)}`}</li>
                {reading?.app && <li>Paid with {reading.app}</li>}
                <li>{order.upiReference ? <>UPI ref <strong className="break-all font-mono">{order.upiReference}</strong>{order.paymentProof && !reading?.referenceRead ? " (typed)" : ""}</> : "No reference number on the screenshot"}</li>
              </ul>
              {order.status === "payment_submitted" && order.paymentProof && reading && !(reading.amountSeen && reading.payeeSeen) && <p className="mt-2 text-amber-800">The screenshot couldn’t be read. Open it and check it yourself.</p>}
              {reading?.oddTime && <p className="mt-2 text-red-700">The time on the screenshot doesn’t fit this order. Check it carefully.</p>}
              {reading?.editor && <p className="mt-2 text-red-700">This picture was saved from a photo editor ({reading.editor}). Trust only PhonePe.</p>}
              {twins.length > 0 && <p className="mt-2 text-red-700">{twins.map(other => orderLabel(other.number)).join(", ")} {twins.length === 1 ? "is" : "are"} also {amount}. Make sure this is a separate payment.</p>}
            </div>
          </div>}
        </section>}

        <div className="mt-4 grid gap-4 text-sm text-stone-700 sm:grid-cols-2">
          <div>
            <ul className="grid gap-1">{order.items.map(item => <li key={item.productId}>{item.quantity} × {item.name.trim()} <span className="text-stone-500">({formatOrderAmount(item.price)})</span>{item.request && <span className="mt-1 block rounded bg-amber-50 p-2 text-amber-900">Request: {item.request}</span>}</li>)}</ul>
            <p className="mt-2 text-stone-500">Products {formatOrderAmount(order.subtotal)}{order.discount > 0 && ` · Parivaar −${formatOrderAmount(order.discount)}`} · delivery {order.delivery ? formatOrderAmount(order.delivery) : "free"}</p>
            {order.occasionDate && <p className="mt-2 font-medium text-stone-900">Needed by {order.occasionDate}</p>}
            {order.notes && <p className="mt-2">Note: {order.notes}</p>}
            {order.instagram && <p className="mt-2">Follower price: check <a className="underline" href={`https://www.instagram.com/${order.instagram}/`} target="_blank" rel="noopener noreferrer">@{order.instagram}</a> follows you</p>}
          </div>
          <div>
            <p className="font-medium text-stone-900">{order.customerName}</p>
            <p><a className="underline" href={`tel:+91${order.phone}`}>+91 {order.phone}</a></p>
            {order.email && <p className="break-all">{order.email}</p>}
            <p className="mt-2 whitespace-pre-line">{order.address}<br />{order.city}, {order.state} {order.pincode}</p>
            <CopyButton text={address} label="Copy name and address" />
            {order.trackingNumber && <p className="mt-2">{order.courier || "Tracking"}: <strong className="font-mono">{order.trackingNumber}</strong></p>}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-3 border-t border-stone-100 pt-4">
          {/* Someone waiting to hear comes before the next step. */}
          {newsFor(order) && order.customerTold !== newsFor(order) && tell(order)}
          {next && <form action={updateOrder} className={checking || next.status === "dispatched" ? "w-full" : ""}>
            {hidden(order, next.status)}
            {checking && <label className="mb-3 flex min-h-12 items-start gap-3 rounded-md border border-stone-200 p-3 text-sm text-stone-800"><input type="checkbox" name="money_seen" value="yes" required className="mt-0.5 h-5 w-5 shrink-0" /><span>I can see <strong>{amount}</strong> in PhonePe{order.upiReference ? <> with UPI reference ending <strong className="font-mono">{order.upiReference.slice(-4)}</strong></> : " from this customer"}.</span></label>}
            {next.status === "dispatched" && <div className="mb-3 grid gap-3 sm:grid-cols-2">
              <label className="text-xs text-stone-500">Courier (optional)<input name="courier" list="couriers" maxLength={60} autoComplete="off" className={input} /></label>
              <label className="text-xs text-stone-500">Tracking number (optional)<input name="tracking_number" {...trackingRules} className={input} /></label>
            </div>}
            <button type="submit" className={main}>{next.label}</button>
          </form>}
          {order.status === "payment_submitted" && <form action={updateOrder}>
            {hidden(order, "not_found")}
            <AskFirstButton question={`Is ${amount} for ${label} missing from PhonePe?\n\n${order.customerName} will be asked to check the payment and send it again.`}>Money not found</AskFirstButton>
          </form>}
          {!(newsFor(order) && order.customerTold !== newsFor(order)) && tell(order)}
        </div>
        <details className="mt-3"><summary className="cursor-pointer py-3 text-sm text-stone-500">Fix a mistake or add a private note{order.adminNote ? ` · ${order.adminNote}` : ""}</summary>
        <form key={`${order.status}:${order.adminNote}:${order.courier}:${order.trackingNumber}`} action={updateOrder} className="mt-2 flex flex-wrap items-end gap-3">
          {hidden(order)}
          <label className="text-xs text-stone-500">Status
            <select name="status" defaultValue={order.status} className={input}>
              {Object.entries(statusLabels).filter(([value]) => !checking || [order.status, "cancelled"].includes(value)).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
            </select>
          </label>
          {["dispatched", "delivered"].includes(order.status) && <>
            <label className="text-xs text-stone-500">Courier<input name="courier" list="couriers" maxLength={60} autoComplete="off" defaultValue={order.courier} className={input} /></label>
            <label className="text-xs text-stone-500">Tracking number<input name="tracking_number" {...trackingRules} defaultValue={order.trackingNumber} className={input} /></label>
          </>}
          <label className="min-w-[200px] flex-1 text-xs text-stone-500">Private note
            <input name="admin_note" defaultValue={order.adminNote} maxLength={1000} className={input} placeholder="Only you see this" />
          </label>
          <button type="submit" className="min-h-12 rounded-md bg-stone-800 px-4 py-2 text-sm text-white hover:bg-stone-700">Save</button>
        </form></details>
      </article>;
    })}</div>
    <datalist id="couriers">{couriers.map(name => <option key={name} value={name} />)}</datalist>
    {emailConfigured() && <form action={sendTestEmail} className="mt-8 flex flex-wrap items-center gap-x-3 text-sm text-stone-500"><span>{email === "sent" ? "Test email sent. Check your inbox and spam." : email === "failed" ? "The test email could not be sent. Check the email settings in Vercel." : "Order emails are on."}</span><button type="submit" className="min-h-11 underline">Send me a test email</button></form>}
  </div>;
}
