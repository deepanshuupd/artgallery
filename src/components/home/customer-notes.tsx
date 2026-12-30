import Link from "next/link";
import { customerNotes } from "@/data/customer-notes";
import styles from "./customer-notes.module.css";

/** Three short ones are enough here; every message, with its photographs, is on the stories page. */
const SHOWN = ["kanishak", "sargam", "family-frame"];

/** The initial of a named customer; a plain person for those whose names stay private. */
function Avatar({ author }: { author: string }) {
  return <span className={styles.avatar} aria-hidden="true">
    {author === "A customer"
      ? <svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="8.4" r="3.8" /><path d="M4.6 20c.5-4 3.4-6.2 7.4-6.2s6.9 2.2 7.4 6.2z" /></svg>
      : author[0]}
  </span>;
}

export function CustomerNotes() {
  const notes = SHOWN.flatMap(id => customerNotes.filter(note => note.id === id));
  return (
    <section id="customer-notes" className={styles.section} aria-labelledby="customer-notes-title">
      <div className={styles.inner}>
        <div className={styles.heading}>
          <div>
            <h2 id="customer-notes-title">What our customers say</h2>
            <p className={styles.lead}>Real WhatsApp messages, shared with permission.</p>
          </div>
          <Link href="/customer-stories" prefetch={false} className={styles.storiesLink}>Read all {customerNotes.length} messages</Link>
        </div>
        <ul className={styles.list}>
          {notes.map(note => (
            <li key={note.id}>
              <figure className={styles.note}>
                <figcaption className={styles.person}>
                  <Avatar author={note.author} />
                  <div><p className={styles.name}>{note.attribution}</p><p className={styles.about}>{note.sourceLabel.split(" · ")[0]}</p></div>
                </figcaption>
                <blockquote className={styles.quote}><p>{note.excerpt}</p></blockquote>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
