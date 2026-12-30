import { checkoutEnabled } from "@/data/shop-ordering";
import { CartValidationError } from "@/lib/cart-quote";
import { parseCheckoutLead } from "@/lib/checkout";
import { saveCheckoutLead } from "@/lib/checkout-leads";
import { sourceHash } from "@/lib/order-secret";
import { getProducts } from "@/lib/products";

/** Keeps a half-finished checkout, so Sneha can help. The page works the same whether or not this succeeds. */
export async function POST(request: Request) {
  const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
  const answer = (saved: boolean, status = 200) => Response.json({ saved }, { status, headers });
  if (!checkoutEnabled) return answer(false, 404);
  try {
    const text = await request.text();
    if (text.length > 40000) return answer(false, 413);
    let raw: unknown;
    try { raw = JSON.parse(text); } catch { return answer(false, 400); }
    // The hidden field only bots fill in.
    if (raw && typeof raw === "object" && (raw as Record<string, unknown>).website) return answer(false, 400);
    return answer(await saveCheckoutLead(parseCheckoutLead(raw), await getProducts(), sourceHash(request)));
  } catch (error) {
    if (error instanceof CartValidationError) return answer(false, 400);
    console.error("Checkout details were not saved:", error instanceof Error ? error.message : "unknown error");
    return answer(false);
  }
}
