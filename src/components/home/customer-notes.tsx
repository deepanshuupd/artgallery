import { ResponsiveImage } from "@/components/responsive-image";
import Link from "next/link";
import { customerNotes } from "@/data/customer-notes";
import styles from "./customer-notes.module.css";

/** Notes that came with a photograph are spread through the row. */
const ORDER = ["kanishak", "family-frame", "phone-cover", "sargam", "ankita", "nameplate", "parcel", "tamanna", "dinesh"];

/** The initial of a named customer; a plain person for those whose names stay private. */
function Avatar({ author }: { author: string }) {
  return <span className={styles.avatar} aria-hidden="true">
    {author === "A customer"
      ? <svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="8" r="4.2" /><path d="M3.8 20.5c.5-4.4 3.7-7 8.2-7s7.7 2.6 8.2 7z" /></svg>
      : author[0]}
  </span>;
}

export function CustomerNotes() {
  const notes = ORDER.flatMap(id => customerNotes.filter(note => note.id === id));
  return (
    <section id="customer-notes" className={styles.section} aria-labelledby="customer-notes-title">
      <div className={styles.inner}>
        <h2 id="customer-notes-title">What our customers say</h2>
        <p className={styles.lead}>Real WhatsApp messages from people who ordered or wrote to us.</p>
        <ul className={styles.row} tabIndex={0} aria-label="Customer messages">
          {notes.map(note => (
            <li key={note.id} className={note.photo ? styles.wide : undefined}>
              <figure className={styles.note}>
                {note.photo && <div className={styles.photo}>
                  <ResponsiveImage src={note.photo.src} alt={note.photo.alt} width={note.photo.width} height={note.photo.height}
                    sizes="(min-width: 768px) 340px, 84vw" loading="lazy" />
                  <span>{note.photo.caption}</span>
                </div>}
                <div className={styles.words}>
                  <figcaption className={styles.person}>
                    <Avatar author={note.author} />
                    <div><p className={styles.name}>{note.attribution}</p><p className={styles.about}>{note.sourceLabel}</p></div>
                  </figcaption>
                  <blockquote className={styles.quote}><p>{note.excerpt}</p></blockquote>
                </div>
              </figure>
            </li>
          ))}
        </ul>
        <div className={styles.footer}>
          <p>Selected messages and customers’ own photographs, shared with permission.</p>
          <Link href="/customer-stories" prefetch={false} className={styles.storiesLink}>Read all the messages</Link>
        </div>
      </div>
    </section>
  );
}
