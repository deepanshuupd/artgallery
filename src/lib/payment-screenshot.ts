"use client";
import { createProductWebpEncoder } from "./product-webp-encoder";

const maxUpload = 2 * 1024 * 1024;

/** Redraws the picture at 1600 px at most, which also drops anything hidden in the file, such as a location. */
export async function drawScreenshot(file: File): Promise<HTMLCanvasElement | null> {
  try {
    const bitmap = await createImageBitmap(file);
    if (Math.min(bitmap.width, bitmap.height) < 200) return null;
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height)), canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale); canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return canvas;
  } catch { return null; }
}

/** WebP on every phone, Safari included. Null when it can't be made small enough. */
export async function screenshotToWebp(canvas: HTMLCanvasElement): Promise<Blob | null> {
  const encoder = createProductWebpEncoder();
  try { const blob = await encoder.encode(canvas, .86); return blob.size <= maxUpload ? blob : null; }
  catch { return null; }
  finally { encoder.close(); }
}

const editors = /photoshop|picsart|canva|snapseed|\bgimp\b|pixelmator|pixlr|photopea|lightroom|inshot|faceapp/i;

/** The file's own mark, to notice one picture used twice, and the photo editor it names, if any. */
export async function inspectFile(file: File): Promise<{ fingerprint: string; editor: string }> {
  try {
    const bytes = await file.arrayBuffer(), hash = await crypto.subtle.digest("SHA-256", bytes);
    // Editors write their name near the start of the file, or in a block at the very end.
    const edge = 65536, decode = (part: ArrayBuffer) => new TextDecoder("latin1").decode(part);
    const editor = `${decode(bytes.slice(0, edge))}${decode(bytes.slice(-edge))}`.match(editors)?.[0] ?? "";
    return { fingerprint: [...new Uint8Array(hash)].map(byte => byte.toString(16).padStart(2, "0")).join(""), editor };
  } catch { return { fingerprint: "", editor: "" }; }
}
