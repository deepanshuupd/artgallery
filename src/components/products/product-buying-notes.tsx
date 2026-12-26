import type { BuyingNote } from "@/data/product-buying-notes";
import styles from "./product-buying-notes.module.css";

/**
 * A short, hand-checked note on one piece: what its photographs show and what to settle
 * before ordering. Server-rendered, so every word is in the page's HTML.
 */
export function ProductBuyingNotes({ note }: { note: BuyingNote }) {
  return <section className={styles.notes} aria-labelledby="buying-notes-title">
    <h2 id="buying-notes-title">{note.title}</h2>
    {note.paragraphs.map(text => <p key={text.slice(0, 40)}>{text}</p>)}
  </section>;
}
