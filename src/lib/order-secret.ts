import { createHmac } from "node:crypto";

// The database accepts orders only from this server: it checks this secret against a stored
// hash (see the secure_orders migration). Never send it to the browser or give it a NEXT_PUBLIC_ name.
export function orderSecret() {
  const secret = process.env.ORDER_API_SECRET?.trim();
  if (!secret || secret.length < 32) throw new Error("ORDER_API_SECRET is not set.");
  return secret;
}

/** A one-way mark for the visitor's connection, so one person can't flood the shop. The address itself is never stored. */
export function sourceHash(request: Request) {
  // Vercel sets x-real-ip itself, so a visitor can't choose it.
  const address = request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return address ? createHmac("sha256", orderSecret()).update(address).digest("hex").slice(0, 32) : "";
}
