import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

// Adds missing sizes and AVIF copies to src/data/responsive-images.json without touching other
// entries. With no arguments it prepares the homepage hero; pass public catalogue "-card.webp"
// addresses to prepare those photographs too. No DB writes.
const STORAGE = "https://psqdrmdyucsyiuugvitd.supabase.co/storage/v1/object/public/product-images/";
const hero = [
  { src: "/video/pine-poster-mobile-v1.webp", widths: [384, 640], webp: 60, avif: 45 },
  { src: "/images/culture/kumaon-village-v1.webp", widths: [384, 640, 828, 1120, 1440], webp: 72, avif: 48 },
  { src: "/images/culture/kumaoni-welcome-v1.webp", widths: [256, 384, 640, 960], webp: 78, avif: 55 },
];
const photos = process.argv.slice(2).map(src => {
  if (!src.startsWith(STORAGE) || !src.endsWith("-card.webp")) throw new Error(`Not a catalogue card photo: ${src}`);
  return { src, widths: [128, 256, 384, 540, 640], webp: 78, avif: 50 };
});

const manifestPath = "src/data/responsive-images.json";
const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
await mkdir("public/images/responsive", { recursive: true });

async function save(bytes, width, extension) {
  const hash = createHash("sha256").update(bytes).digest("hex").slice(0, 12);
  const src = `/images/responsive/${hash}-${width}.${extension}`;
  await writeFile(`public${src}`, bytes);
  return src;
}

async function read(src) {
  if (src.startsWith("/")) return readFile(`public${src}`);
  const response = await fetch(src, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`${response.status} for ${src}`);
  return Buffer.from(await response.arrayBuffer());
}

for (const { src, widths, webp, avif } of photos.length ? photos : hero) {
  const input = await read(src);
  const original = await sharp(input).metadata();
  const known = new Map((manifest[src] ?? []).map(variant => [variant.width, variant]));
  for (const width of new Set(widths.map(width => Math.min(width, original.width)))) {
    const variant = known.get(width) ?? {};
    const resized = sharp(input).resize({ width, withoutEnlargement: true });
    if (!variant.src) {
      const { data, info } = await resized.clone().webp({ quality: webp, effort: 6 }).toBuffer({ resolveWithObject: true });
      Object.assign(variant, { src: await save(data, width, "webp"), width: info.width, height: info.height, bytes: data.length });
    }
    if (!variant.avifSrc) {
      const data = await resized.clone().avif({ quality: avif, effort: 6 }).toBuffer();
      Object.assign(variant, { avifSrc: await save(data, width, "avif"), avifBytes: data.length });
    }
    known.set(width, variant);
  }
  manifest[src] = [...known.values()].sort((a, b) => a.width - b.width);
  console.log(`${src.split("/").pop()}: ${manifest[src].map(v => `${v.width}w webp ${v.bytes} avif ${v.avifBytes}`).join(" | ")}`);
}
await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
