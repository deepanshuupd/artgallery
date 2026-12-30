"use client";
import { tallLines, type Grey } from "./receipt-pixels";
import { readReceiptText, type ExpectedPayment, type ReceiptReading } from "./receipt-text";

// Reads the screenshot on the customer's own device with files served from this site:
// no other company sees it. Loaded only once a screenshot is chosen.
const files = "/ocr/v7";

function greys(source: HTMLCanvasElement, width: number) {
  const scale = Math.min(2.5, width / source.width), canvas = document.createElement("canvas");
  canvas.width = Math.round(source.width * scale); canvas.height = Math.round(source.height * scale);
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.imageSmoothingQuality = "high";
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  const image = context.getImageData(0, 0, canvas.width, canvas.height), { data } = image, grey = new Float32Array(data.length / 4);
  for (let i = 0; i < grey.length; i++) grey[i] = data[i * 4] * .3 + data[i * 4 + 1] * .59 + data[i * 4 + 2] * .11;
  const put = (value: (index: number) => number) => {
    for (let i = 0; i < grey.length; i++) data[i * 4] = data[i * 4 + 1] = data[i * 4 + 2] = value(i);
    context.putImageData(image, 0, 0);
    return canvas;
  };
  return { grey, width: canvas.width, height: canvas.height, put };
}

/** Black text on white reads best, so dark-mode screenshots are flipped. */
function plain(source: HTMLCanvasElement, width: number) {
  const { grey, put } = greys(source, width);
  const dark = grey.reduce((sum, value) => sum + value, 0) / grey.length < 115;
  return put(index => dark ? 255 - grey[index] : grey[index]);
}

/** Finds letters by how much they differ from what surrounds them: white on a green header reads as well as black on white. */
function outlined(source: HTMLCanvasElement) {
  const { grey, width, height, put } = greys(source, 1600), sums = new Float64Array((width + 1) * (height + 1)), reach = 32;
  for (let y = 0; y < height; y++) { let row = 0; for (let x = 0; x < width; x++) { row += grey[y * width + x]; sums[(y + 1) * (width + 1) + x + 1] = sums[y * (width + 1) + x + 1] + row; } }
  return put(index => {
    const x = index % width, y = (index - x) / width, x0 = Math.max(0, x - reach), x1 = Math.min(width, x + reach), y0 = Math.max(0, y - reach), y1 = Math.min(height, y + reach);
    const mean = (sums[y1 * (width + 1) + x1] - sums[y0 * (width + 1) + x1] - sums[y1 * (width + 1) + x0] + sums[y0 * (width + 1) + x0]) / ((x1 - x0) * (y1 - y0));
    return Math.abs(grey[index] - mean) > 38 ? 0 : 255;
  });
}

function drawGrey({ grey, width, height }: Grey) {
  const canvas = document.createElement("canvas"); canvas.width = width; canvas.height = height;
  const context = canvas.getContext("2d")!, image = context.createImageData(width, height);
  for (let i = 0; i < grey.length; i++) { image.data[i * 4] = image.data[i * 4 + 1] = image.data[i * 4 + 2] = grey[i]; image.data[i * 4 + 3] = 255; }
  context.putImageData(image, 0, 0);
  return canvas;
}

/** Null when this phone or connection can't read pictures. */
export async function readReceipt(picture: HTMLCanvasElement, expected: ExpectedPayment): Promise<ReceiptReading | null> {
  let stop = () => {}, partial: ReceiptReading | null = null;
  const timeout = new Promise<null>(resolve => setTimeout(() => resolve(null), 45000));
  const reading = (async () => {
    const { createWorker, OEM, PSM } = await import("tesseract.js");
    const worker = await createWorker("eng", OEM.LSTM_ONLY, { workerPath: `${files}/worker.min.js`, corePath: `${files}/tesseract-core-simd-lstm.wasm.js`, langPath: files, workerBlobURL: false, errorHandler: () => {} });
    stop = () => { void worker.terminate(); };
    // The amount first: it is often far bigger than the rest, so it is cut out and read by itself.
    await worker.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_LINE });
    const large: string[] = [];
    for (const line of tallLines(greys(picture, 740))) large.push((await worker.recognize(drawGrey(line))).data.text);
    await worker.setParameters({ tessedit_pageseg_mode: PSM.AUTO });
    const first = (await worker.recognize(plain(picture, 1400))).data.text;
    partial = readReceiptText(first, expected, large);
    if (partial.verdict === "ok" && partial.reference) return partial;
    // Something is missing: look again in the way that suits coloured screens and scattered text.
    await worker.setParameters({ tessedit_pageseg_mode: PSM.SPARSE_TEXT });
    const second = (await worker.recognize(outlined(picture))).data.text;
    const both = readReceiptText(`${first}\n${second}`, expected, large);
    // The two readings can disagree about a digit; then neither number is used.
    partial = { ...both, reference: both.reference || (partial.reference === readReceiptText(second, expected, large).reference ? partial.reference : "") };
    if (partial.verdict === "ok") return partial;
    // Large print can be skipped as if it were a drawing when it is enlarged. Smaller, it is read.
    const third = (await worker.recognize(plain(picture, 700))).data.text;
    return { ...readReceiptText(`${first}\n${second}\n${third}`, expected, large), reference: partial.reference };
  })();
  try { return await Promise.race([reading, timeout]) ?? partial; }
  catch { return partial; }
  finally { stop(); }
}
