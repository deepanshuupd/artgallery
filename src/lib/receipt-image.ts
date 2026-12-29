"use client";
import { formatOrderAmount } from "./whatsapp";

export type ReceiptData = {
  id: string; label: string; confirmed: boolean; statusLabel: string; placed: string; sent: string; confirmedOn: string; reference: string;
  name: string; place: string; items: { name: string; quantity: number; amount: number }[]; subtotal: number; discount: number; delivery: number; total: number;
  /** A code that opens this order on the website, where the live status is. */
  qr: string; link: string;
};

const geru = "#a84530", cream = "#fffbf2", linen = "#756a58", pine = "#244d40", line = "#ddcfb9", amber = "#8a5a17";
const shotKey = (id: string) => `kumaonrang-shot-${id}`;

/** Keeps a small copy on this device, only for this tab, so the receipt can show it. */
export function rememberScreenshot(id: string, picture: HTMLCanvasElement | null) {
  try {
    window.sessionStorage.removeItem(shotKey(id));
    if (!picture) return;
    const scale = Math.min(1, 720 / Math.max(picture.width, picture.height)), small = document.createElement("canvas");
    small.width = Math.round(picture.width * scale); small.height = Math.round(picture.height * scale);
    small.getContext("2d")!.drawImage(picture, 0, 0, small.width, small.height);
    window.sessionStorage.setItem(shotKey(id), small.toDataURL("image/jpeg", .8));
  } catch { /* The receipt still has the reference number. */ }
}
function savedScreenshot(id: string) { try { return window.sessionStorage.getItem(shotKey(id)); } catch { return null; } }

const loadImage = (src: string) => new Promise<HTMLImageElement | null>(resolve => {
  const image = new Image();
  image.onload = () => resolve(image); image.onerror = () => resolve(null); image.src = src;
});

function wrap(context: CanvasRenderingContext2D, text: string, width: number) {
  const lines: string[] = [];
  let current = "";
  for (const word of text.split(/\s+/)) {
    const next = current ? `${current} ${word}` : word;
    if (current && context.measureText(next).width > width) { lines.push(current); current = word; } else current = next;
  }
  return [...lines, current];
}

/** Draws the receipt in the browser. It says "payment being checked" until Sneha has confirmed the money. */
export async function drawReceipt(receipt: ReceiptData): Promise<Blob> {
  const shotSource = savedScreenshot(receipt.id);
  const [logo, qr, shot] = await Promise.all([loadImage("/brand/kumaonrang-logo-v3.png"), loadImage(receipt.qr), shotSource ? loadImage(shotSource) : null, document.fonts?.ready]);
  const css = getComputedStyle(document.body), heading = css.getPropertyValue("--font-heading").trim() || "Georgia", body = css.getPropertyValue("--font-body").trim() || "sans-serif";
  const width = 1080, left = 80, right = width - left;

  // Drawn twice: once to measure the height, once for real.
  const paint = (canvas: HTMLCanvasElement) => {
    const context = canvas.getContext("2d")!;
    context.fillStyle = cream; context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = geru; context.fillRect(0, 0, width, 18);
    context.textBaseline = "alphabetic";
    const write = (text: string, x: number, y: number, font: string, color: string, align: CanvasTextAlign = "left") => { context.font = font; context.fillStyle = color; context.textAlign = align; context.fillText(text, x, y); };
    const rule = (y: number) => { context.fillStyle = line; context.fillRect(left, y, right - left, 2); };
    const pair = (label: string, value: string, y: number, color = pine) => { write(label, left, y, `400 32px ${body}`, linen); write(value, right, y, `600 32px ${body}`, color, "right"); };
    let y = 60;
    if (logo) { const height = 120, w = height * logo.naturalWidth / logo.naturalHeight; context.drawImage(logo, left, y, w, height); }
    write("Order receipt", right, y + 52, `500 50px ${heading}`, pine, "right");
    write(receipt.label, right, y + 104, `700 38px ${body}`, geru, "right");
    y += 160;

    context.fillStyle = receipt.confirmed ? "#eaf0e5" : "#f7ead2"; context.fillRect(left, y, right - left, 132);
    write(receipt.statusLabel, left + 32, y + 56, `700 38px ${body}`, receipt.confirmed ? pine : amber);
    write(receipt.confirmed ? `Sneha confirmed ${formatOrderAmount(receipt.total)} on ${receipt.confirmedOn}` : "Sneha confirms the order once the money has reached her.", left + 32, y + 102, `400 29px ${body}`, pine);
    y += 200;

    for (const [label, value] of [["Ordered", receipt.placed], ["Payment details sent", receipt.sent], ["UPI reference", receipt.reference], ["For", receipt.name], ["Delivering to", receipt.place]]) if (value) {
      context.font = `600 32px ${body}`;
      const lines = wrap(context, value, 560);
      pair(label, lines[0], y);
      lines.slice(1).forEach(text => { y += 42; write(text, right, y, `600 32px ${body}`, pine, "right"); });
      y += 56;
    }
    y -= 12; rule(y); y += 60;
    for (const item of receipt.items) {
      context.font = `500 34px ${body}`;
      const lines = wrap(context, `${item.quantity} × ${item.name}`, 660);
      write(formatOrderAmount(item.amount), right, y, `600 34px ${body}`, pine, "right");
      lines.forEach((text, index) => { if (index) y += 44; write(text, left, y, `500 34px ${body}`, pine); });
      y += 58;
    }
    y -= 10; rule(y); y += 56;
    pair("Products", formatOrderAmount(receipt.subtotal), y); y += 52;
    if (receipt.discount > 0) { pair("Parivaar 10% off", `−${formatOrderAmount(receipt.discount)}`, y, geru); y += 52; }
    pair("Delivery", receipt.delivery ? formatOrderAmount(receipt.delivery) : "Free", y); y += 74;
    write("Total", left, y, `500 52px ${heading}`, pine); write(formatOrderAmount(receipt.total), right, y, `700 50px ${body}`, pine, "right");
    y += 44; rule(y); y += 44;

    const bottom = y;
    if (qr) context.drawImage(qr, left, bottom, 230, 230);
    const textLeft = left + 262;
    context.font = `400 28px ${body}`;
    wrap(context, `Scan for the live status, or open kumaonrang.com/track and enter ${receipt.label} with your mobile number. That page, not this picture, is the final word.`, (shot ? 370 : right - textLeft)).forEach((text, index) => write(text, textLeft, bottom + 36 + index * 40, `400 28px ${body}`, linen));
    y = bottom + 260;
    if (shot) {
      const height = Math.min(480, 260 * shot.naturalHeight / shot.naturalWidth), w = height * shot.naturalWidth / shot.naturalHeight;
      context.fillStyle = line; context.fillRect(right - w - 4, bottom - 2, w + 4, height + 4);
      context.drawImage(shot, right - w - 2, bottom, w, height);
      write("Screenshot you sent", right, bottom + height + 38, `400 24px ${body}`, linen, "right");
      y = Math.max(y, bottom + height + 66);
    }
    y += 30;
    write("Sneha Upadhyaya · KumaonRang, Pithoragarh, Uttarakhand", width / 2, y, `500 28px ${body}`, pine, "center");
    return y + 60;
  };
  const canvas = document.createElement("canvas");
  canvas.width = width; canvas.height = 10;
  const height = paint(canvas);
  canvas.height = Math.ceil(height);
  paint(canvas);
  return new Promise<Blob>((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("canvas")), "image/png"));
}
