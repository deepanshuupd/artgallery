import Link from "next/link";
import { craftNotes, type HeritageGuide } from "@/data/product-heritage";
import styles from "./product-heritage.module.css";

/**
 * "Know the story": who the deity or saint is and the Kumaoni craft around the
 * piece. Server-rendered, so every word is in the HTML that search engines read.
 */
export function ProductHeritage({ guide, related }: { guide: HeritageGuide; related: { name: string; href: string }[] }) {
  const crafts = (guide.crafts ?? []).map(key => craftNotes[key]);
  return <section className={styles.heritage} aria-labelledby="heritage-title">
    <div className={styles.article}>
      <p className={styles.eyebrow}>{guide.eyebrow}</p>
      <h2 id="heritage-title" className={styles.title}>{guide.title}</h2>
      {guide.paragraphs.map((text, index) => <p key={text.slice(0, 40)} className={index === 0 ? `${styles.paragraph} ${styles.lead}` : styles.paragraph}>{text}</p>)}
    </div>

    {(guide.facts?.length || crafts.length > 0) && <aside className={styles.aside} aria-label="At a glance">
      {guide.facts && guide.facts.length > 0 && <dl className={styles.facts}>
        {guide.facts.map(fact => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}
      </dl>}
      {crafts.map(craft => <div key={craft.title} className={styles.craft}>
        <h3>{craft.title}</h3>
        <p>{craft.text}</p>
        {craft.link && <Link prefetch={false} href={craft.link.href}>{craft.link.label} →</Link>}
      </div>)}
    </aside>}

    <div className={styles.questions}>
      <h3>Questions people ask</h3>
      {guide.questions.map(item => <details key={item.question}>
        <summary>{item.question}<span aria-hidden="true">+</span></summary>
        <p>{item.answer}</p>
      </details>)}
    </div>

    {(related.length > 0 || guide.guide) && <nav className={styles.next} aria-label="Read next">
      <p>Read next</p>
      {guide.guide && <Link prefetch={false} href={guide.guide.href}>{guide.guide.label}</Link>}
      {related.map(item => <Link key={item.href} prefetch={false} href={item.href}>{item.name}</Link>)}
    </nav>}

    <footer className={styles.sources}>
      <p>Sources</p>
      <ol>{guide.sources.map(source => <li key={source.href}><a href={source.href} target="_blank" rel="noopener noreferrer">{source.title}</a> · {source.publisher}</li>)}</ol>
    </footer>
  </section>;
}
