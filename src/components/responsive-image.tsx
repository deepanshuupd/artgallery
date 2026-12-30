import type { ImgHTMLAttributes } from "react";
import { responsiveImage } from "@/lib/responsive-image";

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet"> & {
  src: string;
  alt: string;
  sizes: string;
  fill?: boolean;
  priority?: boolean;
  /** Screens where CSS shows this picture. Elsewhere it is neither preloaded nor downloaded. */
  media?: string;
};

// A 1px transparent GIF, so a picture hidden on this screen costs no request.
const BLANK = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

/** Pre-compressed, versioned assets with real browser-selected width candidates. */
export function ResponsiveImage({ src, alt, fill, priority, media, style, loading, ...props }: Props) {
  const { avifSrc, avifSrcSet, ...image } = responsiveImage(src);
  const fallback = (
    // These assets are optimized offline; Next's runtime optimizer stays disabled.
    // eslint-disable-next-line @next/next/no-img-element
    <img {...props} {...image} {...(media && avifSrcSet ? { src: BLANK, srcSet: undefined } : {})} alt={alt} decoding="async" loading={priority ? "eager" : loading ?? "lazy"}
      fetchPriority={priority ? "high" : props.fetchPriority}
      style={fill ? { position: "absolute", inset: 0, width: "100%", height: "100%", ...style } : style} />
  );
  if (!avifSrcSet) return fallback;
  return (
    <>
      {/* Only preload the supported modern format, never two copies of the hero. */}
      {priority && <link rel="preload" as="image" type="image/avif" href={avifSrc}
        imageSrcSet={avifSrcSet} imageSizes={props.sizes} media={media} fetchPriority="high" />}
      <picture style={{ display: "contents" }}>
        <source type="image/avif" srcSet={avifSrcSet} sizes={props.sizes} media={media} />
        {media && <source type="image/webp" srcSet={image.srcSet} sizes={props.sizes} media={media} />}
        {fallback}
      </picture>
    </>
  );
}
