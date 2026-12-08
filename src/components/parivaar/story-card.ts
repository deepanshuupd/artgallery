"use client";
import { parivaarOffer } from "@/lib/parivaar-offer";

const geru = "#a84530", rice = "#fffaf1", ivory = "#f5eddf", espresso = "#2f241d", linen = "#6b5a4c", pine = "#244d40";

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

/** Bindu rows: the dot borders that edge Aipan floor art. */
function binduRow(ctx: CanvasRenderingContext2D, y: number, color: string) {
  ctx.fillStyle = color;
  for (let x = 30; x <= 1050; x += 30) { ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill(); }
}

/** Text around a circle, for the stamp's rim. */
function arcText(ctx: CanvasRenderingContext2D, text: string, radius: number) {
  const step = (Math.PI * 2) / text.length;
  [...text].forEach((char, index) => {
    ctx.save(); ctx.rotate(index * step); ctx.fillText(char, 0, -radius); ctx.restore();
  });
}

/** Drawn on its own layer so the ink gaps show paper, not holes in the card. */
function drawStamp(target: CanvasRenderingContext2D, x: number, y: number, r: number, fonts: { body: string; hindi: string }) {
  const layer = document.createElement("canvas");
  const side = Math.ceil(r * 2.3);
  layer.width = side; layer.height = side;
  const ctx = layer.getContext("2d")!;
  ctx.translate(side / 2, side / 2); ctx.rotate(-0.2);
  ctx.strokeStyle = geru; ctx.fillStyle = geru; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.lineWidth = r * .05; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = r * .02; ctx.beginPath(); ctx.arc(0, 0, r * .7, 0, Math.PI * 2); ctx.stroke();
  ctx.font = `700 ${r * .13}px ${fonts.body}`;
  arcText(ctx, "KUMAONRANG · INSTAGRAM PARIVAAR · ", r * .85);
  ctx.font = `400 ${r * .34}px ${fonts.hindi}`; ctx.fillText("परिवार", 0, -r * .04);
  ctx.font = `700 ${r * .14}px ${fonts.body}`; ctx.fillText(`${parivaarOffer.percent}% OFF`, 0, r * .3);
  // Uneven ink: lift small specks out of the stamp.
  ctx.globalCompositeOperation = "destination-out";
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 260; i++) {
    const angle = random() * Math.PI * 2, distance = random() * r * 1.05;
    ctx.globalAlpha = .25 + random() * .6;
    ctx.beginPath(); ctx.arc(Math.cos(angle) * distance, Math.sin(angle) * distance, .8 + random() * r * .018, 0, Math.PI * 2); ctx.fill();
  }
  target.save(); target.globalAlpha = .92; target.drawImage(layer, x - side / 2, y - side / 2); target.restore();
}

/** Paints a 1080×1920 Story card in the browser; nothing is uploaded anywhere. */
export async function drawParivaarStory(handle: string): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = 1080; canvas.height = 1920;
  const ctx = canvas.getContext("2d")!;
  const css = getComputedStyle(document.body);
  const heading = css.getPropertyValue("--font-heading").trim() || "Georgia";
  const body = css.getPropertyValue("--font-body").trim() || "sans-serif";
  const hindi = css.getPropertyValue("--font-devanagari").trim() || "serif";
  await document.fonts?.ready;

  ctx.fillStyle = ivory; ctx.fillRect(0, 0, 1080, 1920);
  // Paper grain.
  let seed = 3;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 2600; i++) { ctx.fillStyle = random() > .5 ? "#2f241d0b" : "#ffffff22"; ctx.fillRect(random() * 1080, random() * 1920, 2, 2); }

  ctx.fillStyle = geru; ctx.fillRect(0, 0, 1080, 26); ctx.fillRect(0, 1894, 1080, 26);
  binduRow(ctx, 52, geru); binduRow(ctx, 1868, geru);

  // The profile picture, in its Aipan ring.
  const cx = 540, cy = 640, r = 270;
  ctx.fillStyle = geru; ctx.beginPath(); ctx.arc(cx, cy, r + 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = rice;
  for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * (r + 17), cy + Math.sin(a) * (r + 17), 6, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  try {
    const logo = await loadImage(parivaarOffer.avatar);
    const width = r * 1.66, height = width * logo.naturalHeight / logo.naturalWidth;
    ctx.drawImage(logo, cx - width / 2, cy - height / 2, width, height);
  } catch { /* The ring still reads without the logo. */ }
  drawStamp(ctx, 830, 900, 165, { body, hindi });

  ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
  ctx.fillStyle = linen; ctx.font = `600 40px ${body}`;
  ctx.fillText("I FOLLOW SNEHA’S AIPAN STUDIO", 540, 1100);
  ctx.fillStyle = espresso; ctx.font = `500 128px ${heading}`;
  ctx.fillText("Part of the", 540, 1250);
  ctx.fillStyle = geru; ctx.font = `italic 500 150px ${heading}`;
  ctx.fillText("Parivaar.", 540, 1395);
  ctx.fillStyle = linen; ctx.font = `400 40px ${body}`;
  ctx.fillText("Hand-painted Aipan & Pahadi gifts", 540, 1500);
  ctx.fillText("from Pithoragarh, Kumaon", 540, 1556);

  // The follow prompt, where friends will read it.
  ctx.fillStyle = pine; ctx.beginPath(); ctx.roundRect(150, 1640, 780, 120, 60); ctx.fill();
  ctx.fillStyle = rice; ctx.font = `700 50px ${body}`;
  ctx.fillText(`Follow ${parivaarOffer.instagram.handle}`, 540, 1717);
  ctx.fillStyle = linen; ctx.font = `500 34px ${body}`;
  ctx.fillText(handle ? `shared by @${handle} · ${parivaarOffer.percent}% off for followers` : `${parivaarOffer.percent}% off every order for followers`, 540, 1824);

  return new Promise<Blob>((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("canvas")), "image/png"));
}

/** The phone's share sheet (Instagram Stories is listed there); otherwise a download. */
export async function shareParivaarStory(handle: string): Promise<string> {
  try {
    const blob = await drawParivaarStory(handle);
    const file = new File([blob], "kumaonrang-parivaar.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        return `Shared. Don’t forget to tag ${parivaarOffer.instagram.handle}.`;
      } catch (error) { if ((error as Error).name === "AbortError") return ""; }
    }
    const url = URL.createObjectURL(blob);
    const link = Object.assign(document.createElement("a"), { href: url, download: file.name });
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return `Card saved. Add it to your Story and tag ${parivaarOffer.instagram.handle}.`;
  } catch {
    return "The card couldn’t be made on this device. A Story tagging @kumaonrang works just as well.";
  }
}
