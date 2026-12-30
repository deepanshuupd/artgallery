// Works on plain numbers, not a canvas, so the same steps can be tested outside a browser.
export type Grey = { grey: Float32Array; width: number; height: number };

/** The shade most of the picture has: the screen behind the text. */
function background({ grey }: Grey) {
  const counts = new Uint32Array(64);
  for (let i = 0; i < grey.length; i++) counts[Math.min(63, grey[i] >> 2)]++;
  return counts.indexOf(Math.max(...counts)) * 4 + 2;
}

/**
 * UPI apps print the amount in very large figures, and the text reader is trained on small print:
 * it drops or swaps digits there ("180" as "130"). This cuts out each tall line and redraws it at
 * the height of ordinary text, black on white, with room around it. The first sign is left out:
 * it is always ₹, which the reader takes for a 3, so ₹80 would pass for 380.
 */
export function tallLines(picture: Grey): Grey[] {
  const { grey, width, height } = picture, behind = background(picture), rows = new Uint8Array(height);
  const ink = (x: number, y: number) => Math.abs(grey[y * width + x] - behind);
  for (let y = 0; y < height; y++) { let count = 0; for (let x = 0; x < width && count < 2; x++) if (ink(x, y) > 60) count++; rows[y] = count > 1 ? 1 : 0; }
  const lines: Grey[] = [];
  for (let top = 0; top < height; top++) {
    if (!rows[top]) continue;
    let bottom = top; while (bottom + 1 < height && rows[bottom + 1]) bottom++;
    const tall = bottom - top + 1;
    if (tall > width * .06 && tall < width * .22) {
      let left = width, right = 0;
      for (let y = top; y <= bottom; y++) for (let x = 0; x < width; x++) if (ink(x, y) > 60) { if (x < left) left = x; if (x > right) right = x; }
      const inked = (x: number) => { for (let y = top; y <= bottom; y++) if (ink(x, y) > 60) return true; return false; };
      const start = left;
      while (left <= right && inked(left)) left++;
      const sign = left - start;
      while (left <= right && !inked(left)) left++;
      const wide = right - left + 1;
      // One narrow sign, then figures. A round photo or a tick has nothing after it.
      if (sign < tall * .95 && wide > tall * .4 && wide < tall * 8) {
        const scale = 40 / tall, gap = 24, out = { width: Math.round(wide * scale) + gap * 2, height: 40 + gap * 2 }, cut = new Float32Array(out.width * out.height).fill(255);
        for (let y = 0; y < 40; y++) for (let x = 0; x < out.width - gap * 2; x++) {
          // Average the pixels that shrink into this one.
          const y0 = top + Math.floor(y / scale), y1 = Math.max(y0 + 1, top + Math.floor((y + 1) / scale)), x0 = left + Math.floor(x / scale), x1 = Math.max(x0 + 1, left + Math.floor((x + 1) / scale));
          let sum = 0, count = 0;
          for (let v = y0; v < y1 && v <= bottom; v++) for (let u = x0; u < x1 && u <= right; u++) { sum += Math.min(255, ink(u, v) * 1.6); count++; }
          cut[(y + gap) * out.width + x + gap] = 255 - (count ? sum / count : 0);
        }
        lines.push({ grey: cut, ...out });
      }
    }
    top = bottom;
  }
  return lines.slice(0, 5);
}
