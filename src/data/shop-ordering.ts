// The website checkout (Buy now, /checkout, UPI on the order page) stays off until the
// owner says so. Turn it on with NEXT_PUBLIC_CHECKOUT_ENABLED=true: in Vercel's
// environment for production (then redeploy), or in .env.local to try it locally.
// While it is off, ordering works as before: a WhatsApp enquiry, then UPI once Sneha confirms.
export const checkoutEnabled = process.env.NEXT_PUBLIC_CHECKOUT_ENABLED === "true";

// Asked for by the owner on 29 December 2026: charge by parcel size, free above ₹1,999.
// `upTo` is grams for the whole packed order. The charges are close to the average of Shiprocket's
// public calculator that day, prepaid, cheapest courier, from 262501 to 13 cities across India:
// about ₹80 up to 500 g, ₹151 up to 1 kg, ₹178 up to 2 kg, ₹238 up to 3 kg, ₹290 up to 5 kg, ₹480 at 10 kg.
export const shopDelivery = {
  freeAbove: 1999,
  steps: [{ upTo: 500, charge: 100 }, { upTo: 1000, charge: 150 }, { upTo: 2000, charge: 200 }, { upTo: 3000, charge: 250 }, { upTo: 5000, charge: 300 }],
  heavier: 450,
} as const;

// Keychains show the small-parcel charge inside their price (owner, 24 December 2026; ₹100 since
// 29 December 2026). It is added once per order, not once per keychain.
export const keychainDelivery = shopDelivery.steps[0].charge;

// Business guidance confirmed by the owner on 7 October 2026.
// Dispatch means handing the parcel to the courier, not arrival at the destination.
export const shopOrdering = {
  shipping: `Delivery across India is ₹100 for small pieces such as keychains, badges and fridge magnets. Larger pieces are ₹150 to ₹300 by packed size, and an order over 5 kg is ₹450. You pay one delivery charge per order, and it is free when your pieces come to more than ₹1,999. ${checkoutEnabled ? "Your cart shows the charge before you pay." : "Your cart shows the charge, and Sneha confirms the total before you pay."}`,
  dispatch: "If your requested quantity is in stock, dispatch takes 2–3 days.",
  madeToOrder: "For pieces that need drawing or making, preparation time depends on the product and quantity. Sneha confirms the timing for your order in your chat.",
  damage: "If your piece arrives damaged, please contact Sneha within 7 days of receiving it, with your order details and clear photos of the item and packaging.",
  // Updated 14 November 2026: checkout on the website, paid by UPI with no payment gateway.
  payment: checkoutEnabled
    ? "Pay by UPI at checkout: pay the exact total to the shop’s UPI ID or QR code from any UPI app, then upload a screenshot or enter the UPI reference number. Sneha checks the payment and confirms your order."
    : "Pay by UPI once Sneha has confirmed your order total, including delivery, on WhatsApp. Scan the QR code or pay to the UPI ID she shares, then send her the UPI reference number.",
  // Confirmed by the owner on 14 November 2026.
  personalisation: "If a personalisation request needs extra cost, Sneha messages you before making it. You can pay the difference or cancel for a full refund.",
  changeOfMind: "Change-of-mind returns, exchanges and refunds are not accepted, including for personalised pieces.",
} as const;

// Read from Sneha's PhonePe QR on 31 October 2026. UPI works from any UPI app, not only PhonePe.
// `merchant` is for a business UPI ID (PhonePe Business, Paytm for Business or similar). UPI apps
// may refuse "open your app" links and saved QR codes above ₹2,000 for personal IDs, so while it
// is false the order page leads with copying the ID instead.
export const shopUpi: { id: string; name: string; merchant: boolean } = { id: "8266064457@ibl", name: "Sneha Upadhyaya", merchant: false };
