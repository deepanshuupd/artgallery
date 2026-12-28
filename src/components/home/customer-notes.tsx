import { ResponsiveImage } from "@/components/responsive-image";
import Link from "next/link";
import { customerNotes } from "@/data/customer-notes";
import styles from "./customer-notes.module.css";

/** Notes that came with a photograph are spread through the row. */
const ORDER = ["kanishak", "family-frame", "phone-cover", "nameplate", "ankita", "sargam", "parcel", "tamanna", "dinesh"];

export function CustomerNotes() {
  const notes = ORDER.flatMap(id => customerNotes.filter(note => note.id === id));
  return (
    <section id="customer-notes" className={styles.section} aria-labelledby="customer-notes-title">
      <div className={styles.inner}>
        <h2 id="customer-notes-title">Messages from customers</h2>
        <ul className={styles.row} tabIndex={0} aria-label="Customer messages">
          {notes.map(note => (
            <li key={note.id}>
              <figure className={`${styles.note} ${note.photo ? styles.withPhoto : ""}`}>
                {note.photo ? (
                  <div className={styles.photo}>
                    <ResponsiveImage src={note.photo.src} alt={note.photo.alt} width={note.photo.width} height={note.photo.height}
                      sizes="(min-width: 768px) 140px, 118px" loading="lazy" />
                  </div>
                ) : null}
                <div className={styles.words}>
                  <blockquote><p>“{note.excerpt}”</p></blockquote>
                  <figcaption><span>{note.attribution}</span><span>{note.sourceLabel}</span></figcaption>
                </div>
              </figure>
            </li>
          ))}
        </ul>
        <div className={styles.footer}>
          <p>Selected WhatsApp messages and customers’ own photographs, shared with permission.</p>
          <Link href="/customer-stories" prefetch={false} className={styles.storiesLink}>Read all the messages</Link>
        </div>
      </div>
    </section>
  );
}
