import type { BuyingNote } from "@/data/product-buying-notes";
import styles from "./product-buying-notes.module.css";

/**
 * Buying advice for one piece: what it is also called, where it goes, who it suits.
 * Server-rendered, so every word is in the HTML that search engines read.
 */
export function ProductBuyingNotes({ note }: { note: BuyingNote }) {
  return <section className={styles.notes} aria-labelledby="buying-notes-title">
    <div>
      <h2 id="buying-notes-title">{note.title}</h2>
      {note.paragraphs.map(text => <p key={text.slice(0, 40)}>{text}</p>)}
    </div>
    <div className={styles.goodFor}>
      <h3>Good for</h3>
      <ul>{note.goodFor.map(item => <li key={item}>{item}</li>)}</ul>
    </div>
  </section>;
}
