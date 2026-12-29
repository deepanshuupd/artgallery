import { checkoutEnabled } from "@/data/shop-ordering";
import { normalisePhone } from "@/lib/checkout";
import { sourceHash } from "@/lib/order-secret";
import { findOrder } from "@/lib/orders";

const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
const answer = (error: string, status: number) => Response.json({ error }, { status, headers });

/** Order number and mobile number together open an order. Wrong guesses are counted, and both kinds of miss read the same. */
export async function POST(request: Request) {
  if (!checkoutEnabled) return answer("Order tracking is not available yet.", 404);
  try {
    const text = await request.text();
    if (text.length > 500) return answer("Check the order number and mobile number.", 413);
    let body: Record<string, unknown> = {};
    try { body = Object(JSON.parse(text)); } catch { /* Answered below. */ }
    const number = String(body.number ?? "").trim().match(/^(?:kr)?[\s-]*(\d{1,9})$/i)?.[1], phone = normalisePhone(String(body.phone ?? "").slice(0, 20));
    if (!number) return answer("Enter the order number from your receipt, like KR-1001.", 400);
    if (!phone) return answer("Enter the 10-digit mobile number you used for the order.", 400);
    const { id, limited } = await findOrder(Number(number), phone, sourceHash(request));
    if (limited) return answer("Too many tries. Please wait an hour, or message Sneha on WhatsApp.", 429);
    return id ? Response.json({ id }, { headers }) : answer("We couldn’t find an order with this number and mobile number. Check both, or message Sneha on WhatsApp.", 404);
  } catch (error) {
    console.error("Order lookup failed", error);
    return answer("We couldn’t look this up just now. Please try again.", 503);
  }
}
