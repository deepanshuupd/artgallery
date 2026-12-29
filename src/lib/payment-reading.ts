/** What the customer's device read on the screenshot, kept with the order as a help for Sneha. It is not proof. */
export type PaymentReading = { app: string; amountSeen: boolean; payeeSeen: boolean; paidAt: string; oddTime: boolean; editor: string; /** The number came from the screenshot, not typed. */ referenceRead: boolean };

/** The browser sends this, so nothing in it is trusted: only known fields, short and plain. */
export function parsePaymentReading(raw: unknown): PaymentReading | null {
  if (!raw || typeof raw !== "object") return null;
  const value = raw as Record<string, unknown>, text = (item: unknown, length: number) => typeof item === "string" ? item.replace(/[^\w ,.:]/g, "").slice(0, length) : "";
  return { app: text(value.app, 20), amountSeen: value.amountSeen === true, payeeSeen: value.payeeSeen === true, paidAt: text(value.paidAt, 30), oddTime: value.oddTime === true, editor: text(value.editor, 20), referenceRead: value.referenceRead === true };
}
