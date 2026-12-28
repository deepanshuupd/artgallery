import Link from "next/link";

import { ResponsiveImage } from "@/components/responsive-image";
import { getProductPath } from "@/lib/catalog";
import { shownPriceText } from "@/lib/keychain-delivery";
import { getProductImage } from "@/lib/product-image";
import type { Product } from "@/types/product";

import styles from "./pieces.module.css";

export type Piece = { href: string; src: string; alt: string; name: string; price: string };

/** Only a piece a visitor could order today: published, in stock, photographed and priced. */
export function toPiece(product: Product | undefined): Piece[] {
  if (!product || product.published === false || product.inStock === false || !(product.price > 0)) return [];
  const image = getProductImage(product);
  if (!image.src) return [];
  return [{ href: getProductPath(product), src: image.cardSrc, alt: image.alt, name: product.name.trim(), price: shownPriceText(product) }];
}

/** Real pieces with their photograph, name and price. */
export function PieceGrid({ pieces }: { pieces: Piece[] }) {
  return <ul className={styles.grid}>
    {pieces.map(piece => <li key={piece.href}>
      <Link href={piece.href} prefetch={false} className={styles.piece}>
        <span className={styles.photo}><ResponsiveImage src={piece.src} alt={piece.alt} fill loading="lazy" sizes="(max-width: 767px) 46vw, (max-width: 1279px) 22vw, 282px" /></span>
        <h3 className={styles.name}>{piece.name}</h3>
        <span className={styles.price}>{piece.price}</span>
      </Link>
    </li>)}
  </ul>;
}
