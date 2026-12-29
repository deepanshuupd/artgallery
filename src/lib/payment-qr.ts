import QRCode from "qrcode";
import { getUpiLink, getUpiPayee } from "@/lib/payment";

// Server-only, so pages ship the finished SVG and no QR library.
const qrOptions = { margin: 1, errorCorrectionLevel: "M", color: { dark: "#2f241d", light: "#fffaf1" } } as const;

/** The same code as a picture to save and open from a UPI app's gallery option. */
export async function getUpiQrPng(amount: number, note: string) {
  const payee = getUpiPayee();
  return payee ? QRCode.toDataURL(getUpiLink(payee, amount, note), { ...qrOptions, margin: 3, width: 640 }) : "";
}

export async function getUpiQrSvg(amount?: number, note?: string) {
  const payee = getUpiPayee();
  if (!payee) return "";
  return QRCode.toString(getUpiLink(payee, amount, note), { type: "svg", ...qrOptions });
}

/** A code that opens a page of this site, for the receipt. */
export const getLinkQrPng = (url: string) => QRCode.toDataURL(url, { ...qrOptions, width: 460 });
