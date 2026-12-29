import { CartValidationError } from "@/lib/cart-quote";
import { normaliseUpiReference } from "@/lib/checkout";
import { parsePaymentReading } from "@/lib/payment-reading";
import { getCustomerOrder, getFullOrder, submitOrderPayment, validOrderId, validProofPath } from "@/lib/orders";
import { customerOrderEmail, sendOrderEmail, shopEmail, shopOrderEmail } from "@/lib/order-email";
import { after } from "next/server";
import { checkoutEnabled } from "@/data/shop-ordering";
import { paymentAlert, sendShopAlert } from "@/lib/order-alerts";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const headers = {"Cache-Control":"no-store","X-Robots-Tag":"noindex"};
  const { id } = await params;
  if (!checkoutEnabled || !validOrderId(id)) return Response.json({error:"This order could not be found."},{status:404,headers});
  try {
    const sent = await request.text();
    if (sent.length > 2000) return Response.json({error:"The payment details are invalid."},{status:413,headers});
    let body: Record<string,unknown> = {};
    try { body = Object(JSON.parse(sent)); } catch { /* Answered below: there is no reference. */ }
    const reference = normaliseUpiReference(body.reference);
    if (body.reference && !reference) return Response.json({error:"Enter the 12-digit UPI reference number exactly as your payment app shows it."},{status:400,headers});
    const proof = body.proof === undefined || body.proof === "" ? "" : validProofPath(id,body.proof) ? body.proof : null;
    if (proof === null) return Response.json({error:"Your screenshot did not finish uploading. Please choose it again."},{status:400,headers});
    const reading = proof ? parsePaymentReading(body.reading) : null;
    const fingerprint = typeof body.fingerprint === "string" && /^[0-9a-f]{64}$/.test(body.fingerprint) ? body.fingerprint : "";
    if (!reference && !proof) return Response.json({error:"Add your payment screenshot, or type the UPI reference number."},{status:400,headers});
    // A screenshot on its own must have been read in full; otherwise the number is needed too.
    if (!reference && !(reading?.amountSeen && reading.payeeSeen && fingerprint)) return Response.json({error:"We couldn’t read this screenshot well enough. Add a clearer one, or type the 12-digit reference number too."},{status:400,headers});
    const before = await getCustomerOrder(id);
    const status = await submitOrderPayment(id,{reference,proof,reading,fingerprint});
    // Only the first submission for an order alerts Sneha; repeats change nothing.
    if (before?.status === "awaiting_payment" && status === "payment_submitted") {
      after(async () => {
        const full = await getFullOrder(id).catch(() => null);
        const receipt = full?.email && customerOrderEmail(full);
        await Promise.allSettled([
          sendShopAlert(paymentAlert(before,{screenshot:Boolean(proof),reference})),
          full && sendOrderEmail(shopEmail(),shopOrderEmail(full)),
          receipt && sendOrderEmail(full.email,receipt),
        ]);
      });
    }
    return Response.json({status},{headers});
  } catch (error) {
    const known = error instanceof CartValidationError;
    if (!known) console.error("Payment reference failed", error);
    return Response.json({error:known ? error.message : "Your payment reference could not be saved just now. Please try again, or send it to Sneha on WhatsApp."},{status:known ? 400 : 503,headers});
  }
}
